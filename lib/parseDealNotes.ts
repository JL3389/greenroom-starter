export type ParsedSection = {
  label: string;
  value: string;
};

/**
 * Best-effort parser for free-text deal notes into discrete displayable fields.
 * These notes are prose written by bookers, so parsing is fuzzy by design.
 */
export function parseDealNotes(text: string | null | undefined): ParsedSection[] {
  if (!text) return [];

  const sections: ParsedSection[] = [];

  // Guarantee — "$X,XXX vs", "$X,XXX guarantee", "Flat $X,XXX", "X,XXX g'tee"
  const guaranteeMatch =
    text.match(/\$?([\d,]+)\s*(?:g(?:'|u)?tee|guarantee)\b/i) ||
    text.match(/\bFlat\s+\$?([\d,]+)/i) ||
    text.match(/\$([\d,]+)\s+vs\b/i);
  if (guaranteeMatch) {
    sections.push({ label: "Guarantee", value: `$${guaranteeMatch[1]}` });
  }

  // Percentage split — "80% of net", "80/20 net", "80% net", "80% of GROSS", "70% gross"
  const splitNetMatch = text.match(/(\d+)\s*(?:\/\s*\d+)?\s*%?\s*(?:of\s+)?net/i);
  const splitGrossMatch = !splitNetMatch && text.match(/(\d+)\s*%\s*(?:of\s+)?gross/i);
  if (splitNetMatch) {
    sections.push({
      label: "Percentage split",
      value: `${splitNetMatch[1]}% of net after expenses`,
    });
  } else if (splitGrossMatch) {
    sections.push({
      label: "Percentage split",
      value: `${splitGrossMatch[1]}% of gross`,
    });
  }

  // Expense cap — "expenses capped $X", "expense cap $X", "expenses to $X", "Expenses to X"
  const expCapMatch =
    text.match(/expenses?\s*(?:capped?|cap)\s*\$?([\d,]+)/i) ||
    text.match(/expense\s*cap\s*\$?([\d,]+)/i) ||
    text.match(/expenses\s+to\s+\$?([\d,]+)/i);
  if (expCapMatch) {
    sections.push({ label: "Expense cap", value: `$${expCapMatch[1]}` });
  }

  // Hospitality cap — "hospitality cap $X", "hosp $X", "hospitality $X"
  const hospMatch =
    text.match(/hospitality\s+cap\s+\$?([\d,]+)/i) ||
    text.match(/hosp(?:itality)?\s+\$?([\d,]+)/i);
  if (hospMatch) {
    sections.push({ label: "Hospitality cap", value: `$${hospMatch[1]}` });
  }

  // Performance bonus — "+$X if gross > $Y", "+$X on sellout", "+$X bonus over $Y gross"
  const bonusCtx = text.match(/(\+\$?[\d,k]+[^.;\n]*(?:if|on|over|above|bonus)[^.;\n]*)/i);
  if (bonusCtx) {
    sections.push({ label: "Performance bonus", value: bonusCtx[1].trim() });
  }

  // Walkout pot
  const walkoutMatch = text.match(/walkout[^.;\n]*/i);
  if (walkoutMatch) {
    sections.push({ label: "Walkout pot", value: walkoutMatch[0].trim() });
  }

  // Escalator / ratchet
  const ratchetMatch = text.match(/(?:ratchet|escalat(?:or|es?))[^.;\n]*/i);
  if (ratchetMatch) {
    sections.push({ label: "Escalator", value: ratchetMatch[0].trim() });
  }

  // Recoup lines mentioned in notes
  const recoupMatch = text.match(/(?:recoup|recoup\s+of)[^.;\n]*/i);
  if (recoupMatch) {
    sections.push({ label: "Recoup language", value: recoupMatch[0].trim() });
  }

  return sections;
}
