export function formatQuestionsForClient(session) {
  const openQs = (session?.questions || []).filter((q) => q.status === "open");
  if (openQs.length === 0) {
    return "All key project questions have been answered!";
  }
  const lines = [
    `Hi! Before I finalize the quote and timeline for the ${session.project_title}, could you confirm a few quick details?`,
    "",
  ];
  openQs.forEach((q, idx) => {
    lines.push(`${idx + 1}. ${q.question}`);
  });
  return lines.join("\n");
}

export function formatDraftBrief(session) {
  if (!session) return "";
  const deliverables = (session.checklist || []).filter((c) => !c.is_acceptance_criterion);
  const suggestions = deliverables.filter((c) => c.source === "rule_engine");
  const confirmedDeliverables = deliverables.filter((c) => c.source !== "rule_engine");
  const acceptance = (session.checklist || []).filter((c) => c.is_acceptance_criterion);
  const exclusions = session.exclusions || [];
  const openDecisions = session.open_decisions || [];

  const lines = [
    `# ${session.project_title} — Project Brief`,
    `Readiness: ${session.readiness.resolved_count}/${session.readiness.total_count} fields confirmed (${session.readiness.is_ready ? "Ready for quote" : "Open decisions remain"})`,
    "",
    "## Confirmed Deliverables",
  ];

  if (confirmedDeliverables.length === 0) {
    lines.push("- No confirmed deliverables yet.");
  } else {
    confirmedDeliverables.forEach((item) => {
      lines.push(`- [${item.checked ? "x" : " "}] ${item.text}`);
    });
  }

  if (suggestions.length > 0) {
    lines.push("", "## Suggested scope additions (not confirmed)");
    suggestions.forEach((item) => lines.push(`- [ ] ${item.text}`));
  }

  if (acceptance.length > 0) {
    lines.push("", "## Acceptance Criteria");
    acceptance.forEach((item) => {
      lines.push(`- [${item.checked ? "x" : " "}] ${item.text}`);
    });
  }

  if (exclusions.length > 0) {
    lines.push("", "## Explicitly Excluded");
    exclusions.forEach((ex) => {
      lines.push(`- Not included: ${ex.text}`);
    });
  }

  lines.push("", "## Open Decisions (To be confirmed)");
  if (openDecisions.length === 0) {
    lines.push("- None — all tracked fields confirmed.");
  } else {
    openDecisions.forEach((od) => {
      lines.push(`- ${od.label}: ${od.note}`);
    });
  }

  return lines.join("\n");
}
