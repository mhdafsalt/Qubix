import React from "react";

const baseProps = {
  viewBox: "0 0 120 120",
  fill: "none",
  xmlns: "http://www.w3.org/2000/svg",
  "aria-hidden": "true",
};

/**
 * 01 — Website Development
 * Architectural browser frame with construction grid, viewport chrome, and precision code glyph.
 */
function WebsiteDevIcon({ className }) {
  return (
    <svg {...baseProps} className={className}>
      {/* Subtle outer registration ticks */}
      <path d="M8 22V14H16M104 14H112V22M8 98V106H16M104 106H112V98" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
      {/* Background construction hairlines */}
      <path d="M40 34V98M80 34V98" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="2 3" />
      {/* Main browser frame */}
      <rect x="14" y="20" width="92" height="78" stroke="currentColor" strokeWidth="1.35" />
      {/* Top chrome divider */}
      <line x1="14" y1="34" x2="106" y2="34" stroke="currentColor" strokeWidth="1.2" />
      {/* Window controls */}
      <circle cx="22" cy="27" r="1.5" fill="currentColor" />
      <circle cx="29" cy="27" r="1.5" fill="currentColor" fillOpacity="0.45" />
      <circle cx="36" cy="27" r="1.5" fill="currentColor" fillOpacity="0.25" />
      {/* Address bar guide */}
      <line x1="46" y1="27" x2="96" y2="27" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.1" />
      {/* Central precision code mark */}
      <path d="M48 56L36 66L48 76" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter" />
      <path d="M72 56L84 66L72 76" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" strokeLinejoin="miter" />
      <line x1="64" y1="51" x2="56" y2="81" stroke="currentColor" strokeWidth="1.4" />
      {/* Subtle footer layout bar */}
      <line x1="24" y1="88" x2="48" y2="88" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.1" />
      <line x1="78" y1="88" x2="96" y2="88" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.1" />
    </svg>
  );
}

/**
 * 02 — UI/UX Design
 * Layered editorial artboards with precision bezier handle, anchor nodes, and alignment axes.
 */
function UiUxIcon({ className }) {
  return (
    <svg {...baseProps} className={className}>
      {/* Fine crosshair construction axes */}
      <line x1="60" y1="8" x2="60" y2="112" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="2 3" />
      <line x1="8" y1="60" x2="112" y2="60" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="2 3" />
      {/* Back offset plane */}
      <rect x="30" y="18" width="72" height="58" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.1" />
      {/* Front active artboard */}
      <rect x="18" y="34" width="72" height="64" stroke="currentColor" strokeWidth="1.35" />
      {/* Subtle inner grid guides */}
      <line x1="18" y1="50" x2="90" y2="50" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
      {/* Precision Bezier curve across artboard */}
      <path d="M28 86C36 52 72 86 80 54" stroke="currentColor" strokeWidth="1.5" />
      {/* Tangent control lines */}
      <line x1="28" y1="86" x2="36" y2="56" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      <line x1="80" y1="54" x2="72" y2="82" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      {/* Anchor nodes */}
      <rect x="25" y="83" width="6" height="6" fill="var(--bg)" stroke="currentColor" strokeWidth="1.3" />
      <rect x="77" y="51" width="6" height="6" fill="var(--bg)" stroke="currentColor" strokeWidth="1.3" />
      <circle cx="36" cy="56" r="2.2" fill="currentColor" />
      <circle cx="72" cy="82" r="2.2" fill="currentColor" />
      {/* Top artboard metadata ticks */}
      <line x1="26" y1="42" x2="46" y2="42" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" />
      <rect x="74" y="39.5" width="8" height="5" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
    </svg>
  );
}

/**
 * 03 — Business Websites
 * Minimalist architectural monolith grid representing structured digital presence.
 */
