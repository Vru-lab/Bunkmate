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

  if (!wallet) return <div className="mx-auto max-w-2xl w-full px-4 sm:px-6 lg:px-10 py-8"><Skeleton className="h-40 rounded-2xl" /></div>;

  return (
    <div className="mx-auto max-w-2xl w-full px-4 sm:px-6 lg:px-10 py-8 pb-16">
      <div className="mb-8">
        <span className="inline-block text-[11px] font-semibold tracking-[0.2em] text-[#7c3aed] mb-3">— EARN AS YOU SHARE</span>
        <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-[#1a1035] mb-3 tracking-tight leading-[1.02]">Your <span className="italic text-[#7c3aed]">wallet</span></h1>
        <p className="text-muted-foreground text-lg">Track your rewards and refer friends to earn more.</p>
      </div>

      <div className="relative rounded-2xl bg-gradient-to-br from-[#7c3aed] via-[#a855f7] to-[#ec4899] text-white p-8 mb-6 overflow-hidden shadow-lg shadow-[#7c3aed]/25">
        <div className="absolute -top-16 -right-16 h-40 w-40 rounded-full bg-white/10 blur-2xl" />
        <div className="absolute -bottom-8 -left-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
        <WalletIcon className="h-7 w-7 mb-3 opacity-90" />
        <p className="text-sm opacity-90">Available balance</p>
        <p className="font-serif text-5xl mt-1" data-testid="wallet-balance">${wallet.balance}</p>
      </div>

      <div className="rounded-2xl border border-[#eee9fb] bg-white p-6 mb-6 shadow-[var(--shadow-soft)]">
        <div className="flex items-center gap-2 mb-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#f3eefe]">
            <Gift className="h-4 w-4 text-[#7c3aed]" />
          </div>
          <h2 className="font-serif text-lg">Refer & earn ${wallet.reward_per_referral} per referral</h2>
        </div>
        <p className="text-sm text-muted-foreground mb-4">Share your referral link — when a friend signs up and finds a place, you both earn credit.</p>
        <div className="flex items-center gap-2">
          <div className="flex-1 rounded-lg bg-[#faf8ff] border border-[#eee9fb] px-3 py-2.5 text-sm font-mono truncate">{wallet.referral_link}</div>
          <Button onClick={copyLink} data-testid="wallet-copy-referral-link" className="bg-[#7c3aed] hover:bg-[#6d28d9]"><Copy className="h-4 w-4 mr-1.5" /> Copy</Button>
        </div>
      </div>

      <div className="rounded-2xl border border-[#eee9fb] bg-white p-6 flex items-center gap-4 shadow-[var(--shadow-soft)]">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#f3eefe]">
          <Users className="h-6 w-6 text-[#7c3aed]" />
        </div>
        <div>
          <p className="font-serif text-2xl text-[#1a1035]">{wallet.referrals_count}</p>
          <p className="text-xs text-muted-foreground">Friends referred</p>
        </div>
      </div>
    </div>
  );
}
