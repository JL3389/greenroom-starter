import { notFound } from "next/navigation";
import { getShowById } from "@/lib/queries";
import { formatShowDateFull } from "@/lib/format";
import { parseDealNotes } from "@/lib/parseDealNotes";
import { DealTypeBadge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Logomark } from "@/components/brand/logo";
import { Calendar, MapPin, User, FileText } from "lucide-react";
import { ConfirmActions } from "./confirm-actions";

function decodeToken(token: string): { showId: string; deadline: string | null } {
  try {
    const decoded = Buffer.from(token, "base64").toString("utf-8");
    const [showId, deadline] = decoded.split("::");
    return { showId, deadline: deadline ?? null };
  } catch {
    return { showId: "", deadline: null };
  }
}

export default async function ConfirmTokenPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const { showId, deadline } = decodeToken(token);

  if (!showId) notFound();

  const data = await getShowById(showId);
  if (!data || !data.deal) notFound();

  const { show, artist, agent, agency, deal } = data;
  const parsedSections = parseDealNotes(deal.dealNotesFreetext);

  const deadlineLabel = deadline
    ? new Date(deadline + "T00:00:00").toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric",
      })
    : null;

  return (
    <div className="min-h-screen bg-canvas flex flex-col">
      {/* Header */}
      <header className="border-b border-ink-200/60 bg-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Logomark size={28} />
          <div>
            <div
              className="font-display text-ink-900 leading-none"
              style={{ fontSize: 15, fontWeight: 500, letterSpacing: "-0.02em" }}
            >
              Greenroom
            </div>
            <div className="text-[9.5px] text-ink-400 mt-1 leading-none uppercase tracking-[0.1em]">
              The Crescent · Nashville
            </div>
          </div>
        </div>
        <DealTypeBadge type={deal.dealType} />
      </header>

      {/* Content */}
      <div className="flex-1 max-w-2xl mx-auto w-full px-6 py-12 space-y-6">
        {/* Intro */}
        <div>
          <div className="eyebrow text-[10px] text-ink-400 uppercase tracking-[0.1em] mb-3">
            Deal confirmation request
          </div>
          <h1
            className="font-display text-[34px] font-medium text-ink-900 leading-tight mb-4"
            style={{ letterSpacing: "-0.02em" }}
          >
            {artist?.name ?? "Show deal"}
          </h1>
          <div className="flex flex-wrap gap-4 text-[13px] text-ink-500">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-ink-300" />
              {formatShowDateFull(show.date)}
            </span>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-ink-300" />
              The Crescent, Nashville TN
            </span>
            {agent && (
              <span className="flex items-center gap-1.5">
                <User className="h-3.5 w-3.5 text-ink-300" />
                {agent.name}
                {agency ? `, ${agency.name}` : ""}
              </span>
            )}
          </div>
        </div>

        {/* Deadline notice */}
        {deadlineLabel && (
          <div className="rounded-lg border border-amber-200/60 bg-amber-50/40 px-4 py-3 flex items-center gap-2.5 text-[12.5px] text-amber-800">
            <Calendar className="h-3.5 w-3.5 text-amber-600 shrink-0" />
            <span>
              Mariana Reyes is requesting confirmation by{" "}
              <span className="font-semibold">{deadlineLabel}</span>.
            </span>
          </div>
        )}

        {/* Deal summary card */}
        <Card accent="brand">
          <CardHeader>
            <div>
              <CardTitle>Deal terms</CardTitle>
              <CardDescription>
                As recorded by The Crescent · Mariana Reyes
              </CardDescription>
            </div>
            <FileText className="h-4 w-4 text-ink-300 shrink-0" />
          </CardHeader>
          <CardContent>
            {parsedSections.length > 0 ? (
              <div className="divide-y divide-ink-100/80">
                {parsedSections.map((section, i) => (
                  <div
                    key={i}
                    className="py-3 grid grid-cols-[160px_1fr] gap-4 items-baseline"
                  >
                    <div className="eyebrow text-[10px] text-ink-400 uppercase tracking-[0.08em]">
                      {section.label}
                    </div>
                    <div className="text-[13.5px] text-ink-900">{section.value}</div>
                  </div>
                ))}
              </div>
            ) : null}

            {deal.dealNotesFreetext && (
              <div className={parsedSections.length > 0 ? "mt-5 pt-5 border-t border-ink-100/80" : ""}>
                <div className="eyebrow text-[10px] text-ink-500 mb-2">
                  Full deal notes
                </div>
                <div className="text-[12.5px] text-ink-700 bg-canvas-soft rounded-lg p-4 ring-1 ring-ink-200/60 leading-relaxed">
                  {deal.dealNotesFreetext}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Actions */}
        <ConfirmActions showId={show.id} artistName={artist?.name ?? ""} />

        {/* Footer */}
        <p className="text-center text-[11px] text-ink-400 leading-relaxed pt-4">
          This is a read-only confirmation request generated by Greenroom on
          behalf of The Crescent. Confirming indicates agreement with the deal
          terms above as of the date shown.
        </p>
      </div>
    </div>
  );
}
