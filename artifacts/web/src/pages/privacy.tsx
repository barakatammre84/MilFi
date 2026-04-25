import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Shield, ArrowLeft } from "lucide-react";

export function PrivacyPage() {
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
            <Shield className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
            <p className="text-sm text-muted-foreground mt-1">
              Last updated: April 25, 2026
            </p>
          </div>
        </div>

        <Card>
          <CardContent className="prose prose-sm dark:prose-invert max-w-none py-6 space-y-6">
            <section>
              <h2 className="text-lg font-semibold">1. Who we are</h2>
              <p>
                MilFi (&quot;we&quot;, &quot;our&quot;, or &quot;us&quot;) builds financial
                tools for U.S. military service members, veterans, and their
                families. This Privacy Policy explains what information we
                collect when you use the MilFi mobile app or website, how we use
                it, and the choices you have.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">2. Information you provide</h2>
              <p>
                You may choose to provide information so the app can personalize
                calculations:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong>Profile data</strong>: pay grade, years of service,
                  duty station, and dependent status — used to calculate base
                  pay, BAH, and BAS.
                </li>
                <li>
                  <strong>Budget data</strong>: expenses, recurring bills, and
                  savings goals you enter manually.
                </li>
                <li>
                  <strong>Account data</strong>: email address and authentication
                  identifiers when you create an account.
                </li>
              </ul>
              <p>
                Profile and budget data are stored locally on your device by
                default. They are only synced to our servers if you explicitly
                sign in or enable account sync.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">
                3. Information collected automatically
              </h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>
                  <strong>Device and usage data</strong>: app version, OS, crash
                  reports, and basic usage analytics that help us fix bugs and
                  improve the product.
                </li>
                <li>
                  <strong>Authentication tokens</strong>: managed by our
                  authentication provider (Clerk) and stored securely on your
                  device.
                </li>
              </ul>
              <p>
                We do <strong>not</strong> use cross-app advertising trackers and
                we do <strong>not</strong> sell your personal information.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">4. Bank account linking</h2>
              <p>
                If you choose to link a bank account through Plaid, Plaid handles
                authentication directly with your financial institution. We
                receive read-only account balances and transactions to display
                inside the app. We never see, store, or transmit your bank
                username or password. You can disconnect at any time from
                Settings.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">5. Payments</h2>
              <p>
                If you upgrade to MilFi Pro, payment is processed by Stripe.
                MilFi never receives or stores your full card number. Subscription
                status is stored against your account so we can grant access to
                Pro features.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">6. How we use information</h2>
              <ul className="list-disc pl-5 space-y-1">
                <li>To calculate your pay, BAH, BAS, and budget summaries.</li>
                <li>To authenticate you and keep your account secure.</li>
                <li>To process Pro subscription payments.</li>
                <li>To diagnose crashes and improve the product.</li>
                <li>To respond to your support requests.</li>
              </ul>
            </section>

            <section>
              <h2 className="text-lg font-semibold">7. Data retention</h2>
              <p>
                We keep your account data for as long as your account is active.
                You can delete your account at any time from Settings or by
                emailing us at the contact below — all server-side personal data
                will be deleted within 30 days.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">8. Your rights</h2>
              <p>
                Depending on where you live, you may have the right to access,
                correct, export, or delete the personal information we hold about
                you. Email us at the address below to make a request.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">9. Children</h2>
              <p>
                MilFi is not directed at children under 13 and we do not
                knowingly collect personal information from children.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">10. Changes</h2>
              <p>
                We&apos;ll post any updates to this policy here and update the
                &quot;Last updated&quot; date above.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold">11. Contact</h2>
              <p>
                Questions about this policy? Email us at{" "}
                <a
                  href="mailto:privacy@milfi.app"
                  className="text-primary hover:underline"
                >
                  privacy@milfi.app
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
