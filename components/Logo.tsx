type LogoProps = {
  variant?: "primary" | "secondary" | "mark";
  inverted?: boolean;
  className?: string;
};

export function Mark({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 398 418" className={className} aria-hidden fill="currentColor">
      <polygon points="0,1 186,126 186,234 94,168 94,418 0,418" />
      <rect x="186" y="0" width="90" height="418" />
      <rect x="276" y="0" width="122" height="86" />
      <rect x="276" y="151" width="112" height="83" />
    </svg>
  );
}

export function Logo({
  variant = "primary",
  inverted = false,
  className = "",
}: LogoProps) {
  const color = inverted ? "text-ivory" : "text-charcoal";

  if (variant === "mark") {
    return <Mark className={`${color} ${className} h-8 w-auto`} />;
  }

  if (variant === "secondary") {
    return (
      <div className={`flex items-center gap-3 ${color} ${className}`}>
        <Mark className="h-10 w-auto shrink-0" />
        <div className="leading-none">
          <div className="font-sans text-lg font-semibold tracking-[0.18em]" style={{ letterSpacing: "0.18em" }}>
            NO
          </div>
          <div className="font-sans text-lg font-semibold tracking-[0.18em]" style={{ letterSpacing: "0.18em" }}>
            FORM
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-3 ${color} ${className}`}>
      <Mark className="h-9 w-auto shrink-0" />
      <div className="whitespace-nowrap text-center leading-none">
        <div className="font-sans text-sm font-semibold tracking-[0.22em] md:text-base" style={{ letterSpacing: "0.22em", paddingLeft: "0.22em" }}>
          NO FORM
        </div>
        <div className="mt-1 hidden font-sans text-[9px] uppercase tracking-label text-current/70 sm:block" style={{ letterSpacing: "0.28em", paddingLeft: "0.28em" }}>
          FURNITURE
        </div>
      </div>
    </div>
  );
}
