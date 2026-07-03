import { useEffect, useRef, useState } from "react";
import { Sparkles, Send, Loader2 } from "lucide-react";
import api from "@/lib/api";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

const DEFAULT_PROMPTS = [
  "Is this listing safe?",
  "Find a roommate",
  "Is the price fair?",
  "Help me negotiate",
  "Best neighborhoods?",
];

export const AIAssistantPanel = ({ listingId, quickPrompts = DEFAULT_PROMPTS, loadHistory = false, compact = false }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (loadHistory) {
      api.get("/assistant/history").then((res) => {
        if (res.data?.length) {
          setMessages(res.data.map((m) => ({ role: m.role, text: m.text })));
        } else {
          setMessages([{ role: "assistant", text: "Hey! 👋 How can I help you today?" }]);
        }
      }).catch(() => {
        setMessages([{ role: "assistant", text: "Hey! 👋 How can I help you today?" }]);
      });
    } else {
      setMessages([{ role: "assistant", text: "Hi! Ask me anything about this listing." }]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [listingId]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, sending]);

  const send = async (text) => {
    const trimmed = (text ?? input).trim();
    if (!trimmed || sending) return;
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setSending(true);
    try {
      const res = await api.post("/assistant/chat", { message: trimmed, listing_id: listingId });
      setMessages((prev) => [...prev, { role: "assistant", text: res.data.reply }]);
    } catch (e) {
      toast.error("AI Assistant is unavailable right now. Please try again.");
      setMessages((prev) => [...prev, { role: "assistant", text: "Sorry, I ran into an issue. Please try again in a moment." }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div data-testid="ai-assistant-panel" className={`flex flex-col rounded-2xl border bg-white shadow-[var(--shadow-soft)] ${compact ? "h-[420px]" : "h-full"}`}>
      <div className="flex items-center justify-between px-4 py-3 border-b">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--accent)]">
            <Sparkles className="h-3.5 w-3.5 text-[#7c3aed]" />
          </div>
          <span className="font-medium text-sm">AI Assistant</span>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="h-2 w-2 rounded-full bg-[#22c55e]" /> Online
        </span>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-3" data-testid="ai-assistant-messages">
        {messages.map((m, i) => (
          <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
            <div className={
              m.role === "user"
                ? "max-w-[85%] rounded-2xl rounded-tr-md bg-[#7c3aed] px-3 py-2 text-sm text-white"
                : "max-w-[85%] rounded-2xl rounded-tl-md bg-secondary px-3 py-2 text-sm"
            }>
              {m.text}
            </div>
          </div>
        ))}
        {sending && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-tl-md bg-secondary px-3 py-2 text-sm flex items-center gap-1.5">
              <Loader2 className="h-3.5 w-3.5 animate-spin" /> Thinking...
            </div>
          </div>
        )}
      </div>

      <div className="px-4 pb-3">
        <div className="flex flex-wrap gap-2">
          {quickPrompts.map((p) => (
            <button
              key={p}
              data-testid={`ai-assistant-quick-prompt-${p.replace(/\s+/g, "-").toLowerCase()}`}
              onClick={() => send(p)}
              disabled={sending}
              className="rounded-full border bg-white px-3 py-1 text-xs hover:bg-secondary transition-colors disabled:opacity-50"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 border-t p-3">
        <Textarea
          data-testid="ai-assistant-composer-input"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send();
            }
          }}
          placeholder="Ask anything..."
          className="min-h-[40px] max-h-[80px] resize-none flex-1"
          rows={1}
        />
        <Button data-testid="ai-assistant-send-button" size="icon" onClick={() => send()} disabled={sending || !input.trim()} className="bg-[#7c3aed] hover:bg-[#6d28d9] shrink-0">
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
