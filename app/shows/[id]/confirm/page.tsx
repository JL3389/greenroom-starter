import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeft,
  AlertTriangle,
  CheckCircle2,
  Clock,
  FileText,
  History,
  Sparkles,
} from "lucide-react";
import { getShowById } from "@/lib/queries";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { StatusBadge, DealTypeBadge, PlainBadge } from "@/components/ui/badge";
import { formatShowDateFull } from "@/lib/format";
import { parseDealNotes } from "@/lib/parseDealNotes";
import { getAgentFlag } from "@/lib/agentFlags";
import { ShareConfirmation } from "./share-confirmation";
import { AgentResponse } from "./agent-response";

// ── Mocked AI analysis data ──────────────────────────────────────────────────

type AiFlag = {
  severity: "warn" | "info";
  message: string;
};

function getAiFlags(showId: string, artistId: string | undefined): AiFlag[] {
  if (artistId === "art_coastal_spell") {
    return [
      {
        severity: "warn",
        message:
          "This deal references a walkout pot but does not specify the exact breakeven calculation method. Confirm with agent before show.",
      },
      {
        severity: "warn",
        message:
          "Prior dispute history shows marketing recoups have been a source of conflict with this artist. If any recoups apply to this deal, confirm whether they apply inside or outside the expense cap.",
      },
    ];
  }

  if (artistId === "art_briar_road") {
    return [
      {
        severity: "warn",
        message:
          "Bonus threshold in deal notes may conflict with the structured field — deal was renegotiated by phone before the show. Confirm which figure governs at settlement.",
      },
      {
        severity: "info",
        message:
          "Expense cap is specified in the notes but the structured deal record shows a different value. The prose was updated; the form field was not.",
      },
    ];
  }

  return [];
}

// ── Mocked precedent data ────────────────────────────────────────────────────

type PrecedentDispute = {
  date: string;
  description: string;
  resolution: string;
};

function getPrecedentDisputes(artistId: string | undefined): PrecedentDispute[] {
  if (artistId === "art_coastal_spell") {
    return [
      {
        date: "March 14, 2025",
        description:
          "$900 marketing recoup disputed by WME (Daniel Hwang). Language in deal email was ambiguous about whether recoup was inside or outside the expense cap.",
        resolution: "Resolved with $720 concession. Marcus authorized.",
      },
      {
        date: "October 3, 2024",
        description:
          "Hospitality overage disputed — actual spend exceeded $500 cap by $280. Artist team initially refused to acknowledge the overage.",
        resolution: "Settled: $140 split (50%) absorbed by venue.",
      },
    ];
  }
  return [];
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default async function ConfirmPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const data = await getShowById(id);
  if (!data) notFound();

  const { show, artist, agent, agency, deal } = data;

  if (!deal) {
    return (
      <div className="px-12 py-10 max-w-4xl">
        <BackLink showId={show.id} />
        <div className="text-[13px] text-ink-400">
          No deal entered for this show. Deal confirmation requires deal terms.
        </div>
      </div>
    );
  }

  const parsedSections = parseDealNotes(deal.dealNotesFreetext);
  const aiFlags = getAiFlags(show.id, artist?.id);
  const disputes = getPrecedentDisputes(artist?.id);
  const agentFlag = getAgentFlag(show.id);

  return (
    <div className="px-12 py-10 max-w-7xl">
      <BackLink showId={show.id} />

      <div className="mb-10">
        <div className="flex items-center gap-1.5 mb-4">
          <StatusBadge status={show.status} />
          <DealTypeBadge type={deal.dealType} />
        </div>
        <h1
          className="font-display text-[48px] font-medium text-ink-900 leading-[1.05]"
          style={{ letterSpacing: "-0.02em", fontOpticalSizing: "auto" }}
        >
          Deal Confirmation · {artist?.name}
        </h1>
        <div className="text-[14px] text-ink-400 mt-3">
          {formatShowDateFull(show.date)}
          {agent && (
            <span className="ml-3">
              · {agent.name}
              {agency ? `, ${agency.name}` : ""}
              {agent.email ? (
                <span className="text-ink-300"> · {agent.email}</span>
              ) : null}
            </span>
          )}
        </div>
      </div>

      {agentFlag && <AgentResponse flag={agentFlag} showId={show.id} />}

      <div className="grid grid-cols-[1fr_380px] gap-6 items-start">
        {/* Left column */}
        <div className="space-y-5">
          <DealSummaryCard
            parsedSections={parsedSections}
            dealNotesFreetext={deal.dealNotesFreetext}
          />
        </div>

        {/* Right column */}
        <div className="space-y-4">
          <AiAnalysisPanel flags={aiFlags} />
          <PrecedentMatchPanel artistName={artist?.name} disputes={disputes} />
          <ShareConfirmation
            showId={show.id}
            artistName={artist?.name ?? ""}
            showDate={formatShowDateFull(show.date)}
          />
        </div>
      </div>
    </div>
  );
}

// ── Sub-components ────────────────────────────────────────────────────────────

