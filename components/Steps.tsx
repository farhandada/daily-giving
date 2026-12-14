// Giving is five steps from the first tap to the coin in the jar. None of
// them moves money in this app: the person pays on the charity's own site.
const STEPS = ["Pick a cause", "Pick a place", "Pick a charity", "You pay on their site, not here", "Add it to your jar"];

export function Steps({ at }: { at: 1 | 2 | 3 | 4 | 5 }) {
  return (
    <div className="mb-3">
      <div className="flex gap-1.5" aria-hidden="true">
        {STEPS.map((s, i) => (
          <span key={s} className={`h-1.5 flex-1 rounded-full ${i < at ? "bg-give" : "bg-hairline"}`} />
        ))}
      </div>
      <p className="mt-1.5 text-[13px] font-bold text-muted">
        Step {at} of {STEPS.length}: <span className="text-ink">{STEPS[at - 1].toLowerCase()}</span>
      </p>
    </div>
  );
}
