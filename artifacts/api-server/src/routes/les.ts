import { Router, type IRouter, type Request, type Response } from "express";
import express from "express";
import { eq } from "drizzle-orm";
import {
  annotateLes,
  parseLesText,
  type AnnotatedLesResult,
} from "@workspace/les-parser";
import { db, userProfilesTable, analyticsEventsTable } from "@workspace/db";
import { PREDATORY_LENDERS } from "../lib/predatoryLenders";
import { getAuth } from "@clerk/express";

const ALLOWED_EVENT_TYPES = new Set([
  "les_pasted",
  "les_uploaded",
  "les_parse_failed",
  "les_anomaly_flagged",
  "les_share_clicked",
  "les_save_clicked",
  "les_compare_clicked",
  "les_upgrade_clicked",
]);

const MAX_TEXT_BYTES = 200_000;
const MAX_PDF_BYTES = 5 * 1024 * 1024;

const router: IRouter = Router();

async function resolveProfileId(clerkId: string | null): Promise<number | null> {
  if (!clerkId) return null;
  try {
    const rows = await db
      .select({ id: userProfilesTable.id })
      .from(userProfilesTable)
      .where(eq(userProfilesTable.clerkId, clerkId));
    return rows[0]?.id ?? null;
  } catch {
    return null;
  }
}

function clerkIdFromReq(req: Request): string | null {
  const auth = getAuth(req);
  const id = auth?.sessionClaims?.userId || auth?.userId;
  return typeof id === "string" ? id : null;
}

interface ParseRequestBody {
  text?: unknown;
  hasDependents?: unknown;
  payGrade?: unknown;
}

function annotateAndShape(
  text: string,
  body: ParseRequestBody,
): AnnotatedLesResult {
  const parsed = parseLesText(text);
  const ctx = {
    hasDependents:
      typeof body.hasDependents === "boolean" ? body.hasDependents : undefined,
    payGrade: typeof body.payGrade === "string" ? body.payGrade : parsed.meta.payGrade,
    predatoryLenders: PREDATORY_LENDERS,
  };
  return annotateLes(parsed, ctx);
}

router.post("/les/parse-text", async (req: Request, res: Response): Promise<void> => {
  try {
    const body = (req.body ?? {}) as ParseRequestBody;
    const text = typeof body.text === "string" ? body.text : "";
    if (!text.trim()) {
      res.status(400).json({ error: "text is required" });
      return;
    }
    // Use Buffer.byteLength for true UTF-8 byte size — consistent with the
    // event-payload validator and resilient to multi-byte characters.
    if (Buffer.byteLength(text, "utf8") > MAX_TEXT_BYTES) {
      res.status(413).json({ error: "LES text too large" });
      return;
    }
    const annotated = annotateAndShape(text, body);
    res.json(annotated);
  } catch (err) {
    req.log.error({ err }, "LES parse-text failed");
    res.status(500).json({ error: "Failed to parse LES" });
  }
});

router.post(
  "/les/parse-pdf",
  express.raw({ type: ["application/pdf", "application/octet-stream"], limit: MAX_PDF_BYTES }),
  async (req: Request, res: Response): Promise<void> => {
    try {
      if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
        res.status(400).json({ error: "PDF body required (Content-Type: application/pdf)" });
        return;
      }
      // pdf-parse v1 ships a Node-friendly default function that takes a Buffer.
      // Use the inner module path to avoid the package's top-level test-PDF read
      // that triggers ENOENT on first import in some bundles.
      const pdfParseMod = (await import("pdf-parse/lib/pdf-parse.js")) as
        | { default: (b: Buffer) => Promise<{ text: string }> }
        | ((b: Buffer) => Promise<{ text: string }>);
      const pdfParse =
        typeof pdfParseMod === "function" ? pdfParseMod : pdfParseMod.default;
      const out = await pdfParse(req.body);
      const text = out?.text ?? "";
      if (!text.trim()) {
        res.status(422).json({
          error: "Could not extract text from this PDF. Scanned/image LES PDFs aren't supported yet — paste the text instead.",
        });
        return;
      }
      const hasDeps = req.query.hasDependents === "true";
      const payGrade = typeof req.query.payGrade === "string" ? req.query.payGrade : undefined;
      const annotated = annotateAndShape(text, { hasDependents: hasDeps, payGrade });
      res.json(annotated);
    } catch (err) {
      req.log.error({ err }, "LES parse-pdf failed");
      // Treat extraction failures as user-facing input errors (422) with the
      // same "paste instead" guidance as the empty-text branch — invalid PDFs,
      // password-protected PDFs, and scanned PDFs all share the same recovery
      // path for the user.
      res.status(422).json({
        error:
          "Could not extract text from this PDF. Scanned/image LES PDFs aren't supported yet — paste the text instead.",
      });
    }
  },
);

// Cap analytics event payload to avoid abuse (logs/db ingest).
export const MAX_EVENT_DATA_BYTES = 2048;

export type ValidatedEvent =
  | { ok: true; safeEventData: object | null }
  | { ok: false; status: number; error: string };

/**
 * Pure validator for /les/event payloads. Extracted for unit testing.
 * - Rejects unknown eventType (400).
 * - Rejects non-serializable eventData (400).
 * - Rejects eventData larger than MAX_EVENT_DATA_BYTES (413).
 * - Silently coerces non-object eventData (arrays, primitives, null, undefined)
 *   to a stored value of `null` rather than 400, so well-meaning clients that
 *   send slightly off-shape payloads still get the eventType recorded.
 */
export function validateLesEvent(input: {
  eventType?: unknown;
  eventData?: unknown;
}): ValidatedEvent {
  const { eventType, eventData } = input;
  if (typeof eventType !== "string" || !ALLOWED_EVENT_TYPES.has(eventType)) {
    return { ok: false, status: 400, error: "Invalid eventType" };
  }
  if (eventData == null) return { ok: true, safeEventData: null };
  if (typeof eventData !== "object" || Array.isArray(eventData)) {
    return { ok: true, safeEventData: null };
  }
  let serialized: string;
  try {
    serialized = JSON.stringify(eventData);
  } catch {
    return { ok: false, status: 400, error: "eventData must be JSON-serializable" };
  }
  if (Buffer.byteLength(serialized, "utf8") > MAX_EVENT_DATA_BYTES) {
    return { ok: false, status: 413, error: "eventData too large" };
  }
  return { ok: true, safeEventData: eventData as object };
}

router.post("/les/event", async (req: Request, res: Response): Promise<void> => {
  try {
    const validated = validateLesEvent((req.body ?? {}) as {
      eventType?: unknown;
      eventData?: unknown;
    });
    if (!validated.ok) {
      res.status(validated.status).json({ error: validated.error });
      return;
    }
    const eventType = (req.body as { eventType: string }).eventType;
    const safeEventData = validated.safeEventData;
    const clerkId = clerkIdFromReq(req);
    const userId = await resolveProfileId(clerkId);
    await db.insert(analyticsEventsTable).values({
      userId,
      eventType,
      pageContext: "les_decoder",
      eventData: safeEventData,
    });
    res.json({ success: true });
  } catch (err) {
    req.log.error({ err }, "LES event tracking failed");
    res.status(500).json({ error: "Failed to record event" });
  }
});

export default router;
