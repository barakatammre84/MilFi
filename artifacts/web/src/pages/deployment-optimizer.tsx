import { useState, useMemo } from "react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { ProFeatureGate } from "@/components/pro-feature-gate";
import { useGetUserProfile, useGetDashboardSummary } from "@workspace/api-client-react";
import { ProSubnav } from "@/components/pro-subnav";
import {
  Rocket, DollarSign, TrendingUp, Shield, PiggyBank, Percent,
} from "lucide-react";

function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(amount);
}

const FEDERAL_TAX_RATE = 0.22;
const STATE_TAX_AVG = 0.05;
const SDP_APR = 0.10;
const SDP_CAP = 10000;
const TSP_ANNUAL_LIMIT = 23500;

interface DeploymentResults {
  czteTaxSavings: number;
  sdpEarnings: number;
  sdpContribution: number;
  tspContribution: number;
  tspTaxSavings: number;
  monthlyFreedUp: number;
  totalDeploymentSavings: number;
  rothAdvantage: number;
}

function calculateDeployment(
  basePay: number,
  deploymentMonths: number,
  currentTspPercent: number,
  monthlyExpenses: number,
): DeploymentResults {
  const taxRate = FEDERAL_TAX_RATE + STATE_TAX_AVG;
  const czteTaxSavings = basePay * taxRate * deploymentMonths;

  const monthlyRate = SDP_APR / 12;
  const sdpContribution = Math.min(SDP_CAP, basePay * deploymentMonths * 0.5);
  let sdpEarnings = 0;
  for (let m = 0; m < deploymentMonths; m++) {
    const deposited = sdpContribution / deploymentMonths;
    sdpEarnings += deposited * monthlyRate * (deploymentMonths - m);
  }

  const monthlyTsp = (currentTspPercent / 100) * basePay;
  const annualTspCurrent = monthlyTsp * 12;
  const maxMonthlyTsp = TSP_ANNUAL_LIMIT / 12;
  const recommendedTsp = Math.min(maxMonthlyTsp, basePay * 0.6);
  const tspContribution = recommendedTsp * deploymentMonths;
  const tspTaxSavings = (recommendedTsp - monthlyTsp) * taxRate * deploymentMonths;

  const monthlyFreedUp = basePay * taxRate - monthlyExpenses * 0.3;
  const rothAdvantage = czteTaxSavings * 0.4;

  const totalDeploymentSavings =
    czteTaxSavings + sdpEarnings + tspTaxSavings + monthlyFreedUp * deploymentMonths;

  return {
    czteTaxSavings: Math.round(czteTaxSavings * 100) / 100,
    sdpEarnings: Math.round(sdpEarnings * 100) / 100,
    sdpContribution: Math.round(sdpContribution * 100) / 100,
    tspContribution: Math.round(tspContribution * 100) / 100,
    tspTaxSavings: Math.round(tspTaxSavings * 100) / 100,
    monthlyFreedUp: Math.round(Math.max(0, monthlyFreedUp) * 100) / 100,
    totalDeploymentSavings: Math.round(totalDeploymentSavings * 100) / 100,
    rothAdvantage: Math.round(rothAdvantage * 100) / 100,
  };
}

