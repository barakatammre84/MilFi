import { useState, useCallback, useEffect } from "react";
import { usePlaidLink, type PlaidLinkOnSuccessMetadata } from "react-plaid-link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Empty, EmptyHeader, EmptyMedia, EmptyTitle, EmptyDescription } from "@/components/ui/empty";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";
import { Building2, Plus, Trash2, RefreshCw, AlertTriangle, Landmark, ArrowDownLeft, ArrowUpRight, ShieldAlert, DollarSign } from "lucide-react";

const basePath = import.meta.env.BASE_URL.replace(/\/$/, "");

interface PlaidInstitution {
  id: number;
  itemId: string;
  institutionName: string | null;
  connectedAt: string;
}

interface Liability {
  type: string;
  name: string;
  institution: string | null;
  balance: number | null;
  minimumPayment: number | null;
  apr: number | null;
  isScraEligible: boolean;
}

interface Transaction {
  id: string;
  date: string;
  name: string | null;
  amount: number;
  category: string;
  pending: boolean;
}

interface TransactionsData {
  transactions: Transaction[];
  dfasDeposits: Transaction[];
  predatoryPayments: Transaction[];
}

function formatCurrency(amount: number | null): string {
  if (amount === null || amount === undefined) return "\u2014";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
}

function formatDate(dateStr: string): string {
  return new Date(dateStr + "T00:00:00").toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

function PlaidLinkButton({ onSuccess }: { onSuccess: () => void }) {
  const [linkToken, setLinkToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  const createLinkToken = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${basePath}/api/plaid/create-link-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to create link token");
      const data = await res.json();
      if (data.linkToken) {
        setLinkToken(data.linkToken);
      } else {
        toast({ title: "Error", description: "Could not create link token.", variant: "destructive" });
      }
    } catch {
      toast({ title: "Connection Failed", description: "Could not connect to Plaid. Please check your internet connection and try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const onPlaidSuccess = useCallback(
    async (publicToken: string, metadata: PlaidLinkOnSuccessMetadata) => {
      try {
        const res = await fetch(`${basePath}/api/plaid/exchange-token`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            publicToken,
            institutionName: metadata?.institution?.name || null,
          }),
        });
        if (!res.ok) throw new Error("Failed to exchange token");
        const data = await res.json();
        if (data.success) {
          toast({ title: "Connected", description: "Bank account linked successfully." });
          onSuccess();
        } else {
          toast({ title: "Error", description: "Failed to link account.", variant: "destructive" });
        }
      } catch {
        toast({ title: "Link Failed", description: "Bank account linking timed out or was interrupted. Please try connecting again.", variant: "destructive" });
      }
      setLinkToken(null);
    },
    [onSuccess, toast]
  );

  const { open, ready } = usePlaidLink({
    token: linkToken,
    onSuccess: onPlaidSuccess,
    onExit: () => setLinkToken(null),
  });

  useEffect(() => {
    if (linkToken && ready) {
      open();
    }
  }, [linkToken, ready, open]);

  return (
    <Button
      onClick={createLinkToken}
      disabled={loading}
      variant="outline"
      className="gap-2"
    >
      <Plus className="w-4 h-4" />
      {loading ? "Connecting..." : "Connect Bank Account"}
    </Button>
  );
}

