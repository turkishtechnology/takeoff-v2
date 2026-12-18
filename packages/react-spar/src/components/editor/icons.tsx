// Takeoff icons ship none of the text-editing glyphs yet (format, list, align, insert, undo/redo).
// These are local stand-ins drawn on the same 24px grid, rendered in `currentColor`. When the icon
// package gains them, swap the imports here: nothing else in the editor depends on these files.
import type { ReactNode } from 'react';

const Svg = ({ children }: { children: ReactNode }) => (
  <svg
    viewBox="0 0 24 24"
    width="24"
    height="24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
);

const Lines = ({ rows }: { rows: [number, number, number][] }) => (
  <>
    {rows.map(([y, x1, x2]) => (
      <path key={y} d={`M${x1} ${y}H${x2}`} />
    ))}
  </>
);

export const ChevronDownIcon = () => (
  <svg
    viewBox="0 0 20 20"
    width="20"
    height="20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d="m6 8 4 4 4-4" />
  </svg>
);
export const TextColorIcon = () => (
  <Svg>
    <path d="m7.5 15 4.5-10 4.5 10M9 11.5h6" />
    <path d="M5 20h14" strokeWidth="3" />
  </Svg>
);
export const BoldIcon = () => (
  <Svg>
    <path d="M7 5h6a3.5 3.5 0 0 1 0 7H7zM7 12h7a3.5 3.5 0 0 1 0 7H7z" />
  </Svg>
);
export const ItalicIcon = () => (
  <Svg>
    <path d="M10 5h7M7 19h7M14 5l-4 14" />
  </Svg>
);
export const UnderlineIcon = () => (
  <Svg>
    <path d="M7 4v7a5 5 0 0 0 10 0V4M5 20h14" />
  </Svg>
);
export const StrikeIcon = () => (
  <Svg>
    <path d="M4 12h16M16.5 7.5C16 6 14.5 5 12 5c-2.6 0-4.5 1.2-4.5 3.2 0 1.6 1.3 2.4 4.5 3.8M8 16.5c.5 1.5 2 2.5 4.2 2.5 2.7 0 4.3-1.2 4.3-3 0-.7-.2-1.2-.6-1.6" />
  </Svg>
);
export const BulletListIcon = () => (
  <Svg>
    <path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01" />
  </Svg>
);
export const NumberedListIcon = () => (
  <Svg>
    <path d="M10 6h10M10 12h10M10 18h10M4 5l1.5-1v4M4 13.5c0-1 1.2-1.5 1.8-1 .6.5 0 1.3-.9 2L4 15.5h2.5M4 18.5h2l-1 1.2c.9 0 1.5.5 1.5 1.1s-.7 1.2-1.7 1" strokeWidth="1.5" />
  </Svg>
);
export const AlignStartIcon = () => (
  <Svg>
    <Lines
      rows={[
        [6, 4, 20],
        [10, 4, 14],
        [14, 4, 20],
        [18, 4, 14],
      ]}
    />
  </Svg>
);
export const AlignCenterIcon = () => (
  <Svg>
    <Lines
      rows={[
        [6, 4, 20],
        [10, 7, 17],
        [14, 4, 20],
        [18, 7, 17],
      ]}
    />
  </Svg>
);
export const AlignEndIcon = () => (
  <Svg>
    <Lines
      rows={[
        [6, 4, 20],
        [10, 10, 20],
        [14, 4, 20],
        [18, 10, 20],
      ]}
    />
  </Svg>
);
export const AlignJustifyIcon = () => (
  <Svg>
    <Lines
      rows={[
        [6, 4, 20],
        [10, 4, 20],
        [14, 4, 20],
        [18, 4, 20],
      ]}
    />
  </Svg>
);
export const EmojiIcon = () => (
  <Svg>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M8.5 14c.8 1.2 1.9 1.8 3.5 1.8s2.7-.6 3.5-1.8M9 9.5h.01M15 9.5h.01" />
  </Svg>
);
export const ImageIcon = () => (
  <Svg>
    <rect x="4" y="5" width="16" height="14" rx="2" />
    <path d="m5 17 4.5-5 3.5 4 2.5-2.5L19 17M9 9h.01" />
  </Svg>
);
export const LinkIcon = () => (
  <Svg>
    <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
  </Svg>
);
export const UndoIcon = () => (
  <Svg>
    <path d="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" />
  </Svg>
);
export const RedoIcon = () => (
  <Svg>
    <path d="m15 14 5-5-5-5M20 9H10a6 6 0 0 0 0 12h3" />
  </Svg>
);
export const TableIcon = () => (
  <Svg>
    <rect x="4" y="5" width="16" height="14" rx="2" />
    <path d="M4 10h16M4 14.5h16M10 5v14" />
  </Svg>
);
export const CodeBlockIcon = () => (
  <Svg>
    <path d="m9 8-4 4 4 4M15 8l4 4-4 4" />
  </Svg>
);
export const SourceIcon = () => (
  <Svg>
    <path d="m8 7-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" />
  </Svg>
);