function BusinessWebIcon({ className }) {
  return (
    <svg {...baseProps} className={className}>
      {/* Datum baseline & horizon lines */}
      <line x1="8" y1="100" x2="112" y2="100" stroke="currentColor" strokeWidth="1.35" />
      <line x1="12" y1="18" x2="108" y2="18" stroke="currentColor" strokeOpacity="0.16" strokeWidth="1" strokeDasharray="2 3" />
      {/* Left wing tower */}
      <rect x="20" y="48" width="26" height="52" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.2" />
      {/* Right wing tower */}
      <rect x="74" y="56" width="26" height="44" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.2" />
      {/* Primary central monolith */}
      <rect x="40" y="24" width="40" height="76" fill="var(--bg)" stroke="currentColor" strokeWidth="1.4" />
      {/* Architectural window grid on central tower */}
      <line x1="40" y1="40" x2="80" y2="40" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
      <line x1="40" y1="56" x2="80" y2="56" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
      <line x1="40" y1="72" x2="80" y2="72" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
      <line x1="53.3" y1="24" x2="53.3" y2="72" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
      <line x1="66.6" y1="24" x2="66.6" y2="72" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
      {/* Central entrance portal */}
      <rect x="53" y="80" width="14" height="20" stroke="currentColor" strokeWidth="1.35" />
      {/* Side wing rhythm lines */}
      <line x1="25" y1="60" x2="34" y2="60" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
      <line x1="25" y1="72" x2="34" y2="72" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
      <line x1="25" y1="84" x2="34" y2="84" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
      <line x1="86" y1="68" x2="95" y2="68" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
      <line x1="86" y1="80" x2="95" y2="80" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" />
      {/* Roofline crown marker */}
      <line x1="60" y1="14" x2="60" y2="24" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="60" cy="12" r="2" fill="currentColor" />
    </svg>
  );
}

/**
 * 04 — E-commerce Development
 * Editorial architectural shopping tote with grid fold lines and precision tag marker.
 */
function EcommerceIcon({ className }) {
  return (
    <svg {...baseProps} className={className}>
      {/* Subtle outer corner brackets */}
      <path d="M12 20V14H18M102 14H108V20M12 100V106H18M102 106H108V100" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
      {/* Rear handle arc */}
      <path d="M46 42V29C46 21.3 52.3 15 60 15C67.7 15 74 21.3 74 29V42" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1.15" />
      {/* Primary front handle arc */}
      <path d="M42 42V32C42 22.1 50.1 14 60 14C69.9 14 78 22.1 78 32V42" stroke="currentColor" strokeWidth="1.4" />
      {/* Structured bag body */}
      <polygon points="24,42 96,42 101,100 19,100" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="miter" />
      {/* Top fold seam */}
      <line x1="25" y1="52" x2="95" y2="52" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
      {/* Side gusset construction lines */}
      <line x1="33" y1="42" x2="29" y2="100" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="2 3" />
      <line x1="87" y1="42" x2="91" y2="100" stroke="currentColor" strokeOpacity="0.18" strokeWidth="1" strokeDasharray="2 3" />
      {/* Minimal central checkout/card emblem */}
      <rect x="44" y="64" width="32" height="22" stroke="currentColor" strokeWidth="1.2" />
      <line x1="44" y1="71" x2="76" y2="71" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.1" />
      <line x1="50" y1="79" x2="60" y2="79" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.1" />
      <circle cx="70" cy="79" r="1.8" fill="currentColor" />
    </svg>
  );
}

/**
 * 05 — Web Applications
 * Modular system interface with sidebar rail, metrics blocks, and subtle data connectors.
 */
