import { AIAssistantPanel } from "@/components/app/AIAssistantPanel";

export default function AIAssistantPage() {
  return (
    <div className="mx-auto max-w-3xl w-full px-4 sm:px-6 lg:px-10 py-8 pb-16 h-[calc(100vh-64px)] flex flex-col">
      <div className="mb-6">
        <span className="inline-block text-[11px] font-semibold tracking-[0.2em] text-[#7c3aed] mb-3">— YOUR CO-PILOT</span>
        <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-[#1a1035] mb-3 tracking-tight leading-[1.02]">AI <span className="italic text-[#7c3aed]">assistant</span></h1>
        <p className="text-muted-foreground text-lg">Ask anything about housing, leases, pricing, or roommates.</p>
      </div>
      <div className="flex-1 min-h-0 w-full">
        <AIAssistantPanel loadHistory />
      </div>
    </div>
  );
}
