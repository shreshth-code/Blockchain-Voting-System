const TONE_CLASSES = {
  verified: "text-verified",
  stamp: "text-stamp",
  seal: "text-seal",
  faint: "text-ink-faint",
};

const SIZE_CLASSES = {
  sm: "w-14 h-14 text-[8px] p-1",
  md: "w-20 h-20 text-[9px] p-1.5",
  lg: "w-28 h-28 text-[11px] p-2",
};

/** A circular ink-stamp badge, e.g. "Verified", "Whitelisted", "Admin". */
export default function StampBadge({ label, tone = "verified", size = "md", className = "" }) {
  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-full -rotate-6 font-mono uppercase tracking-wider text-center leading-tight select-none ${TONE_CLASSES[tone]} ${SIZE_CLASSES[size]} ${className}`}
    >
      <span className="absolute inset-0 rounded-full border-2 border-current" />
      <span className="absolute inset-[3px] rounded-full border border-dotted border-current opacity-70" />
      <span className="relative">{label}</span>
    </div>
  );
}