// Table tools: a 3x3 grid with the touched row/column drawn heavier and a +/- sign.
const Grid = () => (
  <>
    <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="1.5" />
    <path d="M3 9h18M3 15h18M9 3v18M15 3v18" strokeWidth="1" />
  </>
);
const Sign = ({ plus }: { plus: boolean }) => (
  <g transform="translate(14 14)">
    <circle cx="4" cy="4" r="4.5" fill="var(--editor-sign-bg, #fff)" stroke="none" />
    <path d={plus ? 'M1.5 4h5M4 1.5v5' : 'M1.5 4h5'} strokeWidth="1.75" />
  </g>
);
export const RowBeforeIcon = () => (
  <Svg>
    <Grid />
    <path d="M3 9h18" strokeWidth="3" />
    <Sign plus />
  </Svg>
);
export const RowAfterIcon = () => (
  <Svg>
    <Grid />
    <path d="M3 15h18" strokeWidth="3" />
    <Sign plus />
  </Svg>
);
export const RowDeleteIcon = () => (
  <Svg>
    <Grid />
    <path d="M3 12h18" strokeWidth="0" />
    <Sign plus={false} />
  </Svg>
);
export const ColumnBeforeIcon = () => (
  <Svg>
    <Grid />
    <path d="M9 3v18" strokeWidth="3" />
    <Sign plus />
  </Svg>
);
export const ColumnAfterIcon = () => (
  <Svg>
    <Grid />
    <path d="M15 3v18" strokeWidth="3" />
    <Sign plus />
  </Svg>
);
export const ColumnDeleteIcon = () => (
  <Svg>
    <Grid />
    <Sign plus={false} />
  </Svg>
);
export const TableDeleteIcon = () => (
  <Svg>
    <path d="M4 7h16M10 7V4h4v3M6 7l1 13h10l1-13M10 11v6M14 11v6" />
  </Svg>
);

export const HighlightIcon = () => (
  <Svg>
    <path d="m9 11 6 6M4 20l4-1 9-9-3-3-9 9-1 4Zm10-13 2-2 3 3-2 2" />
    <path d="M3 22h18" strokeWidth="3" />
  </Svg>
);
export const IndentIcon = () => (
  <Svg>
    <path d="M4 5h16M12 10h8M12 14h8M4 19h16M4 9l3 3-3 3Z" />
  </Svg>
);
export const OutdentIcon = () => (
  <Svg>
    <path d="M4 5h16M12 10h8M12 14h8M4 19h16M7 9l-3 3 3 3Z" />
  </Svg>
);
export const SubscriptIcon = () => (
  <Svg>
    <path d="m4 5 8 10M12 5 4 15M17 20h4l-4-3a1.7 1.7 0 0 1 3-1.5" strokeWidth="1.75" />
  </Svg>
);
export const SuperscriptIcon = () => (
  <Svg>
    <path d="m4 9 8 10M12 9 4 19M17 8h4l-4-3a1.7 1.7 0 0 1 3-1.5" strokeWidth="1.75" />
  </Svg>
);
export const EmbedIcon = () => (
  <Svg>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="m10 9 5 3-5 3Z" />
  </Svg>
);
export const FullscreenIcon = () => (
  <Svg>
    <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
  </Svg>
);
export const CellColorIcon = () => (
  <Svg>
    <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="1.5" />
    <path d="M3 9h18M9 3v18" strokeWidth="1" />
    <rect x="9.75" y="9.75" width="11" height="11" fill="currentColor" stroke="none" opacity="0.35" />
  </Svg>
);
