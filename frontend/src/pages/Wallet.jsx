import { useEffect, useState } from "react";
import { Wallet as WalletIcon, Gift, Copy, Users } from "lucide-react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

export default function Wallet() {
  const [wallet, setWallet] = useState(null);

  useEffect(() => {
    api.get("/wallet").then((r) => setWallet(r.data)).catch(() => {});
  }, []);

  const copyLink = () => {
    navigator.clipboard.writeText(wallet.referral_link);
    toast.success("Referral link copied!");
  };

  if (!wallet) return <div className="px-4 sm:px-6 lg:px-10 py-6"><Skeleton className="h-40 rounded-2xl" /></div>;

  return (
    <div className="px-4 sm:px-6 lg:px-10 py-6 pb-16 max-w-2xl">
      <h1 className="font-serif text-3xl mb-1">Wallet</h1>
      <p className="text-sm text-muted-foreground mb-6">Track your rewards and refer friends to earn more.</p>

      <div className="rounded-2xl bg-gradient-to-br from-[#7c3aed] to-[#ec4899] text-white p-6 mb-6">
        <WalletIcon className="h-6 w-6 mb-2 opacity-90" />
        <p className="text-sm opacity-90">Available balance</p>
        <p className="font-serif text-4xl mt-1" data-testid="wallet-balance">${wallet.balance}</p>
      </div>

      <div className="rounded-2xl border bg-white p-5 mb-6">
        <div className="flex items-center gap-2 mb-3"><Gift className="h-4 w-4 text-[#7c3aed]" /><h2 className="font-serif text-lg">Refer & earn ${wallet.reward_per_referral} per referral</h2></div>
        <p className="text-sm text-muted-foreground mb-4">Share your referral link — when a friend signs up and finds a place, you both earn credit.</p>
        <div className="flex items-center gap-2">
          <div className="flex-1 rounded-lg border bg-secondary px-3 py-2 text-sm font-mono truncate">{wallet.referral_link}</div>
          <Button onClick={copyLink} variant="outline" data-testid="wallet-copy-referral-link"><Copy className="h-4 w-4 mr-1.5" /> Copy</Button>
        </div>
      </div>

      <div className="rounded-2xl border bg-white p-5 flex items-center gap-3">
        <Users className="h-8 w-8 text-[#7c3aed]" />
        <div>
          <p className="font-serif text-2xl">{wallet.referrals_count}</p>
          <p className="text-xs text-muted-foreground">Friends referred</p>
        </div>
      </div>
    </div>
  );
}
