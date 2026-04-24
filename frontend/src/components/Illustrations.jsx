export const AvatarIllus = ({ pose = "front", garment = null, accent = true, label, showScan = false }) => {
  const poses = {
    front: (
      <g>
        <ellipse cx="150" cy="74" rx="26" ry="30"/>
        <path d="M120 104 Q150 118 180 104 L195 176 Q190 210 180 240 L180 330 Q165 338 150 338 Q135 338 120 330 L120 240 Q110 210 105 176 Z"/>
        <path d="M112 112 Q90 150 90 220 L102 230 Q110 180 118 150 Z"/>
        <path d="M188 112 Q210 150 210 220 L198 230 Q190 180 182 150 Z"/>
        <path d="M126 336 Q128 400 124 460 L140 460 Q148 400 148 336 Z"/>
        <path d="M174 336 Q172 400 176 460 L160 460 Q152 400 152 336 Z"/>
      </g>
    ),
    side: (
      <g>
        <ellipse cx="150" cy="76" rx="22" ry="30"/>
        <path d="M130 108 Q158 116 172 108 L186 176 Q180 210 172 240 L172 330 Q158 338 146 338 L138 330 L138 240 Q132 210 128 176 Z"/>
        <path d="M138 112 Q118 160 122 230 L135 232 Q136 180 140 150 Z"/>
        <path d="M146 336 Q150 400 146 460 L158 460 Q162 400 162 336 Z"/>
      </g>
    ),
    walk: (
      <g>
        <ellipse cx="150" cy="72" rx="24" ry="28"/>
        <path d="M122 100 Q150 116 178 100 L192 174 Q186 208 178 238 L176 326 Q162 334 150 334 Q138 334 122 326 L122 238 Q114 208 108 174 Z"/>
        <path d="M114 108 Q94 160 100 220 L114 228 Q120 180 126 148 Z"/>
        <path d="M186 108 Q206 160 200 220 L186 228 Q180 180 174 148 Z"/>
        <path d="M124 332 Q140 390 120 454 L138 456 Q156 398 150 332 Z"/>
        <path d="M176 332 Q184 390 200 454 L180 456 Q160 398 160 332 Z"/>
      </g>
    ),
  };

  const garments = {
    shirt: (
      <path d="M108 108 Q150 130 192 108 L200 170 Q180 178 180 170 L180 240 Q150 246 120 240 L120 170 Q120 178 100 170 Z"
        fill="var(--accent)" opacity="0.92"/>
    ),
    dress: (
      <path d="M108 108 Q150 130 192 108 L220 330 Q150 350 80 330 Z"
        fill="var(--accent)" opacity="0.92"/>
    ),
    pants: (
      <path d="M122 238 L124 420 L146 420 L150 270 L154 420 L176 420 L178 238 Q150 248 122 238 Z"
        fill="var(--fg)" opacity="0.9"/>
    ),
    shoes: (
      <g fill="var(--accent-2)" opacity="0.95">
        <ellipse cx="135" cy="462" rx="18" ry="6"/>
        <ellipse cx="170" cy="462" rx="18" ry="6"/>
      </g>
    ),
    top_and_pants: (
      <g>
        <path d="M108 108 Q150 130 192 108 L200 170 Q180 178 180 170 L180 240 Q150 246 120 240 L120 170 Q120 178 100 170 Z"
          fill="var(--accent)" opacity="0.92"/>
        <path d="M122 238 L124 420 L146 420 L150 270 L154 420 L176 420 L178 238 Q150 248 122 238 Z"
          fill="var(--fg)" opacity="0.85"/>
      </g>
    ),
  };

  return (
    <div className="avatar-illus" style={{ position: "relative", width: "100%", height: "100%" }}>
      <svg viewBox="0 0 300 500" preserveAspectRatio="xMidYMid meet" style={{ width: "100%", height: "100%" }}>
        <defs>
          <linearGradient id="bg" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="currentColor" stopOpacity="0.0"/>
            <stop offset="1" stopColor="currentColor" stopOpacity="0.18"/>
          </linearGradient>
          <radialGradient id="spot" cx="0.5" cy="0.3" r="0.6">
            <stop offset="0" stopColor="var(--accent)" stopOpacity="0.35"/>
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0"/>
          </radialGradient>
        </defs>
        {accent && <rect width="300" height="500" fill="url(#spot)"/>}
        <ellipse cx="150" cy="474" rx="80" ry="6" fill="var(--fg)" opacity="0.25"/>
        <g fill="var(--fg-2)" opacity="0.8">{poses[pose]}</g>
        {garment && garments[garment]}
        <g fill="var(--bg-2)" opacity="0.6">
          <circle cx="142" cy="72" r="1.5"/><circle cx="158" cy="72" r="1.5"/>
        </g>
      </svg>
      {showScan && <div className="scanline"/>}
      {label && (
        <div style={{
          position: "absolute", left: 10, bottom: 10,
          fontFamily: "var(--mono)", fontSize: 10, letterSpacing: 0.8, textTransform: "uppercase",
          color: "var(--fg-3)", background: "color-mix(in oklab, var(--surface) 60%, transparent)",
          padding: "4px 8px", borderRadius: 999, border: "1px solid var(--line)"
        }}>{label}</div>
      )}
    </div>
  );
};

export const GarmentTile = ({ kind = "shirt", label, tone = "a" }) => {
  const shapes = {
    shirt: <path d="M70 30 L120 20 L150 40 L180 20 L230 30 L250 90 L215 100 L215 230 L85 230 L85 100 L50 90 Z"/>,
    pants: <path d="M90 30 L210 30 L220 240 L170 240 L160 130 L140 130 L130 240 L80 240 Z"/>,
    shoes: <path d="M40 170 L70 120 L160 130 L230 160 L260 190 L260 220 L40 220 Z"/>,
    dress: <path d="M110 30 L140 50 L160 50 L190 30 L230 230 L70 230 Z"/>,
  };
  const tones = {
    a: { fill: "var(--fg)",    bg: "color-mix(in oklab, var(--accent) 10%, var(--surface-2))" },
    b: { fill: "var(--accent)", bg: "var(--surface-2)" },
    c: { fill: "var(--accent-2)", bg: "color-mix(in oklab, var(--accent-2) 8%, var(--surface-2))" },
    d: { fill: "var(--fg-2)",  bg: "var(--surface)" },
  }[tone];

  return (
    <div style={{ position: "relative", width: "100%", height: "100%", background: tones.bg, overflow: "hidden" }}>
      <svg viewBox="0 0 300 260" preserveAspectRatio="xMidYMid meet" style={{ width: "100%", height: "100%" }}>
        <g fill={tones.fill} opacity="0.9">{shapes[kind]}</g>
      </svg>
      {label && (
        <div style={{
          position: "absolute", top: 10, left: 10,
          fontFamily: "var(--mono)", fontSize: 10, letterSpacing: 0.8, textTransform: "uppercase",
          color: "var(--fg-3)"
        }}>{label}</div>
      )}
    </div>
  );
};
