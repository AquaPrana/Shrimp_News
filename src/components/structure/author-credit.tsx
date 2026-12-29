import { User } from "lucide-react";

/**
 * Compact byline row: photo (or initials), name, role, and an optional
 * "Demo byline" label (PDF p. 6, p. 10). Real bylines need a verified name,
 * qualification, role and author profile before they replace the demo.
 */
export function AuthorCredit({
  name,
  role,
  photoUrl,
  demo = false,
}: {
  name: string;
  role: string;
  photoUrl?: string | null;
  demo?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-2.5">
      {photoUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={photoUrl} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover" />
      ) : (
        <span
          aria-hidden="true"
          className="inline-flex h-10 w-10 shrink-0 items-end justify-center overflow-hidden rounded-full bg-slate-200 text-slate-400"
        >
          <User className="h-8 w-8 translate-y-1" strokeWidth={1.5} />
        </span>
      )}
      <span className="flex flex-col leading-tight">
        <span className="text-sm font-semibold text-slate-900">{name}</span>
        <span className="text-xs text-slate-500">{role}</span>
        {demo ? (
          <span className="mt-0.5 text-[11px] font-bold text-[#A8321F]">Demo byline</span>
        ) : null}
      </span>
    </div>
  );
}
