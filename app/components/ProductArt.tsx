import {useId} from 'react';
import type {ArtVariant} from '~/lib/catalog';

/**
 * Placeholder product renders drawn in SVG, in brand colors.
 * Replace with real studio photos (uploaded in Shopify) before launch.
 */
export function ProductArt({
  variant,
  frame = '#151A16',
  className,
  title,
}: {
  variant: ArtVariant;
  frame?: string;
  className?: string;
  title?: string;
}) {
  const id = useId().replace(/:/g, '');
  const wood = `url(#wood-${id})`;
  const woodDark = `url(#woodd-${id})`;

  return (
    <svg
      viewBox="0 0 400 300"
      className={className}
      role="img"
      aria-label={title ?? 'Randare produs EMC'}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id={`wood-${id}`} x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0" stopColor="#D9B98A" />
          <stop offset="0.45" stopColor="#C9A273" />
          <stop offset="0.7" stopColor="#DDBF92" />
          <stop offset="1" stopColor="#BF9566" />
        </linearGradient>
        <linearGradient id={`woodd-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#B88E5E" />
          <stop offset="0.5" stopColor="#CFA877" />
          <stop offset="1" stopColor="#A97F52" />
        </linearGradient>
        <radialGradient id={`shadow-${id}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#000" stopOpacity="0.28" />
          <stop offset="1" stopColor="#000" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`glow-${id}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#A8CDA2" stopOpacity="0.9" />
          <stop offset="1" stopColor="#A8CDA2" stopOpacity="0" />
        </radialGradient>
        <pattern
          id={`grain-${id}`}
          width="40"
          height="6"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M0 3 Q10 1 20 3 T40 3"
            stroke="#8A6239"
            strokeOpacity="0.18"
            fill="none"
          />
        </pattern>
      </defs>
      <ellipse
        cx="200"
        cy="256"
        rx="170"
        ry="14"
        fill={`url(#shadow-${id})`}
      />
      {renderVariant(variant, {frame, wood, woodDark, id})}
    </svg>
  );
}

type Paint = {frame: string; wood: string; woodDark: string; id: string};

function Grain({x, y, w, h, id}: {x: number; y: number; w: number; h: number; id: string}) {
  return <rect x={x} y={y} width={w} height={h} fill={`url(#grain-${id})`} />;
}

function renderVariant(variant: ArtVariant, p: Paint) {
  const {frame, wood, woodDark, id} = p;
  switch (variant) {
    case 'zdesk':
      return (
        <g>
          {/* wood panel */}
          <polygon points="58,92 296,92 156,240 58,240" fill={woodDark} />
          <polygon points="58,92 296,92 156,240 58,240" fill={`url(#grain-${id})`} />
          {/* top */}
          <rect x="40" y="78" width="320" height="16" fill={wood} />
          <Grain x={40} y={78} w={320} h={16} id={id} />
          <rect x="40" y="76" width="320" height="4" fill={frame} />
          {/* Z frame */}
          <polygon points="296,92 318,92 172,250 150,250" fill={frame} />
          <rect x="40" y="92" width="18" height="158" fill={frame} />
          <rect x="40" y="240" width="140" height="10" fill={frame} />
          <rect x="342" y="92" width="18" height="158" fill={frame} />
          <rect x="300" y="240" width="60" height="10" fill={frame} />
        </g>
      );
    case 'prism':
      return (
        <g>
          <rect x="40" y="88" width="320" height="14" fill={wood} />
          <Grain x={40} y={88} w={320} h={14} id={id} />
          <path
            d="M62 102 L132 102 L62 250 Z M74 120 L74 214 L114 120 Z"
            fill={frame}
            fillRule="evenodd"
          />
          <path
            d="M338 102 L268 102 L338 250 Z M326 120 L326 214 L286 120 Z"
            fill={frame}
            fillRule="evenodd"
          />
          <rect x="62" y="244" width="276" height="6" fill={frame} opacity="0.0" />
        </g>
      );
    case 'delta':
      return (
        <g>
          <polygon points="70,100 290,100 190,238" fill={woodDark} />
          <rect x="40" y="80" width="300" height="20" fill={wood} />
          <Grain x={40} y={80} w={300} h={20} id={id} />
          <polygon points="58,100 76,100 190,250 172,250" fill={frame} />
          <polygon points="290,100 308,100 208,250 190,250" fill={frame} opacity="0.9" />
          <rect x="40" y="100" width="16" height="150" fill={frame} />
          <rect x="40" y="240" width="300" height="10" fill={frame} />
          {/* side shelf */}
          <rect x="324" y="100" width="16" height="150" fill={frame} />
          <rect x="340" y="150" width="40" height="8" fill={frame} />
          <rect x="340" y="200" width="40" height="8" fill={frame} />
          <rect x="372" y="150" width="8" height="100" fill={frame} />
        </g>
      );
    case 'lshape':
      return (
        <g>
          <polygon points="60,70 200,70 260,250 130,250" fill={woodDark} />
          <rect x="40" y="58" width="190" height="12" fill={wood} />
          <rect x="40" y="56" width="190" height="3" fill={frame} />
          <rect x="180" y="118" width="190" height="12" fill={wood} />
          <Grain x={180} y={118} w={190} h={12} id={id} />
          <rect x="180" y="116" width="190" height="3" fill={frame} />
          <polygon points="210,70 232,70 290,250 268,250" fill={frame} />
          <rect x="40" y="70" width="16" height="180" fill={frame} />
          <rect x="40" y="242" width="230" height="8" fill={frame} />
          <rect x="354" y="130" width="16" height="120" fill={frame} />
          <rect x="300" y="242" width="70" height="8" fill={frame} />
        </g>
      );
    case 'axis':
      return (
        <g>
          <rect x="70" y="96" width="260" height="14" fill={wood} />
          <Grain x={70} y={96} w={260} h={14} id={id} />
          <polygon points="84,110 100,110 160,250 144,250" fill={frame} />
          <polygon points="160,110 144,110 84,250 100,250" fill={frame} />
          <polygon points="240,110 256,110 316,250 300,250" fill={frame} />
          <polygon points="316,110 300,110 240,250 256,250" fill={frame} />
          <rect x="92" y="178" width="216" height="6" fill={frame} />
        </g>
      );
    case 'bed':
      return (
        <g>
          <ellipse cx="200" cy="232" rx="150" ry="12" fill={`url(#glow-${id})`} />
          <rect x="150" y="196" width="100" height="40" fill={frame} opacity="0.85" />
          <rect x="30" y="176" width="340" height="26" fill={frame} />
          <rect x="44" y="150" width="312" height="28" rx="6" fill="#EEF3EC" />
          <rect x="60" y="136" width="70" height="20" rx="8" fill="#DCE6D9" />
          <rect x="140" y="136" width="70" height="20" rx="8" fill="#DCE6D9" />
          <rect x="24" y="80" width="14" height="122" fill={wood} />
          <rect x="24" y="80" width="14" height="122" fill={`url(#grain-${id})`} />
        </g>
      );
    case 'bed-orbit':
      return (
        <g>
          <ellipse cx="200" cy="232" rx="150" ry="12" fill={`url(#glow-${id})`} />
          <rect x="150" y="196" width="100" height="40" fill={frame} opacity="0.85" />
          <rect x="30" y="176" width="340" height="26" fill={frame} />
          <rect x="44" y="150" width="300" height="28" rx="6" fill="#EEF3EC" />
          <polygon points="352,40 380,40 380,202 352,202" fill={frame} />
          <polygon points="356,48 376,48 376,120" fill={wood} />
          <polygon points="356,130 376,194 356,194" fill={woodDark} />
          <rect x="300" y="132" width="40" height="20" rx="8" fill="#DCE6D9" />
          <rect x="300" y="108" width="40" height="22" rx="8" fill="#DCE6D9" />
        </g>
      );
    case 'dining':
      return (
        <g>
          <rect x="20" y="100" width="360" height="18" fill={wood} />
          <Grain x={20} y={100} w={360} h={18} id={id} />
          <path d="M50 118 L110 118 L120 250 L40 250 Z M62 130 L56 238 L104 238 L98 130 Z" fill={frame} fillRule="evenodd" />
          <path d="M290 118 L350 118 L360 250 L280 250 Z M302 130 L296 238 L344 238 L338 130 Z" fill={frame} fillRule="evenodd" />
        </g>
      );
    case 'coffee':
      return (
        <g>
          <rect x="80" y="168" width="240" height="14" fill={wood} />
          <Grain x={80} y={168} w={240} h={14} id={id} />
          <path d="M92 182 L114 182 L180 250 L92 250 Z M104 204 L104 240 L150 240 Z" fill={frame} fillRule="evenodd" />
          <path d="M308 182 L286 182 L220 250 L308 250 Z M296 204 L296 240 L250 240 Z" fill={frame} fillRule="evenodd" />
          <rect x="104" y="224" width="192" height="7" fill={woodDark} />
        </g>
      );
    case 'river':
      return (
        <g>
          <rect x="20" y="96" width="360" height="22" fill={wood} />
          <Grain x={20} y={96} w={360} h={22} id={id} />
          <path d="M150 96 C170 104 180 110 200 118 L240 118 C220 110 210 104 190 96 Z" fill="#609C5C" opacity="0.9" />
          <path d="M160 96 C176 102 186 108 204 114" stroke="#A8CDA2" strokeWidth="2" fill="none" />
          <rect x="50" y="118" width="14" height="132" fill={frame} />
          <rect x="336" y="118" width="14" height="132" fill={frame} />
          <rect x="50" y="118" width="300" height="10" fill={frame} />
          <rect x="30" y="242" width="54" height="8" fill={frame} />
          <rect x="316" y="242" width="54" height="8" fill={frame} />
        </g>
      );
    case 'custom':
    default:
      return (
        <g fill="none" stroke="#609C5C" strokeWidth="1.5">
          <g opacity="0.25" stroke="#A8CDA2" strokeWidth="0.75">
            {Array.from({length: 13}).map((_, i) => (
              <line key={`v${i}`} x1={20 + i * 30} y1="30" x2={20 + i * 30} y2="260" />
            ))}
            {Array.from({length: 8}).map((_, i) => (
              <line key={`h${i}`} x1="20" y1={30 + i * 32} x2="380" y2={30 + i * 32} />
            ))}
          </g>
          <rect x="60" y="96" width="280" height="12" stroke={frame === '#151A16' ? '#2F4C2D' : frame} strokeWidth="2" />
          <polyline points="76,108 76,240 190,240" strokeWidth="2" />
          <line x1="300" y1="108" x2="170" y2="240" strokeWidth="2" />
          <line x1="324" y1="108" x2="324" y2="240" strokeWidth="2" />
          <line x1="60" y1="80" x2="340" y2="80" strokeDasharray="4 4" />
          <line x1="60" y1="74" x2="60" y2="86" />
          <line x1="340" y1="74" x2="340" y2="86" />
          <text x="200" y="72" fill="#609C5C" stroke="none" fontSize="12" textAnchor="middle" fontFamily="Montserrat Variable, sans-serif">
            L = ? cm
          </text>
          <line x1="352" y1="108" x2="352" y2="240" strokeDasharray="4 4" />
          <text x="362" y="178" fill="#609C5C" stroke="none" fontSize="12" fontFamily="Montserrat Variable, sans-serif">
            H
          </text>
        </g>
      );
  }
}
