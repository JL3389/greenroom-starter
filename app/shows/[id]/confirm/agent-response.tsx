"use client";

import { useState } from "react";
import { MessageSquareWarning, CheckCircle2, Send, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { AgentFlag } from "@/lib/agentFlags";

type State = "open" | "resolved";

export function AgentResponse({
  flag,
  showId,
}: {
  flag: AgentFlag;
  showId: string;
}) {
  const [state, setState] = useState<State>("open");
  const [response, setResponse] = useState("");
  const [newLink, setNewLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const flaggedDate = new Date(flag.flaggedAt + "T00:00:00").toLocaleDateString(
    "en-US",
    { month: "long", day: "numeric" },
  );

  function handleResolve() {
    const token = btoa(showId).replace(/=/g, "");
    setNewLink(`${window.location.origin}/confirm/${token}`);
    setState("resolved");
  }

  async function handleCopy() {
    if (!newLink) return;
    await navigator.clipboard.writeText(newLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  if (state === "resolved") {
    return (
      <div className="mb-8 rounded-lg border border-brand-200/60 bg-brand-50/40 p-5 flex gap-3">
        <CheckCircle2 className="h-4 w-4 text-brand-600 mt-0.5 shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="text-[13px] font-semibold text-brand-900">
            Response sent to {flag.agentName}
          </div>
          {newLink && (
            <div className="mt-3 flex gap-2 items-center">
              <div className="flex-1 min-w-0 px-3 py-1.5 rounded-lg bg-white ring-1 ring-brand-200/60 text-[11px] font-mono text-ink-500 truncate">
                {newLink}
              </div>
              <button
                onClick={handleCopy}
                className="shrink-0 px-3 py-1.5 rounded-lg text-[12px] font-medium ring-1 ring-brand-200/80 bg-white text-brand-700 hover:bg-brand-50 transition-colors"
              >
                {copied ? "Copied" : "Copy"}
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <Card accent="amber" className="mb-8">
      <CardHeader>
        <div>
          <CardTitle>Agent flagged an issue</CardTitle>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <MessageSquareWarning className="h-4 w-4 text-amber-600" />
          <span className="text-[11px] font-medium text-amber-700">
            {flag.agentName} · {flaggedDate}
          </span>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Agent comment */}
        <div>
          <div className="eyebrow text-[10px] text-ink-500 mb-2">
            From {flag.agentName}
          </div>
          <blockquote className="text-[13px] text-ink-800 bg-amber-50/50 rounded-lg p-4 ring-1 ring-amber-200/60 leading-relaxed">
            &ldquo;{flag.comment}&rdquo;
          </blockquote>
        </div>

        {/* Response area */}
        <div>
          <label
            htmlFor="agent-response"
            className="eyebrow text-[10px] text-ink-500 block mb-1.5"
          >
            Your response
          </label>
          <textarea
            id="agent-response"
            value={response}
            onChange={(e) => setResponse(e.target.value)}
            placeholder="e.g. The breakeven is calculated as guarantee + approved expenses against gross ticket revenue. Happy to walk through the math — here's the updated link."
            rows={3}
            className="w-full px-3 py-2.5 text-[12.5px] text-ink-900 bg-canvas-soft rounded-lg ring-1 ring-ink-200/80 focus:outline-none focus:ring-brand-500 transition-shadow resize-none leading-relaxed placeholder:text-ink-300"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleResolve}
            disabled={!response.trim()}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-ink-900 text-white text-[12.5px] font-medium hover:bg-ink-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Resolve and resend link
          </button>
          <span className="text-[11px] text-ink-400">
            Generates a new shareable link with your response attached.
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
