/* Small stroke icons for the dashboard. One style throughout: 24 grid,
   currentColor stroke, round caps. No emoji, no images. */
import React from "react";

function Base({ size = 20, children }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"
      strokeLinejoin="round" aria-hidden="true" focusable="false">
      {children}
    </svg>
  );
}

export function IconDoc({ size }) {
  return <Base size={size}><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /><path d="M9 12h6M9 16h6" /></Base>;
}

export function IconGauge({ size }) {
  return <Base size={size}><path d="M4 15a8 8 0 1 1 16 0" /><path d="M12 15l4.5-4.5" /><path d="M4 19h16" /></Base>;
}

export function IconLayers({ size }) {
  return <Base size={size}><path d="M12 3l9 4.5L12 12 3 7.5z" /><path d="M3.5 12.5L12 17l8.5-4.5" /></Base>;
}

export function IconList({ size }) {
  return <Base size={size}><path d="M9 6h11M9 12h11M9 18h11" /><circle cx="4.5" cy="6" r="1" fill="currentColor" stroke="none" /><circle cx="4.5" cy="12" r="1" fill="currentColor" stroke="none" /><circle cx="4.5" cy="18" r="1" fill="currentColor" stroke="none" /></Base>;
}

export function IconCheck({ size }) {
  return <Base size={size}><path d="M4 12.5l5 5L20 6.5" /></Base>;
}

export function IconHelp({ size }) {
  return <Base size={size}><path d="M9.2 9a2.9 2.9 0 1 1 4.2 2.6c-.9.5-1.4 1-1.4 2.4" /><circle cx="12" cy="17.5" r="1" fill="currentColor" stroke="none" /></Base>;
}

export function IconX({ size }) {
  return <Base size={size}><path d="M6 6l12 12M18 6L6 18" /></Base>;
}

/* Megaphone, redrawn. The old raster icon had the mouth and the sound
   waves on the wrong ends and a blobby cone. This one faces right, the
   handle sits under the cone, and the waves leave from the mouth. */
export function IconMega({ size }) {
  return <Base size={size}><path d="M2.5 10L13 5.5v13L2.5 14z" /><path d="M6.5 14.5V18a2 2 0 0 0 4 0v-1.8" /><path d="M16.5 9.2a4.2 4.2 0 0 1 0 5.6" /><path d="M19 6.8a7.6 7.6 0 0 1 0 10.4" /></Base>;
}

export function IconPencil({ size }) {
  return <Base size={size}><path d="M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19l-4 1z" /><path d="M14.5 6.5l3 3" /></Base>;
}

export function IconUsers({ size }) {
  return <Base size={size}><circle cx="8.5" cy="8" r="3" /><path d="M3.5 19.5a5 5 0 0 1 10 0" /><circle cx="17" cy="9" r="2.5" /><path d="M16.5 14.5a5 5 0 0 1 4 5" /></Base>;
}

export function IconTemplate({ size }) {
  return <Base size={size}><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4" /><path d="M9 15l2 2 4-4.5" /></Base>;
}
