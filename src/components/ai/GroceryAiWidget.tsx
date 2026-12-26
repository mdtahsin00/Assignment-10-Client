"use client";

import { useState } from "react";
import { Sparkles, X, Send, Loader2 } from "lucide-react";
import { greenbasketApi } from "@/services/greenbasket.service";
import { toast } from "sonner";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
}

const SUGGESTIONS = [
  "Suggest a healthy weekly grocery list",
  "What organic items are in stock right now?",
  "Ingredients needed for a quick pasta dinner",
];

export function GroceryAiWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hi! Ask me about products, meal ingredients, weekly lists, or alternatives from live store inventory.",
    },
  ]);

  async function send(text: string) {
    if (!text.trim() || loading) return;
    setMessages((prev) => [...prev, { role: "user", text }]);
    setInput("");
    setLoading(true);
    try {
      const res = await greenbasketApi.askAi({ message: text, intent: "recommend" });
      setMessages((prev) => [...prev, { role: "assistant", text: res.data.reply }]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "AI assistant unavailable");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed bottom-5 right-5 z-50">
      {!open ? (
        <button
          onClick={() => setOpen(true)}
          className="flex items-center gap-2 rounded-full bg-emerald-800 px-5 py-3 text-sm font-semibold text-white shadow-xl hover:bg-emerald-900"
        >
          <Sparkles className="h-4 w-4" />
          AI Grocery Assistant
        </button>
      ) : (
        <div className="flex h-[460px] w-[350px] flex-col overflow-hidden rounded-2xl border border-emerald-200 bg-white shadow-2xl">
          <div className="flex items-center justify-between bg-emerald-900 px-4 py-3 text-white">
            <span className="flex items-center gap-2 text-sm font-semibold">
              <Sparkles className="h-4 w-4" /> GreenBasket AI
            </span>
            <button onClick={() => setOpen(false)} aria-label="Close AI chat">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 space-y-3 overflow-y-auto p-3 text-sm">
            {messages.map((m, i) => (
              <div
                key={i}
                className={`rounded-xl px-3 py-2 ${
                  m.role === "user"
                    ? "ml-8 bg-emerald-800 text-white"
                    : "mr-8 bg-emerald-50 text-slate-800"
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Checking live inventory...
              </div>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5 border-t border-slate-100 px-3 py-2">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] text-emerald-900 hover:bg-emerald-100"
              >
                {s}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2 border-t border-slate-100 p-2"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about groceries..."
              className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-emerald-600"
            />
            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-emerald-800 p-2 text-white hover:bg-emerald-900"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}