function BackLink({ showId }: { showId: string }) {
  return (
    <Link
      href={`/shows/${showId}`}
      className="inline-flex items-center gap-1 text-[12px] text-ink-400 hover:text-ink-900 mb-8 transition-colors"
    >
      <ArrowLeft className="h-3.5 w-3.5" /> Back to show
    </Link>
  );
}

function DealSummaryCard({
  parsedSections,
  dealNotesFreetext,
}: {
  parsedSections: ReturnType<typeof parseDealNotes>;
  dealNotesFreetext: string | null;
}) {
  return (
    <Card accent="brand">
      <CardHeader>
        <div>
          <CardTitle>Deal summary</CardTitle>
          <CardDescription>
            Parsed from deal notes. The raw text is shown below for reference.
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
                className="py-3 grid grid-cols-[180px_1fr] gap-4 items-baseline"
              >
                <div className="eyebrow text-[10px] text-ink-400 uppercase tracking-[0.08em]">
                  {section.label}
                </div>
                <div className="text-[13.5px] text-ink-900">{section.value}</div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-[12.5px] text-ink-400 py-4">
            No structured terms could be parsed from the deal notes.
          </p>
        )}

        {dealNotesFreetext && (
          <div className="mt-5 pt-5 border-t border-ink-100/80">
            <div className="eyebrow text-[10px] text-ink-500 mb-2">
              Original deal notes
            </div>
            <div className="text-[12.5px] text-ink-700 bg-canvas-soft rounded-lg p-4 ring-1 ring-ink-200/60 leading-relaxed">
              {dealNotesFreetext}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function AiAnalysisPanel({ flags }: { flags: AiFlag[] }) {
  const hasIssues = flags.length > 0;

  return (
    <Card accent={hasIssues ? "amber" : undefined}>
      <CardHeader>
        <div>
          <CardTitle>AI analysis</CardTitle>
          <CardDescription>
            Flags ambiguities in the deal language.
          </CardDescription>
        </div>
        <Sparkles
          className={`h-4 w-4 shrink-0 ${hasIssues ? "text-amber-600" : "text-ink-300"}`}
        />
      </CardHeader>
      <CardContent>
        {hasIssues ? (
          <div className="space-y-3">
            <div className="flex items-center gap-1.5 mb-3">
              <PlainBadge variant="amber">
                {flags.length} {flags.length === 1 ? "issue" : "issues"} found
              </PlainBadge>
            </div>
            {flags.map((flag, i) => (
              <div key={i} className="flex gap-2.5">
                <AlertTriangle
                  className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${
                    flag.severity === "warn" ? "text-amber-600" : "text-ink-400"
                  }`}
                />
                <p className="text-[12.5px] text-ink-700 leading-relaxed">
                  {flag.message}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex items-center gap-2.5 py-1">
            <CheckCircle2 className="h-4 w-4 text-brand-600 shrink-0" />
            <p className="text-[12.5px] text-ink-700">
              No issues found — deal terms appear consistent and unambiguous.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function PrecedentMatchPanel({
  artistName,
  disputes,
}: {
  artistName: string | undefined;
  disputes: PrecedentDispute[];
}) {
  const hasDisputes = disputes.length > 0;

  return (
    <Card accent={hasDisputes ? "rose" : undefined}>
      <CardHeader>
        <div>
          <CardTitle>Precedent match</CardTitle>
          <CardDescription>
            Prior disputed settlements with this artist.
          </CardDescription>
        </div>
        <History
          className={`h-4 w-4 shrink-0 ${hasDisputes ? "text-rose-600" : "text-ink-300"}`}
        />
      </CardHeader>
      <CardContent>
        {hasDisputes ? (
          <div className="space-y-4">
            <div className="flex items-center gap-1.5 mb-1">
              <PlainBadge variant="rose">
                {disputes.length} prior{" "}
                {disputes.length === 1 ? "dispute" : "disputes"}
              </PlainBadge>
            </div>
            {disputes.map((d, i) => (
              <div
                key={i}
                className="rounded-lg bg-rose-50/50 ring-1 ring-rose-100 p-3 space-y-1"
              >
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3 w-3 text-rose-500 shrink-0" />
                  <span className="text-[11px] font-semibold text-rose-800">
                    {d.date}
                  </span>
                </div>
                <p className="text-[12px] text-ink-700 leading-relaxed">
                  {d.description}
                </p>
                <p className="text-[11.5px] text-ink-500 leading-relaxed">
                  <span className="font-medium text-ink-600">Resolution:</span>{" "}
                  {d.resolution}
                </p>
              </div>
            ))}
            <p className="text-[11.5px] text-ink-500 pt-1">
              Consider requesting explicit confirmation from {artistName ?? "the artist team"} before settlement.
            </p>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 py-1">
            <CheckCircle2 className="h-4 w-4 text-brand-600 shrink-0" />
            <p className="text-[12.5px] text-ink-700">
              No prior disputes on record for this artist at this venue.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
