/* eslint-disable @next/next/no-img-element */
import Link from "next/link";

export function Logo({ href, light = false, size = "md" }: { href: string; light?: boolean; size?: "md" | "lg" }) {
  const h = size === "lg" ? "h-10" : "h-8";
  return (
    <Link href={href} className="flex items-center gap-2.5 shrink-0" aria-label="Sky Soft">
      <img src="/brand/cloud.png" alt="" className={`${h} w-auto`} width={568} height={292} />
      <span dir="ltr" className={`font-[Poppins] text-xl tracking-tight leading-none ${light ? "text-white" : "text-navy-900"}`}>
        <span className="font-bold">SKY</span> <span className={`font-normal ${light ? "text-sky-cyan" : "text-brand-500"}`}>SOFT</span>
      </span>
    </Link>
  );
}

export function WhatsAppIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} fill="currentColor" aria-hidden="true">
      <path d="M16.003 3C8.832 3 3 8.83 3 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.75A12.94 12.94 0 0 0 16 29c7.17 0 13-5.83 13-13S23.17 3 16.003 3Zm0 23.8c-1.98 0-3.92-.53-5.61-1.54l-.4-.24-3.96 1.04 1.06-3.86-.26-.4A10.76 10.76 0 0 1 5.2 16c0-5.96 4.85-10.8 10.8-10.8 5.96 0 10.8 4.84 10.8 10.8 0 5.95-4.84 10.8-10.8 10.8Zm5.93-8.09c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.73.16-.22.33-.84 1.06-1.03 1.28-.19.22-.38.24-.7.08-.33-.16-1.38-.51-2.62-1.62-.97-.87-1.62-1.93-1.81-2.26-.19-.33-.02-.5.14-.66.15-.15.33-.38.49-.57.16-.19.22-.33.33-.54.11-.22.05-.41-.03-.57-.08-.16-.73-1.76-1-2.41-.27-.63-.53-.55-.73-.56h-.62c-.22 0-.57.08-.87.41-.3.33-1.14 1.11-1.14 2.71s1.17 3.14 1.33 3.36c.16.22 2.3 3.5 5.56 4.91.78.34 1.38.54 1.86.69.78.25 1.49.21 2.05.13.63-.09 1.93-.79 2.2-1.55.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.62-.38Z" />
    </svg>
  );
}

/** Decorative "data streams" lines with circuit dots, echoing the logo mark. */
export function StreamLines({ className = "" }: { className?: string }) {
  const lines = [
    { y: 40, x1: 30, x2: 260, d: 0 },
    { y: 78, x1: 0, x2: 330, d: 0.6 },
    { y: 116, x1: 50, x2: 380, d: 1.2 },
    { y: 154, x1: 10, x2: 290, d: 0.3 },
    { y: 192, x1: 70, x2: 240, d: 0.9 },
  ];
  return (
    <svg viewBox="0 0 400 230" className={className} fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="sl" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="400" y2="0">
          <stop offset="0" stopColor="#15c0e8" />
          <stop offset="1" stopColor="#0d71fc" />
        </linearGradient>
      </defs>
      {lines.map((l, i) => (
        <g key={i}>
          <line x1={l.x1} y1={l.y} x2={l.x2} y2={l.y} stroke="url(#sl)" strokeWidth="5" strokeLinecap="round" opacity=".35" />
          <line
            x1={l.x1} y1={l.y} x2={l.x2} y2={l.y} stroke="url(#sl)" strokeWidth="5" strokeLinecap="round"
            strokeDasharray="30 90" className="animate-flow" style={{ animationDelay: `${l.d}s` }}
          />
          <circle cx={l.x1} cy={l.y} r="8" stroke="#15c0e8" strokeWidth="4" fill="#0a1b33" />
        </g>
      ))}
    </svg>
  );
}