function WebAppIcon({ className }) {
  return (
    <svg {...baseProps} className={className}>
      {/* Main app frame */}
      <rect x="14" y="18" width="92" height="84" stroke="currentColor" strokeWidth="1.35" />
      {/* Header bar & sidebar rail */}
      <line x1="14" y1="32" x2="106" y2="32" stroke="currentColor" strokeWidth="1.2" />
      <line x1="36" y1="32" x2="36" y2="102" stroke="currentColor" strokeWidth="1.15" />
      {/* Command bar ticks */}
      <rect x="20" y="23" width="10" height="4" fill="currentColor" />
      <line x1="44" y1="25" x2="72" y2="25" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.1" />
      <circle cx="96" cy="25" r="2" stroke="currentColor" strokeWidth="1.1" />
      {/* Sidebar navigation ticks */}
      <line x1="20" y1="44" x2="30" y2="44" stroke="currentColor" strokeWidth="1.3" />
      <line x1="20" y1="54" x2="28" y2="54" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.1" />
      <line x1="20" y1="64" x2="30" y2="64" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.1" />
      <line x1="20" y1="74" x2="26" y2="74" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.1" />
      {/* Module cards */}
      <rect x="44" y="40" width="24" height="18" stroke="currentColor" strokeWidth="1.2" />
      <rect x="74" y="40" width="24" height="18" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1.1" />
      <rect x="44" y="64" width="54" height="30" stroke="currentColor" strokeWidth="1.25" />
      {/* Minimal signal graph inside lower module */}
      <path d="M50 86L60 77L70 81L82 70L92 74" stroke="currentColor" strokeWidth="1.4" />
      <circle cx="82" cy="70" r="2.2" fill="var(--bg)" stroke="currentColor" strokeWidth="1.3" />
      {/* Subtle connector dot on top module */}
      <line x1="50" y1="49" x2="62" y2="49" stroke="currentColor" strokeOpacity="0.5" strokeWidth="1.1" />
      <line x1="80" y1="49" x2="92" y2="49" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1.1" />
    </svg>
  );
}

/**
 * 06 — Responsive Development
 * Harmonized desktop, tablet, and mobile viewport frames aligned on a shared datum baseline.
 */
function ResponsiveIcon({ className }) {
  return (
    <svg {...baseProps} className={className}>
      {/* Shared alignment datum line */}
      <line x1="8" y1="96" x2="112" y2="96" stroke="currentColor" strokeOpacity="0.28" strokeWidth="1" />
      {/* Desktop monitor */}
      <rect x="12" y="22" width="76" height="52" stroke="currentColor" strokeWidth="1.35" />
      <line x1="12" y1="32" x2="88" y2="32" stroke="currentColor" strokeOpacity="0.32" strokeWidth="1" />
      {/* Subtle desktop layout wireframe */}
      <line x1="20" y1="42" x2="46" y2="42" stroke="currentColor" strokeOpacity="0.4" strokeWidth="1.1" />
      <line x1="20" y1="50" x2="38" y2="50" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
      <line x1="20" y1="58" x2="42" y2="58" stroke="currentColor" strokeOpacity="0.22" strokeWidth="1" />
      {/* Desktop stand */}
      <path d="M40 74V84M60 74V84M32 84H68" stroke="currentColor" strokeWidth="1.25" />
      {/* Tablet frame */}
      <rect x="52" y="42" width="38" height="54" fill="var(--bg)" stroke="currentColor" strokeWidth="1.3" />
      <line x1="58" y1="52" x2="84" y2="52" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1" />
      <rect x="58" y="58" width="26" height="22" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1" />
      <circle cx="71" cy="89" r="1.4" fill="currentColor" fillOpacity="0.55" />
      {/* Mobile phone frame */}
      <rect x="82" y="56" width="26" height="40" fill="var(--bg)" stroke="currentColor" strokeWidth="1.45" />
      <line x1="91" y1="62" x2="99" y2="62" stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.2" />
      <rect x="87" y="68" width="16" height="16" stroke="currentColor" strokeOpacity="0.45" strokeWidth="1" />
      <line x1="92" y1="90" x2="98" y2="90" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

export const SERVICE_ICONS = {
  "01": WebsiteDevIcon,
  "02": UiUxIcon,
  "03": BusinessWebIcon,
  "04": EcommerceIcon,
  "05": WebAppIcon,
  "06": ResponsiveIcon,
};
