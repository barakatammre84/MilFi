import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { FileText, ArrowLeft } from "lucide-react";

export function TermsPage() {
  return (
    <div className="min-h-[calc(100vh-100px)] py-12 px-4">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>

        <div className="flex items-center gap-3 mb-8">
          <div className="rounded-lg bg-primary/10 p-2">
            <FileText className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Terms of Service</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Last updated: April 25, 2026
            </p>
          </div>
        </div>

        <Card>
          <CardContent className="prose prose-sm dark:prose-invert max-w-none py-6 space-y-6">
            <section>
              <h2 className="text-lg font-semibold">1. Acceptance</h2>
              <p>
                By creating an account or using MilFi, you agree to these Terms
                of Service. If you do not agree, please do not use the service.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">2. Who can use MilFi</h2>
              <p>
                You must be at least 13 years old to use MilFi. The product is
                designed for U.S. military service members, veterans, and their
                families, but anyone may create an account.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">3. Not financial advice</h2>
              <p>
                MilFi provides calculators, lookups, and budgeting tools for
                informational purposes only. It does <strong>not</strong> provide
                tax, legal, or investment advice. Pay tables, BAH rates, and
                other figures are sourced from publicly available DoD data and
                may not reflect your exact entitlements. Always confirm with
                your finance office, JAG, or a licensed professional before
                making decisions.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">4. Your account</h2>
              <p>
                You are responsible for keeping your login credentials secure and
                for all activity under your account. Notify us immediately if you
                suspect unauthorized access.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">5. Subscriptions</h2>
              <p>
                MilFi Pro is offered as a recurring subscription. You can cancel
                at any time from Settings; access continues until the end of the
                current billing period. Refunds, where applicable, are handled
                through the platform that processed your payment (Stripe, Apple,
                or Google).
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">
                6. Acceptable use
              </h2>
              <p>
                You agree not to misuse the service, including by attempting to
                disrupt it, reverse engineer it, or use it to violate the law or
                the rights of others.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">7. Intellectual property</h2>
              <p>
                The MilFi name, logo, and software are owned by us. You retain
                ownership of any data you enter; you grant us a limited license
                to process it solely to provide the service.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">
                8. Disclaimers and limitation of liability
              </h2>
              <p>
                MilFi is provided &quot;as is&quot; without warranties of any
                kind. To the fullest extent permitted by law, we are not liable
                for indirect, incidental, or consequential damages, or for any
                financial decisions you make based on information shown in the
                app.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">9. Termination</h2>
              <p>
                You may stop using MilFi at any time. We may suspend or
                terminate accounts that violate these terms.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">10. Changes</h2>
              <p>
                We may update these terms from time to time. Material changes
                will be communicated through the app or via email.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">11. Contact</h2>
              <p>
                Questions? Email us at{" "}
                <a
                  href="mailto:support@milfi.app"
                  className="text-primary hover:underline"
                >
                  support@milfi.app
                </a>
                .
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
