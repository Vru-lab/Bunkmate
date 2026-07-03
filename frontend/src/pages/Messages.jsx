import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import api from "@/lib/api";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Send, MessageSquare } from "lucide-react";
import { toast } from "sonner";

export default function Messages() {
  const { user } = useAuth();
  const [threads, setThreads] = useState(null);
  const [activeThreadId, setActiveThreadId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  const loadThreads = async () => {
    try {
      const res = await api.get("/messages/threads");
      setThreads(res.data);
      if (!activeThreadId && res.data.length) setActiveThreadId(res.data[0].id);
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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    loadMessages(activeThreadId);
    const interval = setInterval(() => loadMessages(activeThreadId), 30000);
    return () => clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  return (
    <div className="h-[calc(100vh-56px)] flex">
      <aside className="w-full sm:w-80 border-r flex flex-col shrink-0">
        <div className="p-4 border-b">
          <h1 className="font-serif text-xl">Messages</h1>
        </div>
        <div className="flex-1 overflow-y-auto">
          {threads === null && <p className="p-4 text-sm text-muted-foreground">Loading...</p>}
          {threads?.length === 0 && (
            <div className="p-6 text-center text-sm text-muted-foreground">
              <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-40" />
              No messages yet. Message a host or roommate to start a conversation.
            </div>
          )}
          {threads?.map((t) => (
            <button
              key={t.id}
              data-testid={`message-thread-${t.id}`}
              onClick={() => setActiveThreadId(t.id)}
              className={`flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-secondary transition-colors ${activeThreadId === t.id ? "bg-secondary" : ""}`}
            >
              <Avatar className="h-10 w-10">
                <AvatarImage src={t.other_user?.avatar_url} alt={t.other_user?.name} />
                <AvatarFallback>{t.other_user?.name?.[0]}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium truncate">{t.other_user?.name}</p>
                  {t.unread_count > 0 && <span className="rounded-full bg-[#ec4899] text-white text-[10px] font-bold px-1.5 py-0.5 min-w-[18px] text-center">{t.unread_count}</span>}
                </div>
                {t.listing_title && <p className="text-xs text-[#7c3aed] truncate">{t.listing_title}</p>}
                <p className="text-xs text-muted-foreground truncate">{t.last_message_text || "No messages yet"}</p>
              </div>
            </button>
          ))}
        </div>
      </aside>

      <main className="hidden sm:flex flex-1 flex-col">
        {!activeThread && <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm">Select a conversation</div>}
        {activeThread && (
          <>
            <div className="border-b p-4 flex items-center gap-3">
              <Avatar className="h-9 w-9"><AvatarImage src={activeThread.other_user?.avatar_url} /><AvatarFallback>{activeThread.other_user?.name?.[0]}</AvatarFallback></Avatar>
              <div>
                <p className="text-sm font-medium">{activeThread.other_user?.name}</p>
                {activeThread.listing_title && <p className="text-xs text-muted-foreground">Re: {activeThread.listing_title}</p>}
              </div>
            </div>
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3" data-testid="message-thread-view">
              {messages.map((m) => (
                <div key={m.id} className={`flex ${m.sender_id === user?.id ? "justify-end" : "justify-start"}`}>
                  <div className={m.sender_id === user?.id ? "max-w-[70%] rounded-2xl rounded-tr-md bg-[#7c3aed] px-3 py-2 text-sm text-white" : "max-w-[70%] rounded-2xl rounded-tl-md bg-secondary px-3 py-2 text-sm"}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t p-3 flex items-center gap-2">
              <Textarea
                data-testid="message-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
                placeholder="Type a message... (Enter to send)"
                rows={1}
                className="min-h-[40px] resize-none flex-1"
              />
              <Button data-testid="message-send-button" size="icon" onClick={send} disabled={sending || !input.trim()} className="bg-[#7c3aed] hover:bg-[#6d28d9] shrink-0">
                <Send className="h-4 w-4" />
              </Button>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