function DeploymentOptimizerContent() {
  const { data: profile } = useGetUserProfile();
  const { data: dashboard } = useGetDashboardSummary({
    query: { enabled: !!profile },
  });
  const [deploymentMonths, setDeploymentMonths] = useState(6);
  const [currentTspPercent, setCurrentTspPercent] = useState(5);
  const [monthlyExpenses, setMonthlyExpenses] = useState("1500");
  const [calculated, setCalculated] = useState(false);

  const basePay = dashboard?.currentPay?.basePay ?? 3500;

  const results = useMemo(() => {
    if (!calculated) return null;
    return calculateDeployment(
      basePay,
      deploymentMonths,
      currentTspPercent,
      parseFloat(monthlyExpenses) || 0
    );
  }, [calculated, basePay, deploymentMonths, currentTspPercent, monthlyExpenses]);

  return (
    <>
    <ProSubnav />
    <div className="container mx-auto px-4 py-10 md:py-16 max-w-5xl">
      <div className="mb-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 mb-4">
          <Rocket className="w-3.5 h-3.5 text-primary" />
          <span className="text-xs font-semibold text-primary uppercase tracking-wider">
            Deployment Optimizer
          </span>
        </div>
        <h1 className="text-3xl md:text-4xl font-bold">
          Deployment Savings Optimizer
        </h1>
        <p className="mt-2 text-muted-foreground text-lg">
          Maximize your financial advantage during deployment with CZTE, SDP,
          and TSP strategies.
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2">
          <Card className="border-border/50">
            <CardHeader className="pb-4">
              <h2 className="font-semibold text-lg">Deployment Details</h2>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label>
                  Deployment Length: {deploymentMonths}{" "}
                  {deploymentMonths === 1 ? "month" : "months"}
                </Label>
                <Slider
                  value={[deploymentMonths]}
                  onValueChange={([v]) => {
                    setDeploymentMonths(v!);
                    setCalculated(false);
                  }}
                  min={1}
                  max={18}
                  step={1}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>1 mo</span>
                  <span>9 mo</span>
                  <span>18 mo</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>
                  Current TSP Contribution: {currentTspPercent}%
                </Label>
                <Slider
                  value={[currentTspPercent]}
                  onValueChange={([v]) => {
                    setCurrentTspPercent(v!);
                    setCalculated(false);
                  }}
                  min={0}
                  max={60}
                  step={1}
                />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>0%</span>
                  <span>30%</span>
                  <span>60%</span>
                </div>
              </div>

              <div className="space-y-2">
                <Label>Monthly Expenses (while deployed)</Label>
                <div className="relative">
                  <DollarSign className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    type="number"
                    value={monthlyExpenses}
                    onChange={(e) => {
                      setMonthlyExpenses(e.target.value);
                      setCalculated(false);
                    }}
                    className="pl-9"
                    placeholder="1500"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Phone, insurance, car payment, etc.
                </p>
              </div>

              <Button
                onClick={() => setCalculated(true)}
                className="w-full font-semibold"
              >
                Optimize Savings
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3">
          {results ? (
            <div className="space-y-4">
              <Card className="border-primary/30 bg-primary/5">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center">
                      <PiggyBank className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs text-primary uppercase tracking-wider font-semibold">
                        Total Projected Savings
                      </p>
                      <p className="text-3xl font-bold text-primary">
                        {formatCurrency(results.totalDeploymentSavings)}
                      </p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Over {deploymentMonths} months of deployment
                  </p>
                </CardContent>
              </Card>

              <div className="grid sm:grid-cols-2 gap-4">
                <Card className="border-border/50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Shield className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">
                          CZTE Tax Savings
                        </p>
                        <p className="text-xl font-bold">
                          {formatCurrency(results.czteTaxSavings)}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Tax-free base pay during combat zone service
                      (est. 27% combined rate)
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-border/50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Percent className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">
                          SDP Earnings
                        </p>
                        <p className="text-xl font-bold">
                          {formatCurrency(results.sdpEarnings)}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      10% APR on up to $10,000 (SDP contribution:{" "}
                      {formatCurrency(results.sdpContribution)})
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-border/50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <TrendingUp className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">
                          TSP Tax Advantage
                        </p>
                        <p className="text-xl font-bold">
                          {formatCurrency(results.tspTaxSavings)}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Increased contributions at{" "}
                      {formatCurrency(results.tspContribution)} total
                      during deployment
                    </p>
                  </CardContent>
                </Card>

                <Card className="border-border/50">
                  <CardContent className="p-5">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <DollarSign className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">
                          Roth TSP Advantage
                        </p>
                        <p className="text-xl font-bold">
                          {formatCurrency(results.rothAdvantage)}
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Tax-free Roth contributions during CZTE grow
                      tax-free forever
                    </p>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-border/50">
                <CardContent className="p-5">
                  <h3 className="font-semibold mb-3">
                    Recommended Strategy
                  </h3>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                        1
                      </span>
                      <span>
                        Max out SDP at $10,000 as early as possible
                        to earn 10% APR guaranteed
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                        2
                      </span>
                      <span>
                        Switch TSP to Roth during CZTE to lock in
                        tax-free growth on tax-free contributions
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                        3
                      </span>
                      <span>
                        Increase TSP contributions to 60% while
                        expenses are low during deployment
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="w-5 h-5 rounded-full bg-primary/10 text-primary text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                        4
                      </span>
                      <span>
                        Review all recurring expenses and cancel
                        what you won't use while deployed
                      </span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full min-h-[300px]">
              <div className="text-center text-muted-foreground">
                <Rocket className="w-16 h-16 mx-auto mb-4 opacity-30" />
                <p className="text-lg font-medium">
                  Enter your deployment details
                </p>
                <p className="text-sm mt-1">
                  Savings projections will appear here
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
    </>
  );
}

export function DeploymentOptimizerPage() {
  return (
    <ProFeatureGate featureName="Deployment Savings Optimizer">
      <DeploymentOptimizerContent />
    </ProFeatureGate>
  );
}
