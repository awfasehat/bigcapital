// Berkaos: outline icons in the Super App style (24px grid, stroke 1.75).
// Most are copied from the Super App's MENU_ICON_SVG; the rest are drawn in
// the same style. Static, self-written SVG only (no user input).
import React from 'react';

const P = (d: string) => <path d={d} />;

const ICONS: Record<string, React.ReactNode> = {
  home: (
    <>
      {P('M3 11.5L12 4l9 7.5')}
      {P('M5.5 10v9a1 1 0 0 0 1 1H9v-6h6v6h2.5a1 1 0 0 0 1-1v-9')}
    </>
  ),
  ai: (
    <>
      <circle cx="11" cy="11" r="7.5" />
      {P('M21 21l-4.3-4.3')}
      {P('M11 7.2l1 2.8 2.8 1-2.8 1-1 2.8-1-2.8-2.8-1 2.8-1z')}
    </>
  ),
  items: (
    <>
      {P('M21 8l-9-5-9 5 9 5 9-5z')}
      {P('M3 8v8l9 5 9-5V8')}
      {P('M12 13v8')}
    </>
  ),
  sales: (
    <>
      {P('M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z')}
      {P('M14 2v6h6')}
      {P('M8 12.5h8M8 16h5')}
    </>
  ),
  purchases: (
    <>
      <circle cx="9" cy="20" r="1.5" />
      <circle cx="18" cy="20" r="1.5" />
      {P('M2 3h3l2.7 12.2a1 1 0 0 0 1 .8h9.7a1 1 0 0 0 1-.8L21 7H6')}
    </>
  ),
  contacts: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      {P('M2.5 20a6.5 6.5 0 0 1 13 0')}
      {P('M16 4.5a3.5 3.5 0 0 1 0 7')}
      {P('M18.5 14.5a6.5 6.5 0 0 1 3 5.5')}
    </>
  ),
  accounting: (
    <>
      {P('M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z')}
      {P('M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5')}
      {P('M9 7.5h7M9 11h5')}
    </>
  ),
  banking: (
    <>
      {P('M3 21h18')}
      {P('M5 21v-10M9.7 21v-10M14.3 21v-10M19 21v-10')}
      {P('M12 3l9 5H3z')}
    </>
  ),
  expenses: (
    <>
      {P('M19 7V4.5A1.5 1.5 0 0 0 17.5 3H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H5a2 2 0 0 1-2-2V5')}
      <circle cx="16.5" cy="14" r="1.2" />
    </>
  ),
  reports: (
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      {P('M16 2v4M8 2v4M3 10h18')}
      {P('M8 18v-3M12 18v-5M16 18v-2')}
    </>
  ),
  settings: (
    <>
      {P('M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1')}
      <circle cx="15" cy="6" r="2" />
      <circle cx="9" cy="12" r="2" />
      <circle cx="17" cy="18" r="2" />
    </>
  ),
  collapse: P('M11 17l-5-5 5-5M18 17l-5-5 5-5'),
  logout: (
    <>
      {P('M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4')}
      {P('M16 17l5-5-5-5M21 12H9')}
    </>
  ),
  chevron: <polyline points="6 9 12 15 18 9" />,
};

interface BerkaosIconProps {
  name: string;
  size?: number;
  strokeWidth?: number;
  style?: React.CSSProperties;
  className?: string;
}

export function BerkaosIcon({
  name,
  size = 19,
  strokeWidth = 1.75,
  style,
  className,
}: BerkaosIconProps) {
  const icon = ICONS[name];
  if (!icon) return null;
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: 'block', flexShrink: 0, ...style }}
      className={className}
      aria-hidden="true"
    >
      {icon}
    </svg>
  );
}
