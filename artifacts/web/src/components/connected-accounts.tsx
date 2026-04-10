import { useState, useCallback, useEffect } from "react";
import { usePlaidLink, type PlaidLinkOnSuccessMetadata } from "react-plaid-link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Building2, Plus, Trash2, RefreshCw, AlertTriangle, Landmark } from "lucide-react";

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

function formatCurrency(amount: number | null): string {
  if (amount === null || amount === undefined) return "\u2014";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount);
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
      toast({ title: "Error", description: "Failed to connect to Plaid.", variant: "destructive" });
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
        toast({ title: "Error", description: "Failed to exchange token.", variant: "destructive" });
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
  const [loadingInstitutions, setLoadingInstitutions] = useState(true);
  const [loadingLiabilities, setLoadingLiabilities] = useState(false);
  const [disconnecting, setDisconnecting] = useState<string | null>(null);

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
      toast({ title: "Error", description: "Failed to fetch liabilities.", variant: "destructive" });
    } finally {
      setLoadingLiabilities(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchInstitutions().then(() => {});
  }, [fetchInstitutions]);

  useEffect(() => {
    if (institutions.length > 0 && liabilities.length === 0 && !loadingLiabilities) {
      fetchLiabilities();
    }
  }, [institutions, liabilities.length, loadingLiabilities, fetchLiabilities]);

  const handleLinkSuccess = useCallback(() => {
    fetchInstitutions();
    fetchLiabilities();
  }, [fetchInstitutions, fetchLiabilities]);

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
        await fetchInstitutions();
        fetchLiabilities();
      } else {
        toast({ title: "Error", description: "Failed to disconnect.", variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Failed to disconnect.", variant: "destructive" });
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
            <CardContent className="p-5">
              <div className="animate-pulse h-12 bg-muted rounded" />
            </CardContent>
          </Card>
        ) : institutions.length === 0 ? (
          <Card className="border-border/50">
            <CardContent className="p-8 text-center text-muted-foreground">
              <Landmark className="w-10 h-10 mx-auto mb-3 opacity-30" />
              <p>No bank accounts connected yet.</p>
              <p className="text-sm mt-1">
                Connect your bank to automatically import liabilities and detect DFAS deposits.
              </p>
            </CardContent>
          </Card>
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
              <CardContent className="p-5">
                <div className="animate-pulse space-y-3">
                  <div className="h-10 bg-muted rounded" />
                  <div className="h-10 bg-muted rounded" />
                </div>
              </CardContent>
            </Card>
          ) : liabilities.length === 0 ? (
            <Card className="border-border/50">
              <CardContent className="p-6 text-center text-muted-foreground">
                <p className="text-sm">
                  Click "Refresh" to load your liabilities from connected accounts.
                </p>
              </CardContent>
            </Card>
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
    </div>
  );
}
