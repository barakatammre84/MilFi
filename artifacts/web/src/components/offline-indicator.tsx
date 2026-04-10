import { WifiOff } from "lucide-react";
import { useOnlineStatus } from "@/hooks/use-online-status";

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 rounded-full border border-primary/30 bg-background/95 backdrop-blur px-4 py-2 shadow-lg">
      <WifiOff className="w-4 h-4 text-primary" />
      <span className="text-sm font-medium">Offline - using cached data</span>
    </div>
  );
}
