import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Copy, Check, FileText, Phone, ClipboardList, AlertTriangle } from "lucide-react";
import { Slide } from "./slide-wrapper";
import { ScraProgressBar } from "./progress-bar";
import {
  type Loan,
  calcSavings,
  generateClaimLetter,
  generateCallScript,
  generateNcoReport,
} from "@/lib/scra-engine";

interface Screen4Props {
  loans: Loan[];
  soldierName: string;
  branch: string;
  activationDate: string;
  onNext: () => void;
  onBack: () => void;
}

export function Screen4Documents({ loans, soldierName, branch, activationDate, onNext, onBack }: Screen4Props) {
  const [copied, setCopied] = useState("");
  const eligible = loans.filter(l => calcSavings(l, activationDate)?.eligible === true);

  const copy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied(""), 2500);
  };

  return (
    <Slide dir="fwd">
      <ScraProgressBar step={4} />
      <div className="flex justify-between items-center mb-5">
        <Button variant="ghost" size="sm" onClick={onBack} className="gap-1 text-muted-foreground">
          <ArrowLeft className="w-4 h-4" />
          Back
        </Button>
        <span className="text-xs text-muted-foreground font-mono">STEP 4 OF 5</span>
      </div>

      <h2 className="text-2xl font-bold mb-1.5">Your Documents</h2>
      <p className="text-muted-foreground text-sm mb-5">Everything pre-filled. Copy each one and send today.</p>

      <Tabs defaultValue="letters">
        <TabsList className="w-full mb-5">
          <TabsTrigger value="letters" className="flex-1 gap-1">
            <FileText className="w-3.5 h-3.5" />
            Claim Letters
          </TabsTrigger>
          <TabsTrigger value="script" className="flex-1 gap-1">
            <Phone className="w-3.5 h-3.5" />
            Call Scripts
          </TabsTrigger>
          <TabsTrigger value="nco" className="flex-1 gap-1">
            <ClipboardList className="w-3.5 h-3.5" />
            NCO Report
          </TabsTrigger>
        </TabsList>

        <TabsContent value="letters">
          {eligible.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No eligible loans — no letters needed.</p>
          ) : (
            eligible.map(loan => (
              <div key={loan.id} className="mb-5">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-foreground font-bold">{loan.lender}</span>
                  <div className="flex gap-2 items-center">
                    {!loan.lenderAddress && (
                      <Badge variant="outline" className="text-amber-500 border-amber-500/30 bg-amber-500/10 gap-1 text-[10px]">
                        <AlertTriangle className="w-3 h-3" />
                        Add address
                      </Badge>
                    )}
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => copy(generateClaimLetter(loan, soldierName, branch, activationDate), loan.id)}
                      className="gap-1 text-xs border-primary/25 text-primary hover:bg-primary/10"
                    >
                      {copied === loan.id ? (
                        <><Check className="w-3 h-3" /> Copied!</>
                      ) : (
                        <><Copy className="w-3 h-3" /> Copy</>
                      )}
                    </Button>
                  </div>
                </div>
                <pre className="bg-muted/50 border border-border/50 rounded-xl p-4 text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap break-words font-mono max-h-[340px] overflow-y-auto">
                  {generateClaimLetter(loan, soldierName, branch, activationDate)}
                </pre>
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="script">
          {eligible.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">No eligible loans.</p>
          ) : (
            eligible.map(loan => (
              <div key={loan.id} className="mb-5">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-foreground font-bold">{loan.lender}</span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copy(generateCallScript(loan, soldierName, branch, activationDate), loan.id + "script")}
                    className="gap-1 text-xs border-primary/25 text-primary hover:bg-primary/10"
                  >
                    {copied === loan.id + "script" ? (
                      <><Check className="w-3 h-3" /> Copied!</>
                    ) : (
                      <><Copy className="w-3 h-3" /> Copy</>
                    )}
                  </Button>
                </div>
                <pre className="bg-muted/50 border border-border/50 rounded-xl p-4 text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap break-words font-mono max-h-[340px] overflow-y-auto">
                  {generateCallScript(loan, soldierName, branch, activationDate)}
                </pre>
              </div>
            ))
          )}
        </TabsContent>

        <TabsContent value="nco">
          <div>
            <div className="flex justify-end mb-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => copy(generateNcoReport(loans, soldierName, branch, activationDate), "nco")}
                className="gap-1 text-xs border-primary/25 text-primary hover:bg-primary/10"
              >
                {copied === "nco" ? (
                  <><Check className="w-3 h-3" /> Copied!</>
                ) : (
                  <><Copy className="w-3 h-3" /> Copy Report</>
                )}
              </Button>
            </div>
            <pre className="bg-muted/50 border border-border/50 rounded-xl p-4 text-xs leading-relaxed text-muted-foreground whitespace-pre-wrap break-words font-mono max-h-[400px] overflow-y-auto">
              {generateNcoReport(loans, soldierName, branch, activationDate)}
            </pre>
          </div>
        </TabsContent>
      </Tabs>

      <Button onClick={onNext} className="w-full font-bold mt-4" size="lg">
        View Checklist & Next Steps
      </Button>
    </Slide>
  );
}
