import { useRef, useState, useEffect } from "react";
import { Upload, FileText, Loader2, AlertTriangle, Send, History } from "lucide-react";
import api from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

const RISK_STYLES = {
  high: "bg-[var(--danger-red-soft)] ring-1 ring-[rgba(239,68,68,0.25)] text-[#991b1b]",
  medium: "bg-[var(--warning-amber-soft)] ring-1 ring-[rgba(245,158,11,0.25)] text-[#92400e]",
  low: "bg-[var(--trust-green-soft)] ring-1 ring-[rgba(34,197,94,0.25)] text-[#166534]",
};

export default function LeaseAnalyzer() {
  const fileInputRef = useRef(null);
  const [pastedText, setPastedText] = useState("");
  const [dragOver, setDragOver] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisId, setAnalysisId] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [fileName, setFileName] = useState(null);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatSending, setChatSending] = useState(false);
  const [history, setHistory] = useState([]);

  useEffect(() => {
    api.get("/lease/history").then((res) => setHistory(res.data)).catch(() => {});
  }, []);

  const analyzeFromText = async (text) => {
    setAnalyzing(true);
    setAnalysis(null);
    setChatMessages([]);
    try {
      const res = await api.post("/lease/analyze", { text });
      setAnalysis(res.data.analysis);
      setAnalysisId(res.data.id);
      setFileName(res.data.filename);
      toast.success("Lease analyzed!");
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not analyze lease");
    } finally {
      setAnalyzing(false);
    }
  };

  const analyzeFromPdf = async (file) => {
    setAnalyzing(true);
    setAnalysis(null);
    setChatMessages([]);
    try {
      const reader = new FileReader();
      const base64 = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
      const res = await api.post("/lease/analyze", { pdf_base64: base64, filename: file.name });
      setAnalysis(res.data.analysis);
      setAnalysisId(res.data.id);
      setFileName(res.data.filename);
      toast.success("Lease analyzed!");
    } catch (e) {
      toast.error(e.response?.data?.detail || "Could not read this PDF. Try pasting the text instead.");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      if (file.type === "application/pdf") analyzeFromPdf(file);
      else toast.error("Please drop a PDF file");
    }
  };

  const sendChat = async () => {
    if (!chatInput.trim() || !analysisId) return;
    const text = chatInput.trim();
    setChatMessages((prev) => [...prev, { role: "user", text }]);
    setChatInput("");
    setChatSending(true);
    try {
      const res = await api.post(`/lease/${analysisId}/chat`, { message: text });
      setChatMessages((prev) => [...prev, { role: "assistant", text: res.data.reply }]);
    } catch (e) {
      toast.error("Chat failed. Please try again.");
    } finally {
      setChatSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl w-full px-4 sm:px-6 lg:px-10 py-8 pb-16">
      <div className="mb-8">
        <h1 className="font-serif text-4xl sm:text-5xl mb-2 text-[#1a1035] tracking-tight leading-tight">AI Lease Analyzer</h1>
        <p className="text-sm text-muted-foreground">Upload a lease PDF or paste the text — AI flags risks and explains every clause.</p>
      </div>

      {!analysis && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div
            onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`rounded-2xl border-2 border-dashed p-10 text-center cursor-pointer transition-colors ${dragOver ? "border-[#7c3aed] bg-[#f3eefe]" : "border-[#eee9fb] bg-white hover:bg-[#faf8ff]"}`}
            data-testid="lease-analyzer-dropzone"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#f3eefe] mx-auto mb-4">
              <Upload className="h-6 w-6 text-[#7c3aed]" />
            </div>
            <p className="text-sm font-medium mb-1 text-[#1a1035]">Drag & drop your lease PDF</p>
            <p className="text-xs text-muted-foreground">or click to browse</p>
            <input ref={fileInputRef} type="file" accept="application/pdf" hidden onChange={(e) => e.target.files?.[0] && analyzeFromPdf(e.target.files[0])} data-testid="lease-analyzer-file-input" />
          </div>

          <div className="rounded-2xl border border-[#eee9fb] bg-white p-6 shadow-[var(--shadow-soft)]">
            <p className="text-sm font-medium mb-3 text-[#1a1035]">Or paste lease text</p>
            <Textarea data-testid="lease-analyzer-text-input" value={pastedText} onChange={(e) => setPastedText(e.target.value)} rows={8} placeholder="Paste your lease agreement text here..." className="mb-4 bg-[#faf8ff] border-[#eee9fb]" />
            <Button data-testid="lease-analyzer-analyze-text-button" onClick={() => analyzeFromText(pastedText)} disabled={analyzing || !pastedText.trim()} className="w-full bg-gradient-to-r from-[#7c3aed] to-[#a855f7] hover:opacity-90 shadow-md shadow-[#7c3aed]/25">
              {analyzing ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null} Analyze Lease
            </Button>
          </div>
        </div>
      )}

      {analyzing && (
        <div className="flex items-center gap-2 text-muted-foreground mt-6"><Loader2 className="h-4 w-4 animate-spin" /> AI is reading your lease...</div>
      )}

      {analysis && (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <FileText className="h-4 w-4 text-[#7c3aed]" />
                <span className="text-sm font-medium">{fileName}</span>
              </div>
              <Button variant="outline" size="sm" onClick={() => { setAnalysis(null); setAnalysisId(null); setPastedText(""); }} data-testid="lease-analyzer-new-analysis-button">New analysis</Button>
            </div>

            <div className="rounded-2xl border p-5 mb-5 bg-white">
              <p className="text-sm text-muted-foreground mb-2">{analysis.summary}</p>
              <div className="flex items-center gap-2">
                <span className="text-xs text-muted-foreground">Overall risk score:</span>
                <Badge className={analysis.overall_risk_score > 60 ? "bg-[var(--danger-red-soft)] text-[#991b1b]" : analysis.overall_risk_score > 30 ? "bg-[var(--warning-amber-soft)] text-[#92400e]" : "bg-[var(--trust-green-soft)] text-[#166534]"}>
                  {analysis.overall_risk_score}/100
                </Badge>
              </div>
            </div>

            <section className="mb-6">
              <h2 className="font-serif text-xl mb-3 flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-[#ef4444]" /> Red Flags ({analysis.red_flags?.length || 0})</h2>
              <div className="space-y-2">
                {analysis.red_flags?.map((f, i) => (
                  <div key={i} className={`rounded-xl p-3 ${RISK_STYLES[f.risk_level] || RISK_STYLES.medium}`} data-testid={`lease-red-flag-${i}`}>
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium">{f.clause}</p>
                      <Badge variant="outline" className="uppercase text-[10px]">{f.risk_level}</Badge>
                    </div>
                    <p className="text-xs opacity-90">{f.explanation}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-6">
              <h2 className="font-serif text-xl mb-3">Clause Explanations</h2>
              <div className="space-y-2">
                {analysis.clause_explanations?.map((c, i) => (
                  <div key={i} className="rounded-xl border p-3">
                    <p className="text-sm font-medium mb-1">{c.clause}</p>
                    <p className="text-xs text-muted-foreground">{c.plain_english}</p>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-6">
              <h2 className="font-serif text-xl mb-3">Market Price Comparison</h2>
              <div className="rounded-xl border p-4 grid grid-cols-2 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Your rent</p>
                  <p className="font-serif text-xl">${analysis.market_comparison?.stated_rent ?? "-"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Market average</p>
                  <p className="font-serif text-xl">${analysis.market_comparison?.estimated_market_rent ?? "-"}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-muted-foreground">{analysis.market_comparison?.verdict}</p>
                </div>
              </div>
            </section>
          </div>

          <div className="rounded-2xl border bg-white p-4 h-fit lg:sticky lg:top-6">
            <p className="text-sm font-medium mb-3">Ask about this lease</p>
            <div className="space-y-2 mb-3 max-h-80 overflow-y-auto">
              {chatMessages.map((m, i) => (
                <div key={i} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                  <div className={m.role === "user" ? "max-w-[85%] rounded-2xl rounded-tr-md bg-[#7c3aed] px-3 py-2 text-sm text-white" : "max-w-[85%] rounded-2xl rounded-tl-md bg-secondary px-3 py-2 text-sm"}>
                    {m.text}
                  </div>
                </div>
              ))}
              {chatMessages.length === 0 && <p className="text-xs text-muted-foreground">e.g. "Can I get out of this lease early?"</p>}
            </div>
            <div className="flex items-center gap-2">
              <Textarea data-testid="lease-chat-input" value={chatInput} onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendChat(); } }}
                rows={1} className="min-h-[40px] resize-none" placeholder="Ask anything..." />
              <Button data-testid="lease-chat-send-button" size="icon" onClick={sendChat} disabled={chatSending || !chatInput.trim()} className="bg-[#7c3aed] hover:bg-[#6d28d9] shrink-0">
                {chatSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
          </div>
        </div>
      )}

      {!analysis && history.length > 0 && (
        <div className="mt-10 max-w-4xl">
          <h2 className="font-serif text-lg mb-3 flex items-center gap-2"><History className="h-4 w-4" /> Previous analyses</h2>
          <div className="space-y-2">
            {history.map((h) => (
              <button key={h.id} onClick={async () => {
                const res = await api.get(`/lease/${h.id}`);
                setAnalysis(res.data.analysis);
                setAnalysisId(res.data.id);
                setFileName(res.data.filename);
                setChatMessages((res.data.chat_history || []).map((c) => ({ role: c.role, text: c.text })));
              }} className="w-full flex items-center justify-between rounded-xl border p-3 text-sm hover:bg-secondary transition-colors text-left">
                <span>{h.filename}</span>
                <span className="text-xs text-muted-foreground">{new Date(h.created_at).toLocaleDateString()}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
