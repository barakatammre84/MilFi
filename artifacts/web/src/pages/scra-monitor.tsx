import { useState } from "react";
import { ProFeatureGate } from "@/components/pro-feature-gate";
import { ProSubnav } from "@/components/pro-subnav";
import { Shield } from "lucide-react";
import { Screen1Eligibility } from "@/components/scra/screen1-eligibility";
import { Screen2Loans } from "@/components/scra/screen2-loans";
import { Screen3Results } from "@/components/scra/screen3-results";
import { Screen4Documents } from "@/components/scra/screen4-documents";
import { Screen5Tracker } from "@/components/scra/screen5-tracker";
import { type Loan, createEmptyLoan } from "@/lib/scra-engine";

interface SoldierInfo {
  soldierName: string;
  activationDate: string;
  branch: string;
}

function ScraCalculatorFlow() {
  const [screen, setScreen] = useState(1);
  const [info, setInfo] = useState<SoldierInfo>({ soldierName: "", activationDate: "", branch: "" });
  const [loans, setLoans] = useState<Loan[]>([createEmptyLoan()]);

  const updateInfo = (field: string, value: string) =>
    setInfo(prev => ({ ...prev, [field]: value }));

  return (
    <>
      <ProSubnav />
      <div className="container mx-auto px-4 py-10 md:py-16 max-w-lg">
        <div className="flex items-center gap-2.5 mb-9">
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-primary/70 flex items-center justify-center">
            <Shield className="w-4.5 h-4.5 text-primary-foreground" />
          </div>
          <div>
            <span className="text-foreground font-extrabold text-sm tracking-wide">MilFi</span>
            <span className="text-muted-foreground text-xs ml-2">SCRA Checker</span>
          </div>
        </div>

        {screen === 1 && (
          <Screen1Eligibility
            data={info}
            onChange={updateInfo}
            onNext={() => setScreen(2)}
          />
        )}
        {screen === 2 && (
          <Screen2Loans
            loans={loans}
            onLoansChange={setLoans}
            activationDate={info.activationDate}
            onNext={() => setScreen(3)}
            onBack={() => setScreen(1)}
          />
        )}
        {screen === 3 && (
          <Screen3Results
            loans={loans}
            soldierName={info.soldierName}
            activationDate={info.activationDate}
            onNext={() => setScreen(4)}
            onBack={() => setScreen(2)}
          />
        )}
        {screen === 4 && (
          <Screen4Documents
            loans={loans}
            soldierName={info.soldierName}
            branch={info.branch}
            activationDate={info.activationDate}
            onNext={() => setScreen(5)}
            onBack={() => setScreen(3)}
          />
        )}
        {screen === 5 && (
          <Screen5Tracker
            loans={loans}
            activationDate={info.activationDate}
            onBack={() => setScreen(4)}
          />
        )}
      </div>
    </>
  );
}

export function ScraMonitorPage() {
  return (
    <ProFeatureGate featureName="SCRA Monitor">
      <ScraCalculatorFlow />
    </ProFeatureGate>
  );
}
