import { AIAssistantPanel } from "@/components/app/AIAssistantPanel";

export default function AIAssistantPage() {
  return (
    <div className="px-4 sm:px-6 lg:px-10 py-6 pb-16 h-[calc(100vh-56px)] flex flex-col">
      <h1 className="font-serif text-3xl mb-1">AI Assistant</h1>
      <p className="text-sm text-muted-foreground mb-6">Ask anything about housing, leases, pricing, or roommates.</p>
      <div className="flex-1 max-w-2xl w-full">
        <AIAssistantPanel loadHistory />
      </div>
    </div>
  );
}
