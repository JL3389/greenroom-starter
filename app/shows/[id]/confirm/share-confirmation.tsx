"use client";

import { useState } from "react";
import { Share2, Copy, Check, Calendar, Link as LinkIcon } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

export function ShareConfirmation({
  showId,
  artistName,
  showDate,
}: {
  showId: string;
  artistName: string;
  showDate: string;
}) {
  const [deadline, setDeadline] = useState("");
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  function handleGenerate() {
    const payload = deadline ? `${showId}::${deadline}` : showId;
    const token = btoa(payload).replace(/=/g, "");
    setGeneratedLink(`${window.location.origin}/confirm/${token}`);
  }

  async function handleCopy() {
    if (!generatedLink) return;
    await navigator.clipboard.writeText(generatedLink);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().slice(0, 10);

  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Share for confirmation</CardTitle>
          <CardDescription>
            Generate a read-only link for {artistName || "the artist team"} to
            review and confirm.
          </CardDescription>
        </div>
        <Share2 className="h-4 w-4 text-ink-300 shrink-0" />
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <label
            htmlFor="deadline"
            className="eyebrow text-[10px] text-ink-500 block mb-1.5"
          >
            Confirmation deadline (optional)
          </label>
          <div className="relative">
            <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-ink-400 pointer-events-none" />
            <input
              id="deadline"
              type="date"
              min={minDate}
              value={deadline}
              onChange={(e) => {
                setDeadline(e.target.value);
                setGeneratedLink(null);
              }}
              className="w-full pl-8 pr-3 py-2 text-[12.5px] text-ink-900 bg-canvas-soft rounded-lg ring-1 ring-ink-200/80 focus:outline-none focus:ring-brand-500 transition-shadow"
            />
          </div>
        </div>

        {!generatedLink ? (
          <button
            onClick={handleGenerate}
            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-ink-900 text-white text-[13px] font-medium hover:bg-ink-800 transition-colors"
          >
            <LinkIcon className="h-3.5 w-3.5" />
            Generate shareable link
          </button>
        ) : (
          <div className="space-y-2">
            <div className="text-[10px] eyebrow text-ink-500">Shareable link</div>
            <div className="flex gap-2 items-stretch">
              <div className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-canvas-soft ring-1 ring-ink-200/60 text-[11.5px] text-ink-600 font-mono truncate">
                {generatedLink}
              </div>
              <button
                onClick={handleCopy}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-[12px] font-medium ring-1 transition-all ${
                  copied
                    ? "bg-brand-50 text-brand-700 ring-brand-200/80"
                    : "bg-white text-ink-700 ring-ink-200/80 hover:bg-ink-50"
                }`}
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" /> Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </>
                )}
              </button>
            </div>
            {deadline && (
              <p className="text-[11px] text-ink-400">
                Confirmation requested by{" "}
                {new Date(deadline + "T00:00:00").toLocaleDateString("en-US", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
                .
              </p>
            )}
            <button
              onClick={() => {
                setGeneratedLink(null);
                setDeadline("");
              }}
              className="text-[11px] text-ink-400 hover:text-ink-700 transition-colors"
            >
              Reset
            </button>
          </div>
        )}

        <p className="text-[11px] text-ink-400 leading-relaxed">
          The link shows a read-only deal summary. The recipient can confirm the
          terms or flag an issue — no Greenroom account required.
        </p>
      </CardContent>
    </Card>
  );
}
