/**
 * Clearly labelled Tel-Aqua placement (PDF p. 10, "Commercial separation").
 * Disease alerts, biosecurity warnings and crop-loss prevention content stay
 * free and must never sit inside this slot.
 */
export function SponsorSlot() {
  return (
    <aside aria-label="Sponsored placement" className="border border-dashed border-slate-300 bg-slate-50 p-4">
      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
        Sponsored · Advertisement
      </p>
      <p className="mt-2 text-sm font-semibold text-slate-800">Tel-Aqua</p>
      <p className="mt-1 text-xs leading-5 text-slate-500">
        Sponsor placement (demo). Sponsored content is kept separate from Shrimp.News editorial coverage.
      </p>
    </aside>
  );
}
