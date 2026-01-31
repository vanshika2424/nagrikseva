import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { useChatAnalyze } from "@/hooks/use-chat";
import { useCreateReport } from "@/hooks/use-reports";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Send, Bot, User, MapPin, Mic, FileText, MessageCircle, Shield, Building2, Lightbulb, CheckCircle2 } from "lucide-react";
import { AIAnalysisResponse } from "@shared/schema";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  analysis?: AIAnalysisResponse;
  userInput?: string;
  showActions?: boolean;
}

export default function Home() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [input, setInput] = useState("");
  const [location, setLocation] = useState("New Delhi, India");
  const [editingLocation, setEditingLocation] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [lastUserMessage, setLastUserMessage] = useState("");

  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Namaste ${user?.firstName || "Citizen"}! Welcome to NagrikSeva. I'm here to help you report and resolve civic issues in your area. Simply describe any problem you're facing - like garbage overflow, water leakage, broken streetlights, or traffic issues - and I'll guide you through the reporting process.`
    }
  ]);

  const analyzeMutation = useChatAnalyze();
  const createReportMutation = useCreateReport();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage = input.trim();
    setLastUserMessage(userMessage);
    const userMsg: Message = { 
      id: Date.now().toString(),
      role: "user", 
      content: userMessage 
    };
    setMessages(prev => [...prev, userMsg]);
    setInput("");

    analyzeMutation.mutate(userMessage, {
      onSuccess: (data) => {
        const assistantMsg: Message = {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "",
          analysis: data,
          userInput: userMessage,
          showActions: true
        };
        setMessages(prev => [...prev, assistantMsg]);
      },
      onError: () => {
        setMessages(prev => [...prev, {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: "I apologize, but I'm having trouble analyzing your issue right now. Please try describing it again in a moment."
        }]);
      }
    });
  };

  const handleSubmitReport = async (analysis: AIAnalysisResponse, userInput: string) => {
    try {
      await createReportMutation.mutateAsync({
        description: userInput,
        category: analysis.category,
        location: location,
        authority: analysis.authority,
        aiGuidance: analysis.guidance,
        status: "Reported",
      });

      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: "assistant",
        content: "Your report has been successfully submitted! You can track its progress in the 'My Reports' section. The concerned authority has been notified and will take action soon."
      }]);

      setTimeout(() => navigate("/reports"), 2000);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: Date.now().toString(),
        role: "assistant",
        content: "There was an error submitting your report. Please try again."
      }]);
    }
  };

  const handleJustAdvice = (msgId: string) => {
    setMessages(prev => prev.map(m => 
      m.id === msgId ? { ...m, showActions: false } : m
    ));
    setMessages(prev => [...prev, {
      id: Date.now().toString(),
      role: "assistant",
      content: "No problem! Feel free to describe another issue if you need more assistance. I'm here to help anytime."
    }]);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Waste": return "🗑️";
      case "Water": return "💧";
      case "Air": return "🌬️";
      case "Transport": return "🚗";
      case "Energy": return "⚡";
      default: return "📋";
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "Waste": return "bg-amber-100 text-amber-800 border-amber-200";
      case "Water": return "bg-blue-100 text-blue-800 border-blue-200";
      case "Air": return "bg-sky-100 text-sky-800 border-sky-200";
      case "Transport": return "bg-purple-100 text-purple-800 border-purple-200";
      case "Energy": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-b from-emerald-50 to-white">
      {/* Top Bar */}
      <header className="bg-emerald-600 text-white px-4 py-3 shadow-lg">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight">NagrikSeva</h1>
              <p className="text-xs text-emerald-100">AI Civic Assistant</p>
            </div>
          </div>
          
          {/* Location */}
          <div className="flex items-center gap-2 bg-white/10 rounded-full px-3 py-1.5">
            <MapPin className="w-4 h-4 text-emerald-200" />
            {editingLocation ? (
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                onBlur={() => setEditingLocation(false)}
                onKeyDown={(e) => e.key === "Enter" && setEditingLocation(false)}
                className="bg-transparent border-none text-sm text-white placeholder-emerald-200 focus:outline-none w-32"
                autoFocus
                data-testid="input-location"
              />
            ) : (
              <button 
                onClick={() => setEditingLocation(true)}
                className="text-sm text-emerald-100 hover:text-white transition-colors"
                data-testid="button-edit-location"
              >
                {location}
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-4xl mx-auto p-4 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"}`}
            >
              {/* Avatar */}
              <div className={`
                w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 shadow-sm
                ${msg.role === "user" 
                  ? "bg-slate-700 text-white" 
                  : "bg-emerald-500 text-white"}
              `}>
                {msg.role === "user" ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
              </div>
              
              {/* Message Content */}
              <div className={`max-w-[85%] space-y-3`}>
                {/* Text bubble */}
                {msg.content && (
                  <div className={`
                    px-4 py-3 rounded-2xl text-sm leading-relaxed shadow-sm
                    ${msg.role === "user" 
                      ? "bg-slate-800 text-white rounded-tr-sm" 
                      : "bg-white border border-slate-200 text-slate-700 rounded-tl-sm"}
                  `}>
                    {msg.content}
                  </div>
                )}

                {/* Structured AI Analysis Response */}
                {msg.analysis && (
                  <Card className="overflow-hidden border-emerald-200 shadow-md">
                    {/* Category Header */}
                    <div className="bg-emerald-600 text-white px-4 py-3 flex items-center gap-3">
                      <span className="text-2xl">{getCategoryIcon(msg.analysis.category)}</span>
                      <div>
                        <p className="text-xs text-emerald-200 uppercase tracking-wide">Issue Category</p>
                        <p className="font-semibold text-lg">{msg.analysis.category} Issue</p>
                      </div>
                    </div>

                    <div className="p-4 space-y-4">
                      {/* What Type of Issue */}
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                          <FileText className="w-4 h-4 text-blue-600" />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Issue Type</p>
                          <p className="text-sm text-slate-700">
                            This appears to be a <span className="font-semibold text-emerald-700">{msg.analysis.category}</span> related issue that requires attention from local authorities.
                          </p>
                        </div>
                      </div>

                      {/* Guidance / Action Steps */}
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center flex-shrink-0">
                          <Lightbulb className="w-4 h-4 text-amber-600" />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Recommended Actions</p>
                          <p className="text-sm text-slate-700">{msg.analysis.guidance}</p>
                        </div>
                      </div>

                      {/* Authority */}
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-purple-100 flex items-center justify-center flex-shrink-0">
                          <Building2 className="w-4 h-4 text-purple-600" />
                        </div>
                        <div>
                          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1">Responsible Authority</p>
                          <Badge className={`${getCategoryColor(msg.analysis.category)} border`}>
                            {msg.analysis.authority}
                          </Badge>
                        </div>
                      </div>

                      {/* Action Question */}
                      {msg.showActions && (
                        <div className="pt-3 border-t border-slate-100">
                          <p className="text-sm font-medium text-slate-700 mb-3 flex items-center gap-2">
                            <MessageCircle className="w-4 h-4 text-emerald-600" />
                            Would you like to submit this issue as a report?
                          </p>
                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleSubmitReport(msg.analysis!, msg.userInput!)}
                              disabled={createReportMutation.isPending}
                              className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
                              data-testid="button-submit-report"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                              Submit Report
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => handleJustAdvice(msg.id)}
                              className="flex-1 border-slate-300 text-slate-700 hover:bg-slate-50"
                              data-testid="button-just-advice"
                            >
                              Just Get Advice
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </Card>
                )}
              </div>
            </div>
          ))}
          
          {/* Loading indicator */}
          {analyzeMutation.isPending && (
            <div className="flex gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-500 text-white flex items-center justify-center shadow-sm">
                <Bot className="w-5 h-5" />
              </div>
              <div className="bg-white border border-slate-200 px-4 py-3 rounded-2xl rounded-tl-sm shadow-sm">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                  <span className="text-sm text-slate-500 ml-2">Analyzing your issue...</span>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <div className="bg-white border-t border-slate-200 p-4 shadow-lg">
        <div className="max-w-4xl mx-auto">
          <div className="flex gap-2 items-center">
            <div className="flex-1 relative">
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
                placeholder="Describe your civic issue here..."
                className="pr-10 h-12 rounded-full border-slate-300 focus-visible:ring-emerald-500 text-base"
                disabled={analyzeMutation.isPending}
                data-testid="input-message"
              />
              <button 
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-emerald-600 transition-colors"
                data-testid="button-mic"
              >
                <Mic className="w-5 h-5" />
              </button>
            </div>
            <Button 
              onClick={handleSend} 
              disabled={!input.trim() || analyzeMutation.isPending}
              className="h-12 w-12 rounded-full bg-emerald-600 hover:bg-emerald-700 shrink-0 shadow-md"
              data-testid="button-send"
            >
              <Send className="w-5 h-5" />
            </Button>
          </div>
          <p className="text-xs text-center text-slate-400 mt-2">
            Powered by AI • Your reports help improve our city
          </p>
        </div>
      </div>
    </div>
  );
}
