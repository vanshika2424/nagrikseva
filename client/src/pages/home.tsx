import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";
import { useChatAnalyze } from "@/hooks/use-chat";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { CreateReportDialog } from "@/components/CreateReportDialog";
import { Send, Bot, User, Sparkles, MapPin, AlertCircle } from "lucide-react";
import { AIAnalysisResponse } from "@shared/schema";

interface Message {
  role: "user" | "assistant";
  content: string;
  analysis?: AIAnalysisResponse;
}

export default function Home() {
  const { user } = useAuth();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: `Hello ${user?.firstName || "there"}! I'm your NagrikSeva assistant. Describe any civic issue you're facing (like "overflowing garbage in Indiranagar") and I'll help you report it to the right authority.`
    }
  ]);
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [pendingReport, setPendingReport] = useState<Partial<AIAnalysisResponse> | null>(null);

  const analyzeMutation = useChatAnalyze();

  const handleSend = () => {
    if (!input.trim()) return;

    const userMsg: Message = { role: "user", content: input };
    setMessages(prev => [...prev, userMsg]);
    setInput("");

    analyzeMutation.mutate(input, {
      onSuccess: (data) => {
        setMessages(prev => [...prev, {
          role: "assistant",
          content: `I've analyzed your report. It seems to be related to ${data.category}. The responsible authority is ${data.authority}. Here is some guidance: ${data.guidance}. Would you like to file this report officially?`,
          analysis: data
        }]);
      },
      onError: () => {
        setMessages(prev => [...prev, {
          role: "assistant",
          content: "I'm sorry, I couldn't process that request right now. Please try again later."
        }]);
      }
    });
  };

  const handleCreateClick = (analysis: AIAnalysisResponse) => {
    setPendingReport(analysis);
    setShowReportDialog(true);
  };

  return (
    <Layout>
      <div className="max-w-3xl mx-auto h-[calc(100vh-10rem)] flex flex-col">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-display font-bold text-slate-900">Civic Assistant</h1>
          <p className="text-slate-500 mt-2">AI-powered reporting for faster resolutions</p>
        </div>

        <Card className="flex-1 flex flex-col overflow-hidden bg-white shadow-xl shadow-slate-200/50 border-slate-100 rounded-2xl">
          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
              >
                <div className={`
                  w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0
                  ${msg.role === "user" ? "bg-slate-200 text-slate-600" : "bg-emerald-100 text-emerald-600"}
                `}>
                  {msg.role === "user" ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                </div>
                
                <div className={`space-y-3 max-w-[80%]`}>
                  <div className={`
                    p-4 rounded-2xl text-sm leading-relaxed shadow-sm
                    ${msg.role === "user" 
                      ? "bg-slate-900 text-white rounded-tr-none" 
                      : "bg-slate-50 border border-slate-100 text-slate-700 rounded-tl-none"}
                  `}>
                    {msg.content}
                  </div>

                  {/* AI Analysis Card */}
                  {msg.analysis && (
                    <div className="bg-white border border-emerald-100 rounded-xl p-4 shadow-sm animate-in fade-in slide-in-from-bottom-4">
                      <div className="flex items-center gap-2 mb-3 text-emerald-700 font-medium text-sm">
                        <Sparkles className="w-4 h-4" />
                        AI Analysis
                      </div>
                      <div className="grid grid-cols-2 gap-3 mb-4 text-xs">
                        <div className="bg-slate-50 p-2 rounded border border-slate-100">
                          <span className="text-slate-400 block mb-1">Category</span>
                          <span className="font-semibold text-slate-700">{msg.analysis.category}</span>
                        </div>
                        <div className="bg-slate-50 p-2 rounded border border-slate-100">
                          <span className="text-slate-400 block mb-1">Authority</span>
                          <span className="font-semibold text-slate-700">{msg.analysis.authority}</span>
                        </div>
                      </div>
                      <Button 
                        onClick={() => handleCreateClick(msg.analysis!)}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white h-9"
                      >
                        Proceed to File Report
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
            
            {analyzeMutation.isPending && (
              <div className="flex gap-3">
                 <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                    <Bot className="w-5 h-5" />
                 </div>
                 <div className="bg-slate-50 border border-slate-100 p-4 rounded-2xl rounded-tl-none flex items-center gap-2">
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce" />
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-75" />
                    <span className="w-2 h-2 bg-emerald-400 rounded-full animate-bounce delay-150" />
                 </div>
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="p-4 bg-slate-50 border-t border-slate-100">
            <div className="flex gap-2">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSend()}
                placeholder="Type your issue here..."
                className="bg-white border-slate-200 focus-visible:ring-emerald-500 h-12 rounded-xl"
                disabled={analyzeMutation.isPending}
              />
              <Button 
                onClick={handleSend} 
                disabled={!input.trim() || analyzeMutation.isPending}
                className="h-12 w-12 rounded-xl bg-emerald-600 hover:bg-emerald-700 shrink-0"
              >
                <Send className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </Card>
      </div>

      <CreateReportDialog 
        open={showReportDialog} 
        onOpenChange={setShowReportDialog}
        defaultValues={pendingReport ? {
          category: pendingReport.category,
          authority: pendingReport.authority as string,
          aiGuidance: pendingReport.guidance as string,
          // We can't guess location yet unless extracted from text, but for now user fills it
        } : undefined}
      />
    </Layout>
  );
}
