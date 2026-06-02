/**
 * Tiny on-brand illustrations that pop up above a tab on hover.
 *
 * One per panel section. They echo the shader vocabulary — a framed plate for
 * the background, a palette for color, an orbit for motion, a radial burst for
 * shape — so the hover pop-up previews what each tab controls.
 *
 * Pass the matching array to <SlidingSegmentList art={...} /> in the same order
 * as the triggers; the hovered index selects which one to show.
 */

const SVG = {
  // Background — framed gradient plate with a low sun
  background: (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden>
      <defs>
        <linearGradient id="art-bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffb35c" />
          <stop offset="1" stopColor="#ff5c7a" />
        </linearGradient>
      </defs>
      <rect x="6" y="9" width="28" height="22" rx="4" fill="url(#art-bg)" />
      <circle cx="20" cy="24" r="5" fill="#fff" fillOpacity="0.85" />
      <rect x="6" y="9" width="28" height="22" rx="4" stroke="#111" strokeOpacity="0.12" />
    </svg>
  ),

  // Color — three overlapping palette dots
  color: (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden>
      <circle cx="16" cy="16" r="9" fill="#5b8cff" />
      <circle cx="24" cy="16" r="9" fill="#ff5c7a" fillOpacity="0.9" />
      <circle cx="20" cy="24" r="9" fill="#ffc14d" fillOpacity="0.9" />
    </svg>
  ),

  // Motion — orbiting arc with a comet head
  motion: (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden>
      <circle cx="20" cy="20" r="12" stroke="#111" strokeOpacity="0.18" strokeWidth="2" />
      <path
        d="M20 8a12 12 0 0 1 11.5 8.6"
        stroke="#5b8cff"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="20" cy="8" r="3" fill="#5b8cff" />
    </svg>
  ),

  // Plasma — soft blobby gradient
  plasma: (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden>
      <defs>
        <radialGradient id="art-plasma" cx="0.4" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#5ce1ff" />
          <stop offset="0.55" stopColor="#ff5c7a" />
          <stop offset="1" stopColor="#2a0a55" />
        </radialGradient>
      </defs>
      <circle cx="20" cy="20" r="13" fill="url(#art-plasma)" />
    </svg>
  ),

  // Frame — a rounded artboard with a circular crop
  frame: (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden>
      <rect x="7" y="7" width="26" height="26" rx="6" fill="#111" fillOpacity="0.08" stroke="#111" strokeOpacity="0.18" />
      <circle cx="20" cy="20" r="9" fill="#5b8cff" fillOpacity="0.9" />
    </svg>
  ),

  // Shape — radial burst of beams (the warp itself)
  shape: (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden stroke="#111" strokeOpacity="0.7">
      <g strokeWidth="2.4" strokeLinecap="round">
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2;
          return (
            <line
              key={i}
              x1={20 + Math.cos(a) * 6}
              y1={20 + Math.sin(a) * 6}
              x2={20 + Math.cos(a) * 15}
              y2={20 + Math.sin(a) * 15}
            />
          );
        })}
      </g>
      <circle cx="20" cy="20" r="3.5" fill="#5b8cff" stroke="none" />
    </svg>
  ),
};

/** Ordered to match the SECTIONS array in DesignSidebar. */
export const SECTION_ART = [SVG.background, SVG.color, SVG.motion, SVG.shape, SVG.frame];

export { SVG as SECTION_ART_MAP };
