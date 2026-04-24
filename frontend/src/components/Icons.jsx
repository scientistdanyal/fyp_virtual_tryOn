const Icon = ({ children, size = 18, sw = 1.6, style }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round" style={style}>
    {children}
  </svg>
);

export const IconHome     = (p) => <Icon {...p}><path d="M3 11.5 12 4l9 7.5"/><path d="M5 10v10h14V10"/></Icon>;
export const IconSparkle  = (p) => <Icon {...p}><path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.5 5.5l2.8 2.8M15.7 15.7l2.8 2.8M5.5 18.5l2.8-2.8M15.7 8.3l2.8-2.8"/></Icon>;
export const IconShirt    = (p) => <Icon {...p}><path d="M4 7 9 4l3 2 3-2 5 3-2 4-3-1v10H6V10L3 11Z"/></Icon>;
export const IconHanger   = (p) => <Icon {...p}><path d="M12 7a2 2 0 1 1 2-2"/><path d="M3 18 12 11l9 7H3Z"/></Icon>;
export const IconUser     = (p) => <Icon {...p}><circle cx="12" cy="8" r="3.5"/><path d="M4 20c1.5-4 5-6 8-6s6.5 2 8 6"/></Icon>;
export const IconHeart    = (p) => <Icon {...p}><path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10Z"/></Icon>;
export const IconCart     = (p) => <Icon {...p}><path d="M3 4h3l2 12h11l2-8H7"/><circle cx="10" cy="20" r="1.4"/><circle cx="18" cy="20" r="1.4"/></Icon>;
export const IconSearch   = (p) => <Icon {...p}><circle cx="11" cy="11" r="6"/><path d="m20 20-4.3-4.3"/></Icon>;
export const IconBell     = (p) => <Icon {...p}><path d="M6 9a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6Z"/><path d="M10 19a2 2 0 0 0 4 0"/></Icon>;
export const IconClose    = (p) => <Icon {...p}><path d="m6 6 12 12M18 6 6 18"/></Icon>;
export const IconCheck    = (p) => <Icon {...p}><path d="m5 12 5 5 9-11"/></Icon>;
export const IconArrowRight = (p) => <Icon {...p}><path d="M4 12h16M14 6l6 6-6 6"/></Icon>;
export const IconArrowLeft  = (p) => <Icon {...p}><path d="M20 12H4M10 6l-6 6 6 6"/></Icon>;
export const IconUpload   = (p) => <Icon {...p}><path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 20h16"/></Icon>;
export const IconCamera   = (p) => <Icon {...p}><path d="M4 8h3l2-2h6l2 2h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></Icon>;
export const IconSettings = (p) => <Icon {...p}><circle cx="12" cy="12" r="3"/><path d="M19 12a7 7 0 0 0-.15-1.5l2-1.5-2-3.5-2.4.9A7 7 0 0 0 14 5.2L13.5 2.7h-3L10 5.2A7 7 0 0 0 7.55 6.4L5.15 5.5l-2 3.5 2 1.5A7 7 0 0 0 5 12a7 7 0 0 0 .15 1.5l-2 1.5 2 3.5 2.4-.9a7 7 0 0 0 2.45 1.2L10 21.3h3l.5-2.5a7 7 0 0 0 2.45-1.2l2.4.9 2-3.5-2-1.5A7 7 0 0 0 19 12Z"/></Icon>;
export const IconMenu     = (p) => <Icon {...p}><path d="M4 7h16M4 12h16M4 17h16"/></Icon>;
export const IconPlus     = (p) => <Icon {...p}><path d="M12 5v14M5 12h14"/></Icon>;
export const IconStar     = (p) => <Icon {...p}><path d="m12 3 2.6 5.4 6 .9-4.3 4.2 1 6L12 16.8 6.7 19.5l1-6L3.4 9.3l6-.9L12 3Z"/></Icon>;
export const IconCompare  = (p) => <Icon {...p}><path d="M8 3v18M16 3v18"/><path d="m4 7 4-4 4 4M20 17l-4 4-4-4"/></Icon>;
export const IconFilter   = (p) => <Icon {...p}><path d="M4 5h16l-6 8v6l-4-2v-4Z"/></Icon>;
export const IconTrash    = (p) => <Icon {...p}><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/></Icon>;
export const IconShield   = (p) => <Icon {...p}><path d="M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6Z"/></Icon>;
export const IconZap      = (p) => <Icon {...p}><path d="M13 3 5 14h6l-2 7 8-11h-6Z"/></Icon>;
export const IconDiamond  = (p) => <Icon {...p}><path d="M3 9 12 3l9 6-9 12Z"/></Icon>;
export const IconEye      = (p) => <Icon {...p}><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></Icon>;
export const IconLock     = (p) => <Icon {...p}><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></Icon>;
export const IconMail     = (p) => <Icon {...p}><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></Icon>;
export const IconGoogle   = ({ size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24">
    <path fill="#EA4335" d="M12 10v4h5.5c-.7 2.3-2.9 4-5.5 4-3.3 0-6-2.7-6-6s2.7-6 6-6c1.5 0 2.9.6 3.9 1.5l2.8-2.8C17 2.6 14.6 1.5 12 1.5 6.2 1.5 1.5 6.2 1.5 12S6.2 22.5 12 22.5c6 0 10-4.2 10-10 0-.8-.1-1.6-.2-2.5H12Z"/>
  </svg>
);
export const IconApple    = (p) => <Icon {...p} sw={1.4}><path d="M16 2c0 2-1.5 3.5-3.5 3.5"/><path d="M6 12c0-4 3-6 6-6 1 0 2 .3 3 1 1-.7 2-1 3-1 3 0 5 2 5 6 0 5-3 10-6 10-1 0-2-.4-3-1-1 .6-2 1-3 1-3 0-5-5-5-10Z"/></Icon>;
export const IconSun      = (p) => <Icon {...p}><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/></Icon>;
export const IconMoon     = (p) => <Icon {...p}><path d="M20 14A8 8 0 0 1 10 4a8 8 0 1 0 10 10Z"/></Icon>;
export const IconPin      = (p) => <Icon {...p}><path d="M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/></Icon>;
export const IconCard     = (p) => <Icon {...p}><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18"/></Icon>;

export const IconPants = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 3h12l1 8-1 10h-5l-1-11-1 11H6L5 11Z"/>
  </svg>
);
export const IconShoe = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 16l3-5 7-1 4 3 6 1v3H2Z"/>
  </svg>
);
export const IconDress = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 3h6l1 5-2 2 4 13H6l4-13-2-2Z"/>
  </svg>
);
