import { useState, useRef, useEffect, FormEvent } from "react";
import { Send, MapPin, Sparkles, Compass, AlertCircle, RefreshCw } from "lucide-react";
import { Message } from "../types";
import { motion, AnimatePresence } from "motion/react";
import Markdown from "react-markdown";

interface TravelConsultantChatProps {
  messages: Message[];
  onSendMessage: (text: string) => void;
  isLoading: boolean;
}

const PRESETS = [
  { text: "Suggest a 5-day adventure in Tokyo 🗼", label: "Tokyo Plan" },
  { text: "Help me find beach destinations on a mid-range budget 🏖️", label: "Beach Vacay" },
  { text: "Plan a family-friendly cultural trip to Rome 🏛️", label: "Family Rome" },
  { text: "I want a 4-day active hiking retreat in Switzerland 🏔️", label: "Swiss Hiking" },
];

const LOADING_STEPS = [
  "Searching destinations...",
  "Comparing flights...",
  "Checking weather...",
  "Finding hidden gems...",
  "Optimizing itinerary...",
  "Calculating budget...",
  "Preparing packing checklist...",
  "Finalizing your journey..."
];

export default function TravelConsultantChat({
  messages,
  onSendMessage,
  isLoading,
}: TravelConsultantChatProps) {
  const [input, setInput] = useState("");
  const [loadingStep, setLoadingStep] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to the bottom of the chat
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  // Rotate loading step descriptions during loading state
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isLoading) {
      setLoadingStep(0);
      interval = setInterval(() => {
        setLoadingStep((prev) => (prev + 1) % LOADING_STEPS.length);
      }, 1800); // Shorter interval for smoother progression through steps
    }
    return () => clearInterval(interval);
  }, [isLoading]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input.trim());
    setInput("");
  };

  return (
    <div id="consultant-chat-container" className="flex flex-col h-full bg-white rounded-3xl border border-natural-border shadow-sm overflow-hidden">
      {/* Header */}
      <div id="chat-header" className="px-6 py-4 bg-natural-primary text-white flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-natural-accent flex items-center justify-center text-white font-bold text-lg shadow-inner">
            <span>TG</span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h2 className="font-serif italic font-bold text-base tracking-wide">TravelGPT</h2>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            </div>
            <p className="text-xs text-[#E5D3B3]">Elite Travel Consultant</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 bg-white/10 px-2.5 py-1 rounded-full border border-white/20">
          <Sparkles className="w-3.5 h-3.5 text-[#E5D3B3]" />
          <span className="text-[10px] text-[#E5D3B3] font-semibold tracking-wider uppercase">Active Concierge</span>
        </div>
      </div>

      {/* Message Area */}
      <div id="chat-messages" className="flex-1 overflow-y-auto p-6 space-y-4 bg-natural-aside/40">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
            <div className="w-16 h-16 rounded-full bg-natural-aside border border-natural-border flex items-center justify-center text-natural-primary mb-2">
              <Compass className="w-8 h-8 animate-spin-slow text-natural-primary" />
            </div>
            <h3 className="text-natural-text font-serif italic text-xl font-bold">Where is your next adventure?</h3>
            <p className="text-natural-primary/80 text-sm max-w-sm">
              I am TravelGPT, your elite personal travel strategist. Tell me your dream vibe, budget, or preferred dates, and let us build the perfect journey.
            </p>
            <div className="grid grid-cols-2 gap-2.5 w-full max-w-md pt-4">
              {PRESETS.map((preset, idx) => (
                <button
                  key={idx}
                  id={`preset-btn-${idx}`}
                  onClick={() => onSendMessage(preset.text)}
                  className="p-3 text-left bg-white border border-natural-border hover:border-natural-accent hover:bg-natural-aside rounded-xl transition-all duration-200 text-xs text-natural-primary font-semibold shadow-sm active:scale-95"
                >
                  {preset.label}
                  <p className="text-[10px] text-natural-primary/60 font-normal mt-1 line-clamp-1">{preset.text}</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((msg, idx) => (
              <motion.div
                key={idx}
                id={`chat-msg-${idx}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className={`flex gap-2.5 items-start ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                {msg.sender === "bot" && (
                  <div className="w-8 h-8 rounded-full bg-natural-primary text-white flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0 mt-1">
                    TG
                  </div>
                )}
                
                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-3 text-sm shadow-sm leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-natural-primary text-white rounded-tr-none"
                      : "bg-white text-natural-text border border-natural-border rounded-tl-none"
                  }`}
                >
                  {/* Process paragraphs and clean spacing using Markdown rendering */}
                  <div className="markdown-body text-sm font-medium leading-relaxed">
                    <Markdown
                      components={{
                        h1: ({ children }) => <h1 className="font-serif italic text-lg font-bold text-natural-primary mt-3 mb-1.5">{children}</h1>,
                        h2: ({ children }) => <h2 className="font-serif italic text-base font-bold text-natural-primary mt-2.5 mb-1">{children}</h2>,
                        h3: ({ children }) => <h3 className="font-bold text-sm text-natural-primary mt-2 mb-1">{children}</h3>,
                        p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed whitespace-pre-wrap">{children}</p>,
                        ul: ({ children }) => <ul className="list-disc pl-5 mb-2 space-y-1">{children}</ul>,
                        ol: ({ children }) => <ol className="list-decimal pl-5 mb-2 space-y-1">{children}</ol>,
                        li: ({ children }) => <li className="mb-0.5 leading-relaxed">{children}</li>,
                        strong: ({ children }) => <strong className="font-bold text-natural-accent">{children}</strong>,
                      }}
                    >
                      {msg.text}
                    </Markdown>
                  </div>
                  <span
                    className={`block text-[9px] mt-1.5 text-right ${
                      msg.sender === "user" ? "text-white/75" : "text-natural-primary/50"
                    }`}
                  >
                    {msg.timestamp}
                  </span>
                </div>

                {msg.sender === "user" && (
                  <div className="w-8 h-8 rounded-full bg-natural-accent text-white flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0 mt-1">
                    U
                  </div>
                )}
              </motion.div>
            ))}

            {/* Simulated Live Thinking State with rotating logs */}
            {isLoading && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-start items-start gap-2.5"
              >
                <div className="w-8 h-8 rounded-full bg-natural-primary text-white flex items-center justify-center font-bold text-xs shadow-sm flex-shrink-0 mt-1">
                  TG
                </div>
                
                <div className="bg-white border border-natural-border text-natural-text rounded-2xl rounded-tl-none px-4 py-3.5 text-sm shadow-sm w-[78%] space-y-3">
                  <div className="flex items-center gap-2 text-natural-accent">
                    <RefreshCw className="w-4 h-4 animate-spin text-natural-accent" />
                    <span className="font-semibold text-xs text-natural-primary tracking-wider uppercase">TravelGPT is planning...</span>
                  </div>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={loadingStep}
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 5 }}
                      transition={{ duration: 0.2 }}
                      className="text-xs text-natural-primary/80 italic flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-natural-accent flex-shrink-0" />
                      <span className="font-semibold text-natural-text/90">{LOADING_STEPS[loadingStep]}</span>
                    </motion.div>
                  </AnimatePresence>
                  <div className="flex gap-1">
                    <span className="w-2 h-2 rounded-full bg-natural-accent animate-bounce [animation-delay:-0.3s]"></span>
                    <span className="w-2 h-2 rounded-full bg-natural-accent animate-bounce [animation-delay:-0.15s]"></span>
                    <span className="w-2 h-2 rounded-full bg-natural-accent animate-bounce"></span>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      {/* Suggested Prompts beneath chat messages but above typing box */}
      {!isLoading && (
        <div className="px-4 py-2 border-t border-natural-border/40 bg-white/90 overflow-x-auto scrollbar-none flex gap-1.5 whitespace-nowrap">
          {PRESETS.map((preset, idx) => (
            <button
              key={idx}
              id={`chat-chip-${idx}`}
              type="button"
              onClick={() => onSendMessage(preset.text)}
              className="px-3.5 py-1.5 bg-natural-aside hover:bg-natural-accent/10 border border-natural-border text-natural-primary hover:text-natural-accent rounded-full text-[10px] font-bold tracking-tight transition-all active:scale-95"
            >
              {preset.label}
            </button>
          ))}
        </div>
      )}

      {/* Input Box */}
      <form id="chat-input-form" onSubmit={handleSubmit} className="p-4 border-t border-natural-border bg-white flex gap-2 items-center">
        <input
          id="chat-text-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isLoading ? "Please wait..." : "Ask TravelGPT anything or add preferences..."}
          disabled={isLoading}
          className="flex-1 bg-natural-aside border border-natural-border focus:border-natural-accent focus:bg-white focus:outline-none rounded-xl px-4 py-3 text-sm text-natural-text placeholder-natural-primary/50 transition-all"
        />
        <button
          id="chat-send-btn"
          type="submit"
          disabled={!input.trim() || isLoading}
          className="w-12 h-12 rounded-xl bg-natural-accent text-white hover:bg-natural-primary transition-colors flex items-center justify-center shadow-sm disabled:bg-natural-aside disabled:text-natural-primary/30"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
