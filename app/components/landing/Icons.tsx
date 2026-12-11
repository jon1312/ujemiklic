type P = { size?: number };
const base = (size = 20) => ({
  width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
  strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const, "aria-hidden": true,
});

export const Check = ({ size = 16 }: P) => (<svg {...base(size)} strokeWidth={2.2}><path d="M4 12.5l5 5L20 6.5" /></svg>);
export const Arrow = ({ size = 18 }: P) => (<svg {...base(size)} strokeWidth={2}><path d="M5 12h14M13 6l6 6-6 6" /></svg>);
export const Phone = ({ size = 20 }: P) => (<svg {...base(size)}><path d="M5 4h3.5l1.6 4.2-2.1 1.4a11 11 0 0 0 6.4 6.4l1.4-2.1L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4z" /></svg>);
export const PhoneMissed = ({ size = 14 }: P) => (<svg {...base(size)} strokeWidth={2}><path d="M5 4h3.5l1.6 4.2-2.1 1.4a11 11 0 0 0 6.4 6.4l1.4-2.1L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4z" /><path d="M15 3l6 6M21 3l-6 6" /></svg>);
export const Sim = ({ size = 22 }: P) => (<svg {...base(size)}><path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" /><rect x="9" y="11" width="6" height="6" rx="1" /></svg>);
export const NoApp = ({ size = 22 }: P) => (<svg {...base(size)}><rect x="6" y="2.5" width="12" height="19" rx="2.5" /><path d="M10.5 18.5h3M3 3l18 18" /></svg>);
export const Shield = ({ size = 22 }: P) => (<svg {...base(size)}><path d="M12 3l7 3v5.5c0 4.4-3 8-7 9.5-4-1.5-7-5.1-7-9.5V6l7-3z" /><path d="M9 12l2 2 4-4" /></svg>);
export const Doc = ({ size = 22 }: P) => (<svg {...base(size)}><path d="M7 3h7l4 4v13a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></svg>);
export const Bot = ({ size = 22 }: P) => (<svg {...base(size)}><rect x="4" y="8" width="16" height="11" rx="3" /><path d="M12 4v4M9 13h.01M15 13h.01M9.5 16h5" /></svg>);
export const Msg = ({ size = 22 }: P) => (<svg {...base(size)}><path d="M4 5h16v11H9l-5 4V5z" /><path d="M8 9.5h8M8 12.5h5" /></svg>);
export const Calendar = ({ size = 18 }: P) => (<svg {...base(size)} strokeWidth={2}><rect x="4" y="5" width="16" height="15" rx="2" /><path d="M8 3v4M16 3v4M4 10h16" /></svg>);

export const Logo = ({ size = 28 }: P) => (
  <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden>
    <rect width="64" height="64" rx="16" fill="#c94b22" />
    <path d="M22 14c2 0 3 1 4 3l3 7c1 2 0 4-1 5l-3 3c2 5 6 9 11 11l3-3c1-1 3-2 5-1l7 3c2 1 3 2 3 4v6c0 3-2 5-5 5C29 57 7 35 7 19c0-3 2-5 5-5z" fill="#fff" />
  </svg>
);
