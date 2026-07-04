import { AIAssistantPanel } from "@/components/app/AIAssistantPanel";

export default function AIAssistantPage() {
  return (
    <div className="mx-auto max-w-3xl w-full px-4 sm:px-6 lg:px-10 py-8 pb-16 h-[calc(100vh-64px)] flex flex-col">
      <div className="mb-6">
        <h1 className="font-serif text-4xl sm:text-5xl mb-2 text-[#1a1035] tracking-tight leading-tight">AI Assistant</h1>
        <p className="text-sm text-muted-foreground">Ask anything about housing, leases, pricing, or roommates.</p>
      </div>
      <div className="flex-1 min-h-0 w-full">
        <AIAssistantPanel loadHistory />
      </div>
    </div>
  );
}
