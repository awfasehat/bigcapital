// Berkaos: brand logo (two-colour SVG, so it is an <img>, not an Icon path).
import React from 'react';

interface BerkaosLogoProps {
  height?: number;
  className?: string;
}

export function BerkaosLogo({ height = 37, className }: BerkaosLogoProps) {
  return (
    <img
      src="/berkaos/logo-berkaos.svg"
      alt="berkaos.com"
      height={height}
      style={{ height, width: 'auto', display: 'block' }}
      className={className}
    />
  );
}
