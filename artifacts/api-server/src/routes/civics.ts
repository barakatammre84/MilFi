import { Router, type IRouter } from "express";
import { GetCouldBecomeLawResponse } from "@workspace/api-zod";
import { CachedJson, OUR_CIVICS_BASE } from "../lib/civicsFeed";

const router: IRouter = Router();
const couldBecomeLaw = new CachedJson<unknown>(`${OUR_CIVICS_BASE}/data/engine/could-become-law.json`);

// Public facts, no sign-in needed.
router.get("/civics/could-become-law", async (_req, res): Promise<void> => {
  const data = await couldBecomeLaw.get();
  const parsed = GetCouldBecomeLawResponse.safeParse(data);
  if (!parsed.success) {
    res.status(502).json({ error: "Couldn't load bills from Our Civics right now." });
    return;
  }
  res.set("Cache-Control", "public, max-age=900");
  res.json(parsed.data);
});

export default router;