export function ConnectedAccounts() {
  const { toast } = useToast();
  const [institutions, setInstitutions] = useState<PlaidInstitution[]>([]);
  const [liabilities, setLiabilities] = useState<Liability[]>([]);
  const [txData, setTxData] = useState<TransactionsData | null>(null);
  const [loadingInstitutions, setLoadingInstitutions] = useState(true);
  const [loadingLiabilities, setLoadingLiabilities] = useState(false);
  const [loadingTransactions, setLoadingTransactions] = useState(false);
  const [disconnecting, setDisconnecting] = useState<string | null>(null);
  const [showAllTransactions, setShowAllTransactions] = useState(false);

  const fetchInstitutions = useCallback(async () => {
    try {
      const res = await fetch(`${basePath}/api/plaid/institutions`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch institutions");
      const data = await res.json();
      setInstitutions(data.institutions || []);
    } catch {
      console.error("Failed to fetch institutions");
    } finally {
      setLoadingInstitutions(false);
    }
  }, []);

  const fetchLiabilities = useCallback(async () => {
    setLoadingLiabilities(true);
    try {
      const res = await fetch(`${basePath}/api/plaid/liabilities`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch liabilities");
      const data = await res.json();
      setLiabilities(data.liabilities || []);
    } catch {
      toast({ title: "Liabilities Unavailable", description: "Could not load liabilities from your bank. The connection may need to be refreshed.", variant: "destructive" });
    } finally {
      setLoadingLiabilities(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchInstitutions().then(() => {});
  }, [fetchInstitutions]);

  const fetchTransactions = useCallback(async () => {
    setLoadingTransactions(true);
    try {
      const res = await fetch(`${basePath}/api/plaid/transactions`, {
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to fetch transactions");
      const data = await res.json();
      setTxData(data);
    } catch {
      toast({ title: "Transactions Unavailable", description: "Could not load recent transactions. Your bank connection may have expired — try reconnecting.", variant: "destructive" });
    } finally {
      setLoadingTransactions(false);
    }
  }, [toast]);

  useEffect(() => {
    if (institutions.length > 0 && liabilities.length === 0 && !loadingLiabilities) {
      fetchLiabilities();
    }
  }, [institutions, liabilities.length, loadingLiabilities, fetchLiabilities]);

  useEffect(() => {
    if (institutions.length > 0 && !txData && !loadingTransactions) {
      fetchTransactions();
    }
  }, [institutions, txData, loadingTransactions, fetchTransactions]);

  const handleLinkSuccess = useCallback(() => {
    fetchInstitutions();
    fetchLiabilities();
    fetchTransactions();
  }, [fetchInstitutions, fetchLiabilities, fetchTransactions]);

  const handleDisconnect = async (itemId: string) => {
    setDisconnecting(itemId);
    try {
      const res = await fetch(`${basePath}/api/plaid/institution/${itemId}`, {
        method: "DELETE",
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to disconnect");
      const data = await res.json();
      if (data.success) {
        toast({ title: "Disconnected", description: "Institution removed." });
        setTxData(null);
        await fetchInstitutions();
        fetchLiabilities();
        fetchTransactions();
      } else {
        toast({ title: "Error", description: "Failed to disconnect.", variant: "destructive" });
      }
    } catch {
      toast({ title: "Disconnect Failed", description: "Could not remove this institution. Please try again.", variant: "destructive" });
    } finally {
      setDisconnecting(null);
    }
  };

  const liabilityTypeLabel: Record<string, string> = {
    credit_card: "Credit Card",
    student_loan: "Student Loan",
    mortgage: "Mortgage",
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">Connected Accounts</h2>
          <PlaidLinkButton onSuccess={handleLinkSuccess} />
        </div>

        {loadingInstitutions ? (
          <Card className="border-border/50">
            <CardContent className="p-5 space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="flex items-center gap-3">
                  <Skeleton className="w-9 h-9 rounded-lg" />
                  <div className="space-y-2 flex-1">
                    <Skeleton className="h-4 w-36" />
                    <Skeleton className="h-3 w-24" />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ) : institutions.length === 0 ? (
          <Empty className="border border-border/50 rounded-lg">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <Landmark className="w-5 h-5" />
              </EmptyMedia>
              <EmptyTitle>No bank accounts connected</EmptyTitle>
              <EmptyDescription>
                Connect your bank to automatically import liabilities and detect DFAS deposits.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <div className="space-y-3">
            {institutions.map((inst) => (
              <Card key={inst.itemId} className="border-border/50">
                <CardContent className="p-4 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Building2 className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">
                        {inst.institutionName || "Unknown Institution"}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Connected {new Date(inst.connectedAt).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDisconnect(inst.itemId)}
                    disabled={disconnecting === inst.itemId}
                  >
                    <Trash2 className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {institutions.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Liabilities</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchLiabilities}
              disabled={loadingLiabilities}
              className="gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loadingLiabilities ? "animate-spin" : ""}`} />
              {loadingLiabilities ? "Refreshing..." : "Refresh"}
            </Button>
          </div>

          {loadingLiabilities ? (
            <Card className="border-border/50">
              <CardContent className="p-5 space-y-3">
                {[1, 2].map((i) => (
                  <div key={i} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-9 h-9 rounded-lg" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-32" />
                        <Skeleton className="h-3 w-24" />
                      </div>
                    </div>
                    <Skeleton className="h-5 w-20" />
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : liabilities.length === 0 ? (
            <Empty className="border border-border/50 rounded-lg">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <DollarSign className="w-5 h-5" />
                </EmptyMedia>
                <EmptyTitle>No liabilities loaded</EmptyTitle>
                <EmptyDescription>
                  Click "Refresh" to load your liabilities from connected accounts.
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="space-y-3">
              {liabilities.map((liability, idx) => (
                <Card key={idx} className="border-border/50">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                          <Building2 className="w-4 h-4 text-primary" />
                        </div>
                        <div>
                          <p className="font-medium text-sm">{liability.name}</p>
                          <p className="text-xs text-muted-foreground">
                            {liabilityTypeLabel[liability.type] || liability.type}
                            {liability.institution && ` \u00B7 ${liability.institution}`}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-sm">{formatCurrency(liability.balance)}</p>
                        {liability.apr !== null && (
                          <p className="text-xs text-muted-foreground">{liability.apr}% APR</p>
                        )}
                      </div>
                    </div>
                    {liability.isScraEligible && (
                      <div className="mt-2 flex items-center gap-1.5 text-xs text-amber-600 dark:text-amber-400">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        SCRA eligible \u2014 may qualify for 6% rate cap
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {institutions.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold">Transactions</h2>
            <Button
              variant="outline"
              size="sm"
              onClick={fetchTransactions}
              disabled={loadingTransactions}
              className="gap-2"
            >
              <RefreshCw className={`w-4 h-4 ${loadingTransactions ? "animate-spin" : ""}`} />
              {loadingTransactions ? "Loading..." : "Refresh"}
            </Button>
          </div>

          {txData?.predatoryPayments && txData.predatoryPayments.length > 0 && (
            <Card className="border-destructive/30 bg-destructive/5 mb-4">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <ShieldAlert className="w-5 h-5 text-destructive" />
                  <p className="font-semibold text-sm text-destructive">
                    Predatory Lender Alert
                  </p>
                </div>
                <p className="text-xs text-muted-foreground mb-3">
                  We detected payments to lenders flagged as predatory. As a service member, you may have legal protections under the MLA (Military Lending Act).
                </p>
                <div className="space-y-2">
                  {txData.predatoryPayments.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between py-1.5">
                      <div className="flex items-center gap-2">
                        <AlertTriangle className="w-3.5 h-3.5 text-destructive" />
                        <span className="text-sm font-medium">{tx.name || "Unknown"}</span>
                        <span className="text-xs text-muted-foreground">{formatDate(tx.date)}</span>
                      </div>
                      <span className="text-sm font-semibold text-destructive">
                        {formatCurrency(Math.abs(tx.amount))}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {txData?.dfasDeposits && txData.dfasDeposits.length > 0 && (
            <Card className="border-emerald-500/30 bg-emerald-500/5 mb-4">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <DollarSign className="w-5 h-5 text-emerald-500" />
                  <p className="font-semibold text-sm text-emerald-600 dark:text-emerald-400">
                    DFAS Deposits Detected
                  </p>
                </div>
                <div className="space-y-2">
                  {txData.dfasDeposits.map((tx) => (
                    <div key={tx.id} className="flex items-center justify-between py-1.5">
                      <div className="flex items-center gap-2">
                        <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-500" />
                        <span className="text-sm font-medium">{tx.name || "DFAS"}</span>
                        <span className="text-xs text-muted-foreground">{formatDate(tx.date)}</span>
                      </div>
                      <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(Math.abs(tx.amount))}
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {loadingTransactions ? (
            <Card className="border-border/50">
              <CardContent className="p-5 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="flex items-center justify-between py-2">
                    <div className="flex items-center gap-3">
                      <Skeleton className="w-8 h-8 rounded-lg" />
                      <div className="space-y-2">
                        <Skeleton className="h-4 w-28" />
                        <Skeleton className="h-3 w-20" />
                      </div>
                    </div>
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : !txData || txData.transactions.length === 0 ? (
            <Empty className="border border-border/50 rounded-lg">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <ArrowDownLeft className="w-5 h-5" />
                </EmptyMedia>
                <EmptyTitle>No transactions</EmptyTitle>
                <EmptyDescription>
                  {txData ? "No transactions found in the last 90 days." : "Click \"Refresh\" to load your recent transactions."}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground mb-3">
                {txData.transactions.length} transactions from the last 90 days
              </p>
              {(showAllTransactions ? txData.transactions : txData.transactions.slice(0, 15)).map((tx) => (
                <div key={tx.id} className="flex items-center justify-between py-2 px-3 rounded-md hover:bg-muted/50 transition-colors">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                      {tx.amount < 0 ? (
                        <ArrowDownLeft className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">{tx.name || "Unknown"}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(tx.date)}
                        {tx.pending && " \u00B7 Pending"}
                        {tx.category !== "Other" && ` \u00B7 ${tx.category}`}
                      </p>
                    </div>
                  </div>
                  <span className={`text-sm font-semibold shrink-0 ml-3 ${tx.amount < 0 ? "text-emerald-600 dark:text-emerald-400" : ""}`}>
                    {tx.amount < 0 ? "+" : "-"}{formatCurrency(Math.abs(tx.amount))}
                  </span>
                </div>
              ))}
              {!showAllTransactions && txData.transactions.length > 15 && (
                <button
                  className="w-full py-2 text-sm text-primary hover:underline"
                  onClick={() => setShowAllTransactions(true)}
                >
                  Show all {txData.transactions.length} transactions
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
