// Eigen iconen: hoekig en stevig, zoals de lijnen in het logo.
const P = {
  flipper: <><path d="M6.500 7.500a4.500 4.500 0 1 0 2 8.500L20.500 20a1.700 1.700 0 0 0 1.200-3.100L10.500 9.300a4.500 4.500 0 0 0-4-1.800Z" /><path d="M6.500 12h.01" strokeWidth="3.500" strokeLinecap="round" /></>,
  bal: <><circle cx="12" cy="12" r="9" /><path d="M7.500 10.500A5 5 0 0 1 11 7" /></>,
  kast: <path d="M6 2.500h12V9H6zM7 9 4 18.500h16L17 9M5.500 18.500v3M18.500 18.500v3M10 15h4" />,
  beker: <><path d="M7 4h10v6a5 5 0 0 1-10 0zM7 6H3v1.500A4 4 0 0 0 7 11.500M17 6h4v1.500a4 4 0 0 1-4 4M12 15v5M7.500 20.500h9" /></>,
  kroon: <path d="M3.500 19V7l5 4L12 5l3.500 6 5-4v12z" />,
  vuur: <path d="M12.500 2.500c.5 4 5.500 6 5.500 11.500a6 6 0 0 1-12 0c0-2.500 1.200-4 2.400-5 .1 1.700.8 2.800 1.800 3.300C9.600 8.500 10.500 5.500 12.500 2.500Z" />,
  kalender: <path d="M4 6h16v14.500H4zM4 11h16M8.500 3v4M15.500 3v4" />,
  klok: <><circle cx="12" cy="12" r="9" /><path d="M12 7v5.500l3.500 2" /></>,
  stopwatch: <><circle cx="12" cy="13.500" r="7.500" /><path d="M12 13.500V9.500M9.500 2.500h5M12 2.500V6M18.500 6.500l1.500 1.500" /></>,
  pin: <><path d="M12 21.500S5 15 5 10a7 7 0 0 1 14 0c0 5-7 11.500-7 11.500Z" /><circle cx="12" cy="10" r="2.300" /></>,
  route: <path d="M12 3l8 18-8-4.500L4 21z" />,
  spelers: <><circle cx="9" cy="8" r="3.700" /><path d="M2.500 20.500V19a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v1.500M16 4.500a3.700 3.700 0 0 1 0 7M18 14.500a5 5 0 0 1 3.500 4.500v1.500" /></>,
  speler: <><circle cx="12" cy="8" r="4" /><path d="M4.500 20.500V19a5 5 0 0 1 5-5h5a5 5 0 0 1 5 5v1.500" /></>,
  qr: <path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2.500v2.500M20 14v2.500M14 20h2.500M20 19.500v.5" />,
  tv: <path d="M3 5h18v11.500H3zM8 20.500h8M12 16.500v4" />,
  telefoon: <path d="M7 2.500h10v19H7zM11 18h2" />,
  speel: <path d="M7 4l13 8-13 8z" fill="currentColor" />,
  plus: <path d="M12 4.500v15M4.500 12h15" />,
  schud: <path d="M3 7h4l9 10h5M3 17h4l2.300-2.600M13.700 9.600 16 7h5M18 4l3 3-3 3M18 14l3 3-3 3" />,
  weg: <path d="M4.500 7h15M9.500 3.500h5M7 7l1 13.500h8L17 7M10.500 11v5.500M13.500 11v5.500" />,
  kopie: <path d="M9 9h11.500v11.500H9zM5.500 15H3.500V3.500H15v2" />,
  regel: <><path d="M3.500 7h8M18.500 7h2M3.500 17h2M12.500 17h8" /><circle cx="15" cy="7" r="2.700" /><circle cx="9" cy="17" r="2.700" /></>,
  camera: <><path d="M3 8h4.500l2-3.500h5l2 3.500H21v12H3z" /><circle cx="12" cy="13.500" r="3.500" /></>,
  link: <path d="M10 14a4.200 4.200 0 0 0 6.300.4l3-3a4.200 4.200 0 0 0-6-6L12 6.700M14 10a4.200 4.200 0 0 0-6.300-.4l-3 3a4.200 4.200 0 0 0 6 6l1.300-1.300" />,
  download: <path d="M12 3.500v12M6.500 10.500 12 16l5.500-5.500M4 20.500h16" />,
  ok: <path d="M4 12.500l5.500 5.500L20.500 6" />,
  kruis: <path d="M5.500 5.500l13 13M18.500 5.500l-13 13" />,
  doel: <><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4.300" /><path d="M12 12h.01" strokeWidth="3" strokeLinecap="round" /></>,
  sleutel: <><circle cx="8" cy="16" r="4.500" /><path d="M11.300 12.700 20.500 3.500M16 8l3.500 3.500" /></>,
  uit: <path d="M10 3.500H4v17h6M9.500 12H21M16.500 7.500 21 12l-4.500 4.500" />,
  mail: <path d="M3 5.500h18v13.500H3zM3 6.500l9 7 9-7" />,
  bel: <path d="M5 3.500h4l2 5-2.500 2a12 12 0 0 0 5 5l2-2.500 5 2v4a2 2 0 0 1-2 2A17 17 0 0 1 3 5.500a2 2 0 0 1 2-2Z" />,
  zoek: <><circle cx="10.500" cy="10.500" r="6.500" /><path d="M15.500 15.500 21 21" /></>,
  oog: <><path d="M2 12s3.800-6.500 10-6.500S22 12 22 12s-3.800 6.500-10 6.500S2 12 2 12Z" /><circle cx="12" cy="12" r="2.800" /></>,
  slot: <path d="M5.500 11h13v9.500h-13zM8.500 11V7.500a3.500 3.500 0 0 1 7 0V11" />,
  wereld: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.700 2.700 3.700 5.700 3.700 9s-1 6.300-3.700 9c-2.700-2.700-3.700-5.700-3.700-9S9.300 5.700 12 3Z" /></>,
  pijl: <path d="M3.500 12h16M13 5.500l6.500 6.500-6.500 6.500" />,
  opnieuw: <path d="M20 4v5.500h-5.500M20 9.500A8.500 8.500 0 1 0 20.500 13" />,
  potlood: <path d="M4 20l1-4.500L16.500 4 20 7.500 8.500 19z" />,
  finish: <path d="M5 21.500V4h14l-3.500 4.700L19 13.500H5" />,
  deel: <><path d="M12 15.500v-12M7.500 8 12 3.500 16.500 8" /><path d="M7 11.500H4.500v9h15v-9H17" /></>,
  agenda: <path d="M4 6h16v14.500H4zM4 11h16M8.500 3v4M15.500 3v4M12 13.500v4.500M9.700 15.800h4.600" />,
  munt: <><circle cx="12" cy="12" r="9" /><path d="M15.500 8.500a4.500 4.500 0 1 0 0 7M7 11h6M7 13.500h6" /></>,
  schema: <path d="M3 4.500h5.500v6H3M3 13.500h5.500v6H3M8.500 7.500h4v9h-4M12.500 12H21" />,
  golf: <><path d="M9 21V3l9 4.500L9 12" /><path d="M5 21h9" /></>,
  lamp: <path d="M9 17.500h6M10 21h4M8.500 14.500a6 6 0 1 1 7 0v3h-7z" />,
  boek: <path d="M12 6.500C10 5 7 4.500 3.500 4.500v14c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2v-14C17 4.500 14 5 12 6.500zM12 6.500v14" />,
  huis: <path d="M3.500 11 12 3.500l8.500 7.500M6 9v11.500h12V9M10 20.500v-6h4v6" />,
  samen: <path d="M4 4l8 8M20 4l-8 8M12 12v9M8.500 17.500 12 21l3.500-3.500" />,
  grafiek: <path d="M4 20.500V12h4v8.500M10 20.500V4h4v16.500M16 20.500V8.500h4v12M2.500 20.500h19" />,
  print: <path d="M7 8V3.500h10V8M7 17H3.500V8h17v9H17M7 13.500h10v7H7z" />,
  bericht: <path d="M6 10a6 6 0 0 1 12 0c0 6 2.500 7.500 2.500 7.500h-17S6 16 6 10zM10 20.500a2.200 2.200 0 0 0 4 0" />,
  steek: <path d="M14.500 6.500a4.800 4.800 0 0 1 6-3l-3 3 .8 2.700 2.700.8 0 0a4.800 4.800 0 0 1-6.500 3.500L7 21a2.600 2.600 0 0 1-4-4l7.500-7.500a4.800 4.800 0 0 1 4-3z" />,
  minder: <path d="M4.500 12h15" />,
  instagram: <><path d="M4 4h16v16H4z" /><circle cx="12" cy="12" r="3.700" /><path d="M16.700 7.300h.01" strokeWidth="3" strokeLinecap="round" /></>,
  facebook: <path d="M16.500 3.500H15a4 4 0 0 0-4 4v14M7 12h8.500" />,
} as const;

export type IconName = keyof typeof P;

export function Icon({ name, className = "size-[1.25em]" }: { name: IconName; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`inline-block shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="miter" strokeLinecap="square" aria-hidden>
      {P[name]}
    </svg>
  );
}

/** Icoon met een kort feitje ernaast, bijvoorbeeld een tijd of een aantal. */
export function Fact({ icon, children, label }: { icon: IconName; children: React.ReactNode; label?: string }) {
  return (
    <span className="inline-flex items-center gap-2">
      <Icon name={icon} />
      {label && <span className="sr-only">{label}: </span>}
      <span>{children}</span>
    </span>
  );
}
