export default function ProduceArt({ name, size = 18, className = "" }) {
  const s = { width: size, height: size, flexShrink: 0, display: "inline-block" };
  if (name === "tomato") return (
    <svg viewBox="0 0 32 32" style={s} className={className} aria-hidden="true">
      <defs><radialGradient id="tomG" cx="35%" cy="30%" r="68%"><stop offset="0%" stopColor="#ff8a65"/><stop offset="55%" stopColor="#e53935"/><stop offset="100%" stopColor="#8e0000"/></radialGradient></defs>
      <circle cx="16" cy="17.5" r="10.5" fill="url(#tomG)"/>
      <ellipse cx="12" cy="13.5" rx="2.5" ry="1.3" fill="#fff" opacity="0.35" transform="rotate(-25 12 13.5)"/>
      <path d="M16 7c-2 2.5-5 1.5-6 3 2.5.5 4.2 1 6 0 1.8 1 3.5.5 6 0-1-1.5-4-.5-6-3z" fill="#2e7d32"/>
    </svg>
  );
  if (name === "maize") return (
    <svg viewBox="0 0 32 32" style={s} className={className} aria-hidden="true">
      <defs><linearGradient id="mzG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#ffe082"/><stop offset="60%" stopColor="#f59e0b"/><stop offset="100%" stopColor="#b45309"/></linearGradient></defs>
      <ellipse cx="16" cy="14" rx="5.5" ry="10.5" fill="url(#mzG)"/>
      <path d="M10.5 16c0 7 5.5 12 5.5 12s-7-2-8.5-9c1-2 2-3 3-3zm11 0c0 7-5.5 12-5.5 12s7-2 8.5-9c-1-2-2-3-3-3z" fill="#2e7d32"/>
    </svg>
  );
  if (name === "avocado") return (
    <svg viewBox="0 0 32 32" style={s} className={className} aria-hidden="true">
      <defs><linearGradient id="avG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#a3e635"/><stop offset="100%" stopColor="#3f6212"/></linearGradient></defs>
      <path d="M16 4c-4.5 0-8 9-8 15.5A8 8 0 0 0 24 19.5C24 13 20.5 4 16 4z" fill="#1b4332"/>
      <path d="M16 6c-3.5 0-6.3 7.5-6.3 13a6.3 6.3 0 0 0 12.6 0C22.3 13.5 19.5 6 16 6z" fill="url(#avG)"/>
      <circle cx="16" cy="19.5" r="3.4" fill="#78350f"/>
    </svg>
  );
  if (name === "basket") return (
    <svg viewBox="0 0 32 32" style={s} className={className} aria-hidden="true">
      <defs><linearGradient id="bsG" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#f59e0b"/><stop offset="100%" stopColor="#92400e"/></linearGradient></defs>
      <path d="M9 13l5-7h4l5 7" stroke="#d97706" strokeWidth="2.2" fill="none" strokeLinecap="round"/>
      <path d="M5 13h22l-2.5 13h-17z" fill="url(#bsG)"/>
      <rect x="4" y="11.5" width="24" height="3" rx="1.5" fill="#b45309"/>
    </svg>
  );
  if (name === "shield") return (
    <svg viewBox="0 0 32 32" style={s} className={className} aria-hidden="true">
      <defs><linearGradient id="shG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#34d399"/><stop offset="100%" stopColor="#065f46"/></linearGradient></defs>
      <path d="M16 3l10 4v8c0 6.5-4.3 11.8-10 14C10.3 26.8 6 21.5 6 15V7l10-4z" fill="url(#shG)"/>
      <path d="M11.5 16l3 3 6-6.5" stroke="#fff" strokeWidth="2.3" fill="none" strokeLinecap="round"/>
    </svg>
  );
  if (name === "phone") return (
    <svg viewBox="0 0 32 32" style={s} className={className} aria-hidden="true">
      <rect x="8" y="3" width="16" height="26" rx="3.5" fill="#10b981"/>
      <rect x="10" y="6.5" width="12" height="17" rx="1" fill="#ecfdf5"/>
      <circle cx="16" cy="26" r="1.4" fill="#ecfdf5"/>
    </svg>
  );
  if (name === "pin") return (
    <svg viewBox="0 0 32 32" style={s} className={className} aria-hidden="true">
      <path d="M16 3a9 9 0 0 0-9 9c0 6.8 9 17 9 17s9-10.2 9-17a9 9 0 0 0-9-9z" fill="#f59e0b"/>
      <circle cx="16" cy="12" r="3.4" fill="#fffbeb"/>
    </svg>
  );
  if (name === "cart") return (
    <svg viewBox="0 0 32 32" style={s} className={className} aria-hidden="true">
      <defs><linearGradient id="ctG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#fbbf24"/><stop offset="100%" stopColor="#d97706"/></linearGradient></defs>
      <path d="M3 6h4l3.2 13h13.3l2.5-9H9" fill="none" stroke="url(#ctG)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
      <circle cx="12" cy="24.5" r="2.2" fill="#f59e0b"/>
      <circle cx="22" cy="24.5" r="2.2" fill="#f59e0b"/>
    </svg>
  );
  if (name === "sukuma") return (
    <svg viewBox="0 0 32 32" style={s} className={className} aria-hidden="true">
      <defs><linearGradient id="skG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#4ade80"/><stop offset="100%" stopColor="#14532d"/></linearGradient></defs>
      <path d="M16 4c-5 1-9 6-8 13 1 5 4 8 8 9 4-1 7-4 8-9 1-7-3-12-8-13z" fill="url(#skG)"/>
      <path d="M16 7v21M16 14l-4-3M16 18l4-3" stroke="#bbf7d0" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
    </svg>
  );
  if (name === "ndizi") return (
    <svg viewBox="0 0 32 32" style={s} className={className} aria-hidden="true">
      <defs><linearGradient id="ndG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#fef08a"/><stop offset="60%" stopColor="#eab308"/><stop offset="100%" stopColor="#a16207"/></linearGradient></defs>
      <path d="M23 6c-1 8-7 16-16 17-2 0-3-1.5-2-3 6-2 11-7 13-14 1-1.5 4-1.5 5 0z" fill="url(#ndG)"/>
      <path d="M25 9c-1 8-7 16-16 17-1.5 0-2-1-1-2 6-2 11-7 13-14 1-1.5 3-2 4-1z" fill="#facc15" opacity="0.85"/>
      <circle cx="23.5" cy="5.5" r="1.6" fill="#78350f"/>
    </svg>
  );
  if (name === "embe") return (
    <svg viewBox="0 0 32 32" style={s} className={className} aria-hidden="true">
      <defs><linearGradient id="emG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#fb7185"/><stop offset="50%" stopColor="#f59e0b"/><stop offset="100%" stopColor="#eab308"/></linearGradient></defs>
      <path d="M18 5c5 0 8 5 7 11-1 6-6 11-11 11-4 0-7-3-7-7 0-7 5-15 11-15z" fill="url(#emG)"/>
      <path d="M18 5c2-2 5-2 6 0-2 2-4 2-6 0z" fill="#15803d"/>
    </svg>
  );
  if (name === "beans") return (
    <svg viewBox="0 0 32 32" style={s} className={className} aria-hidden="true">
      <defs><radialGradient id="bnG" cx="35%" cy="30%" r="70%"><stop offset="0%" stopColor="#ef4444"/><stop offset="100%" stopColor="#7f1d1d"/></radialGradient></defs>
      <ellipse cx="11" cy="14" rx="4.5" ry="6.5" transform="rotate(-25 11 14)" fill="url(#bnG)"/>
      <ellipse cx="21" cy="13" rx="4.5" ry="6.5" transform="rotate(20 21 13)" fill="url(#bnG)"/>
      <ellipse cx="16" cy="21" rx="4.5" ry="6.5" transform="rotate(65 16 21)" fill="url(#bnG)"/>
    </svg>
  );
  return (
    <svg viewBox="0 0 32 32" style={s} className={className} aria-hidden="true">
      <defs><linearGradient id="lfG" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stopColor="#6ee7b7"/><stop offset="100%" stopColor="#047857"/></linearGradient></defs>
      <path d="M26 5C14 5 7 12 7 23c0 1.5.5 3 1 4 4-6 10-11 16-14-4 5-8 9-12 13 8 0 15-6 15-17 0-1.5-.3-3-1-4z" fill="url(#lfG)"/>
    </svg>
  );
}
