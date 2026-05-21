"use client";

import { useState } from "react";
import { Check, Flag, Send, X } from "lucide-react";

type State = "idle" | "flagging" | "confirmed" | "flagged";

export function ConfirmActions({
  showId,
  artistName,
}: {
  showId: string;
  artistName: string;
}) {
  const [state, setState] = useState<State>("idle");
  const [issueText, setIssueText] = useState("");

  if (state === "confirmed") {
    return (
      <div className="rounded-lg border border-brand-200/60 bg-brand-50/40 p-6 text-center space-y-2">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 ring-1 ring-brand-200/80 mx-auto">
          <Check className="h-5 w-5 text-brand-700" />
        </div>
        <div className="text-[15px] font-semibold text-brand-900">
          Deal confirmed
        </div>
        <p className="text-[12.5px] text-ink-500 max-w-sm mx-auto leading-relaxed">
          Your confirmation has been recorded. The Crescent will be notified.
        </p>
      </div>
    );
  }

  if (state === "flagged") {
    return (
      <div className="rounded-lg border border-amber-200/60 bg-amber-50/40 p-6 text-center space-y-2">
        <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 ring-1 ring-amber-200/80 mx-auto">
          <Flag className="h-5 w-5 text-amber-700" />
        </div>
        <div className="text-[15px] font-semibold text-amber-900">
          Issue flagged
        </div>
        <p className="text-[12.5px] text-ink-500 max-w-sm mx-auto leading-relaxed">
          Mariana Reyes will receive your message and follow up directly.
        </p>
      </div>
    );
  }

  if (state === "flagging") {
    return (
      <div className="rounded-lg border border-ink-200/80 bg-white p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-[13px] font-semibold text-ink-900">
            Flag an issue
          </h3>
          <button
            onClick={() => setState("idle")}
            className="text-ink-400 hover:text-ink-700 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <p className="text-[12px] text-ink-500 leading-relaxed">
          Describe the issue with the deal terms. Be specific — Mariana will
          follow up directly.
        </p>
        <textarea
          value={issueText}
          onChange={(e) => setIssueText(e.target.value)}
          placeholder="e.g. The expense cap figure doesn't match what we agreed — our email from March 4th says $3,000, not $2,500."
          rows={4}
          className="w-full px-3 py-2.5 text-[12.5px] text-ink-900 bg-canvas-soft rounded-lg ring-1 ring-ink-200/80 focus:outline-none focus:ring-brand-500 transition-shadow resize-none leading-relaxed placeholder:text-ink-300"
        />
        <div className="flex gap-2.5">
          <button
            onClick={() => setState("flagged")}
            disabled={!issueText.trim()}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-ink-900 text-white text-[13px] font-medium hover:bg-ink-800 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="h-3.5 w-3.5" />
            Send to Mariana
          </button>
          <button
            onClick={() => setState("idle")}
            className="px-4 py-2.5 rounded-lg text-[13px] text-ink-600 ring-1 ring-ink-200/80 hover:bg-ink-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  // idle
  return (
    <div className="space-y-3">
      <p className="text-[12.5px] text-ink-500 text-center leading-relaxed">
        Do the deal terms above match what{" "}
        {artistName ? `${artistName} agreed to` : "you agreed to"}?
      </p>
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setState("confirmed")}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-brand-700 text-white text-[13px] font-semibold hover:bg-brand-800 transition-colors shadow-sm"
        >
          <Check className="h-4 w-4" />
          Confirm deal
        </button>
        <button
          onClick={() => setState("flagging")}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-lg text-ink-700 text-[13px] font-semibold ring-1 ring-ink-200/80 hover:bg-ink-50 transition-colors"
        >
          <Flag className="h-4 w-4" />
          Flag an issue
        </button>
      </div>
    </div>
  );
}
