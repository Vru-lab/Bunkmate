import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, MessageSquare, Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function Messages() {
  const { user } = useAuth();
  const [threads, setThreads] = useState(null);
  const [filter, setFilter] = useState("");
  const [activeThreadId, setActiveThreadId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  const loadThreads = async () => {
    try {
      const res = await api.get("/messages/threads");
      setThreads(res.data);
    } catch (e) {
      setThreads([]);
    }
  };

  const loadMessages = async (threadId) => {
    if (!threadId) return;
    try {
      const res = await api.get(`/messages/threads/${threadId}`);
      setMessages(res.data.messages);
    } catch (e) {
      /* noop */
    }
  };

  useEffect(() => {
    loadThreads();
    const interval = setInterval(loadThreads, 30000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!activeThreadId) return;
    loadMessages(activeThreadId);
    const interval = setInterval(() => loadMessages(activeThreadId), 30000);
    return () => clearInterval(interval);
  }, [activeThreadId]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const send = async () => {
    if (!input.trim() || !activeThreadId) return;
    setSending(true);
    try {
      await api.post(`/messages/threads/${activeThreadId}`, { text: input.trim() });
      setInput("");
      await loadMessages(activeThreadId);
      await loadThreads();
    } catch (e) {
      toast.error("Could not send message");
    } finally {
      setSending(false);
    }
  };

  const activeThread = threads?.find((t) => t.id === activeThreadId);
  const filteredThreads = (threads || []).filter((t) =>
    !filter.trim() ||
    (t.other_user?.name || "").toLowerCase().includes(filter.toLowerCase()) ||
    (t.listing_title || "").toLowerCase().includes(filter.toLowerCase())
  );

  return (
    <div className="mx-auto max-w-7xl w-full px-4 sm:px-6 lg:px-10 py-8 pb-8" data-testid="messages-page">
      <div className="mb-6">
        <span className="inline-block text-[11px] font-semibold tracking-[0.2em] text-[#7c3aed] mb-3">— YOUR INBOX</span>
        <h1 className="font-serif text-5xl sm:text-6xl lg:text-7xl text-[#1a1035] mb-3 tracking-tight leading-[1.02]">Your <span className="italic text-[#7c3aed]">messages</span></h1>
        <p className="text-muted-foreground text-lg">Chat with hosts and potential roommates.</p>
      </div>

      <div className="rounded-2xl border bg-white shadow-[var(--shadow-soft)] overflow-hidden grid grid-cols-1 md:grid-cols-[320px_1fr]" style={{ minHeight: "70vh" }}>
        {/* LEFT — conversation list */}
        <aside className="border-r bg-[#faf8ff]/60 flex flex-col">
          <div className="p-4 border-b bg-white">
            <div className="relative">
              <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
              <Input
                data-testid="messages-search-input"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="Search conversations..."
                className="pl-9 h-10 bg-[#faf8ff] border-[#eee9fb]"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto">
            {threads === null && <p className="p-4 text-sm text-muted-foreground">Loading...</p>}
            {threads?.length === 0 && (
              <div className="p-6 text-center text-sm text-muted-foreground" data-testid="messages-empty-list">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#f3eefe] mb-3">
                  <MessageSquare className="h-5 w-5 text-[#7c3aed]" />
                </div>
                No messages yet. Message a host or roommate to start a conversation.
              </div>
            )}
            {filteredThreads.map((t) => {
              const isActive = activeThreadId === t.id;
              return (
                <button
                  key={t.id}
                  data-testid={`message-thread-${t.id}`}
                  onClick={() => setActiveThreadId(t.id)}
                  className={`flex w-full items-center gap-3 px-4 py-3 text-left border-b border-[#eee9fb]/70 transition-colors ${
                    isActive ? "bg-[#f3eefe]" : "hover:bg-[#faf8ff]"
                  }`}
                >
                  <Avatar className="h-10 w-10 ring-2 ring-white">
                    <AvatarImage src={t.other_user?.avatar_url} alt={t.other_user?.name} />
                    <AvatarFallback className="bg-[#f3eefe] text-[#7c3aed]">{t.other_user?.name?.[0]}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium truncate text-[#1a1035]">{t.other_user?.name}</p>
                      {t.unread_count > 0 && (
                        <span className="rounded-full bg-[#7c3aed] text-white text-[10px] font-bold px-1.5 py-0.5 min-w-[18px] text-center">
                          {t.unread_count}
                        </span>
                      )}
                    </div>
                    {t.listing_title && <p className="text-xs text-[#7c3aed] truncate">{t.listing_title}</p>}
                    <p className="text-xs text-muted-foreground truncate">{t.last_message_text || "No messages yet"}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* RIGHT — thread */}
        <main className="flex flex-col min-w-0">
          {!activeThread && (
            <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 text-center" data-testid="messages-empty-thread">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#f3eefe] mb-4">
                <MessageSquare className="h-7 w-7 text-[#7c3aed]" />
              </div>
              <h3 className="font-serif text-xl text-[#1a1035] mb-1">Select a conversation</h3>
              <p className="text-sm text-muted-foreground max-w-sm">
                Pick a chat on the left to see messages, or start a new one by messaging a host from any listing.
              </p>
            </div>
          )}
          {activeThread && (
            <>
              <div className="border-b p-4 flex items-center gap-3 bg-white">
                <Avatar className="h-9 w-9">
                  <AvatarImage src={activeThread.other_user?.avatar_url} />
                  <AvatarFallback className="bg-[#f3eefe] text-[#7c3aed]">{activeThread.other_user?.name?.[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <p className="text-sm font-medium">{activeThread.other_user?.name}</p>
                  {activeThread.listing_title && <p className="text-xs text-[#7c3aed]">Re: {activeThread.listing_title}</p>}
                </div>
              </div>
              <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#faf8ff]/40" data-testid="message-thread-view">
                {messages.map((m) => {
                  const mine = m.sender_id === user?.id;
                  return (
                    <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                      <div className={mine
                        ? "max-w-[70%] rounded-2xl rounded-tr-md bg-gradient-to-r from-[#7c3aed] to-[#a855f7] px-3.5 py-2 text-sm text-white shadow-sm"
                        : "max-w-[70%] rounded-2xl rounded-tl-md bg-white px-3.5 py-2 text-sm text-[#1a1035] ring-1 ring-[#eee9fb]"
                      }>
                        {m.text}
                      </div>
                    </div>
                  );
                })}
              </div>
              <div className="border-t p-3 flex items-end gap-2 bg-white">
                <Textarea
                  data-testid="message-input"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                  placeholder="Type a message... (Enter to send)"
                  rows={1}
                  className="min-h-[40px] resize-none flex-1 bg-[#faf8ff] border-[#eee9fb]"
                />
                <Button data-testid="message-send-button" size="icon" onClick={send} disabled={sending || !input.trim()} className="bg-[#7c3aed] hover:bg-[#6d28d9] shrink-0">
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}
