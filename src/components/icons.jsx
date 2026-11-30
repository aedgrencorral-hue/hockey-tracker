const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export function IconStick({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <path d="M6 3 L14 16" />
      <path d="M14 16 L19 18.5" />
      <circle cx="19" cy="12.5" r="1.8" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconTarget({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconGoalNet({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <rect x="4" y="5" width="16" height="13" rx="1" />
      <path d="M4 5 L20 18 M20 5 L4 18 M4 10 L20 10 M4 14 L20 14" strokeWidth="1" />
      <circle cx="6.5" cy="5.5" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconPassArrow({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <path d="M4 16 Q12 4 20 10" />
      <path d="M14.5 6.5 L20 10 L17.5 15.5" />
    </svg>
  );
}

export function IconPassCheck({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <path d="M4 15 Q11 5 17 9" />
      <path d="M13 11 L16.5 14.5 L21 7" />
    </svg>
  );
}

export function IconImpact({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <path d="M12 2 L12 7 M12 17 L12 22 M2 12 L7 12 M17 12 L22 12 M5 5 L8.3 8.3 M15.7 15.7 L19 19 M19 5 L15.7 8.3 M8.3 15.7 L5 19" />
      <circle cx="12" cy="12" r="2.4" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconSkate({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <path d="M5 12 V7.5 Q5 5 7.5 5 L13 5 Q16.5 5 16.5 9 V12 Z" />
      <path d="M10 12 V15.5" />
      <path d="M2.5 17.5 Q9 20 14 18.5 Q17.5 17.5 19.5 13.5" />
    </svg>
  );
}

export function IconCard({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <rect x="7" y="3" width="10" height="18" rx="1.5" />
    </svg>
  );
}

export function IconNote({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <path d="M6 4 H15 L18 7 V20 H6 Z" />
      <path d="M15 4 V7 H18" />
      <path d="M9 11 H14 M9 14 H14 M9 17 H12" />
    </svg>
  );
}

export function IconBell({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <path d="M12 3 a5 5 0 0 0 -5 5 v3 c0 2.2 -0.9 3.4 -2 4.3 h14 c-1.1 -0.9 -2 -2.1 -2 -4.3 v-3 a5 5 0 0 0 -5 -5 Z" />
      <path d="M10 19 a2 2 0 0 0 4 0" />
    </svg>
  );
}

export function IconZigzag({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <path d="M4 18 L9 6 L14 18 L19 6" />
    </svg>
  );
}

export function IconPuckPlus({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="7.5" />
      <path d="M12 9 V15 M9 12 H15" />
    </svg>
  );
}

export function IconPuckMinus({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="7.5" />
      <path d="M9 12 H15" />
    </svg>
  );
}

export function IconFaceoff({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
      <path d="M2.5 12 H8 M16 12 H21.5" />
    </svg>
  );
}

export function IconZoneEnter({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <path d="M17 4.5 V19.5" />
      <path d="M2.5 12 H14.5" />
      <path d="M10.5 7.5 L14.5 12 L10.5 16.5" />
    </svg>
  );
}

export function IconZoneExit({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <path d="M7 4.5 V19.5" />
      <path d="M21.5 12 H9.5" />
      <path d="M13.5 7.5 L9.5 12 L13.5 16.5" />
    </svg>
  );
}

export function IconWhistle({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <path d="M4 10 h7 a4 4 0 1 1 0 8 h-7 a2 2 0 0 1 -2 -2 v-4 a2 2 0 0 1 2 -2 Z" />
      <circle cx="14.5" cy="14" r="1.6" fill="currentColor" stroke="none" />
      <path d="M18 11 q2 1.5 2 3 t-2 3" strokeWidth="1.4" />
    </svg>
  );
}

export function IconPlay({ className = 'w-5 h-5' }) {
  return (
    <svg {...base} className={className}>
      <path d="M6 4 L19 12 L6 20 Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

