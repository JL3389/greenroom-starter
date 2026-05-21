export type AgentFlag = {
  showId: string;
  agentName: string;
  comment: string;
  flaggedAt: string;
  resolved: boolean;
};

export const AGENT_FLAGS: AgentFlag[] = [
  {
    showId: "show_coastal_spell_dispute",
    agentName: "Tom Neary",
    comment:
      "Can you clarify how the walkout pot breakeven is calculated? Want to confirm before the show.",
    flaggedAt: "2026-05-20",
    resolved: false,
  },
];

export function getAgentFlag(showId: string): AgentFlag | null {
  return AGENT_FLAGS.find((f) => f.showId === showId && !f.resolved) ?? null;
}

export const FLAGGED_SHOW_IDS: ReadonlySet<string> = new Set(
  AGENT_FLAGS.filter((f) => !f.resolved).map((f) => f.showId),
);
