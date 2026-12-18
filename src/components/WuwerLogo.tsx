import React from 'react';

interface WuwerLogoProps {
  accentColor?: string;
  badgeSubtitle?: string;
  customLogoDataUrl?: string | null;
  compact?: boolean;
}

export const WuwerLogo: React.FC<WuwerLogoProps> = ({
  accentColor = '#D92B2B',
  badgeSubtitle = 'SERVICE',
  customLogoDataUrl = null,
  compact = false,
}) => {
  if (customLogoDataUrl) {
    return (
      <div className="flex flex-col items-center">
        <img
          src={customLogoDataUrl}
          alt="WUWER.pl Logo"
          className={compact ? 'h-8 w-auto object-contain' : 'w-[86px] max-h-[108px] object-contain'}
        />
      </div>
    );
  }

  if (compact) {
    return (
      <svg
        width="32"
        height="32"
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="WUWER.pl"
      >
        <rect width="64" height="64" rx="8" fill={accentColor} />
        <path
          d="M12 18L20 46L27 25L32 41L37 25L44 46L52 18"
          stroke="#FFFFFF"
          strokeWidth="5.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }

  return (
    <svg
      width="88"
      height="112"
      viewBox="0 0 110 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="WUWER.pl Service Logo"
      className="block mx-auto"
    >
      {/* Top bold WUWER.pl wordmark block matching industrial badge style */}
      <text
        x="55"
        y="25"
        textAnchor="middle"
        fill={accentColor}
        fontFamily="Plus Jakarta Sans, Arial, sans-serif"
        fontWeight="900"
        fontSize="24"
        letterSpacing="-0.8"
      >
        WUWER
      </text>
      <text
        x="55"
        y="38"
        textAnchor="middle"
        fill={accentColor}
        fontFamily="Plus Jakarta Sans, Arial, sans-serif"
        fontWeight="800"
        fontSize="10.5"
        letterSpacing="1.8"
      >
        WUWER.PL
      </text>

      {/* Red industrial service block */}
      <rect x="7" y="45" width="96" height="86" fill={accentColor} />
      <rect x="7" y="61" width="96" height="1.5" fill="#FFFFFF" opacity="0.85" />
      <text
        x="55"
        y="57"
        textAnchor="middle"
        fill="#FFFFFF"
        fontFamily="Plus Jakarta Sans, Arial, sans-serif"
        fontWeight="800"
        fontSize="11.5"
        letterSpacing="1.5"
      >
        {badgeSubtitle.toUpperCase()}
      </text>

      {/* Geometric W precision drive mark inside red square */}
      <path
        d="M23 76L34 114L46 84L55 107L64 84L76 114L87 76"
        stroke="#FFFFFF"
        strokeWidth="6.5"
        strokeLinecap="square"
        strokeLinejoin="miter"
      />
      <circle cx="55" cy="74" r="3" fill="#FFFFFF" />
    </svg>
  );
};

/**
 * Renders the WUWER.pl SVG logo to a crisp PNG ArrayBuffer/Uint8Array
 * so it can be embedded directly inside exported Word (.docx) files.
 */
export async function renderLogoToPngBytes(
  accentColor: string,
  badgeSubtitle: string,
  customLogoDataUrl: string | null
): Promise<Uint8Array | null> {
  try {
    if (customLogoDataUrl) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      await new Promise<void>((resolve, reject) => {
        img.onload = () => resolve();
        img.onerror = () => reject(new Error('Logo image load failed'));
        img.src = customLogoDataUrl;
      });
      const canvas = document.createElement('canvas');
      canvas.width = 240;
      canvas.height = Math.round((img.height / Math.max(img.width, 1)) * 240) || 240;
      const ctx = canvas.getContext('2d');
      if (!ctx) return null;
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
      if (!blob) return null;
      return new Uint8Array(await blob.arrayBuffer());
    }

    const svgMarkup = `
      <svg width="220" height="280" viewBox="0 0 110 140" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="110" height="140" fill="#FFFFFF"/>
        <text x="55" y="25" text-anchor="middle" fill="${accentColor}" font-family="Arial, Helvetica, sans-serif" font-weight="900" font-size="22" letter-spacing="-0.5">WUWER</text>
        <text x="55" y="38" text-anchor="middle" fill="${accentColor}" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="10" letter-spacing="1.6">WUWER.PL</text>
        <rect x="7" y="45" width="96" height="86" fill="${accentColor}"/>
        <rect x="7" y="61" width="96" height="1.5" fill="#FFFFFF" opacity="0.85"/>
        <text x="55" y="57" text-anchor="middle" fill="#FFFFFF" font-family="Arial, Helvetica, sans-serif" font-weight="800" font-size="11" letter-spacing="1.4">${badgeSubtitle.toUpperCase()}</text>
        <path d="M23 76L34 114L46 84L55 107L64 84L76 114L87 76" stroke="#FFFFFF" stroke-width="6.5" stroke-linecap="square" stroke-linejoin="miter"/>
        <circle cx="55" cy="74" r="3" fill="#FFFFFF"/>
      </svg>
    `;
    const svgBlob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new Error('SVG load failed'));
      img.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = 220;
    canvas.height = 280;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      URL.revokeObjectURL(url);
      return null;
    }
    ctx.drawImage(img, 0, 0, 220, 280);
    URL.revokeObjectURL(url);
    const pngBlob = await new Promise<Blob | null>((res) => canvas.toBlob(res, 'image/png'));
    if (!pngBlob) return null;
    return new Uint8Array(await pngBlob.arrayBuffer());
  } catch {
    return null;
  }
}
