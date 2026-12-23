"use client";
/* Scrollable Hero Portfolio — integrated 3D hardcover portfolio book component.
   Preserves the physical book design, 18-strip PageTurn curl, LeafTimeline nested
   vertical scroll, and useBookPath two-level gesture navigation. */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type RefObject,
} from "react";
import type { BookProject, ProjectGalleryShot } from "@/data/projectsBook";
import { BOOK_PROJECTS, PORTFOLIO_OWNER } from "@/data/projectsBook";
import { sanitizeHref } from "@/lib/urlSafety";

const CLOTH_TEXTURE =
  "https://cdn.21st.dev/assets/mirror/f2/f22ffec16ef12d4ed07b8a622467e1b830f3012b1ac4b5abb6e50a6aa3cc6719.png";
const DESK_TEXTURE =
  "https://cdn.21st.dev/assets/mirror/f6/f6fb9eac765f6a8d4543f71fe4839de512bce0c5d6f5fe8d9257f92063ab4257.webp";

const STYLES = `
.fw-cover-face.fw-linen-board {
  overflow: hidden;
  pointer-events: none;
  background: #0a0a0b;
  border: 0;
  box-shadow: 0 1px 1px #060b08, 0 2px 2px #171814;
}
.fw-cover-inside.fw-endpaper {
  background-color: #161618;
  color: #5b5c60;
  box-shadow: inset -1.5cqw 0 2cqw #00000055, inset 0 0 0 1px #ffffff0a;
}
.fw-minisite, .fw-leaf-viewport { position: absolute; inset: 0; }
.fw-leaf-viewport {
  overflow-x: clip;
  overflow-y: auto;
  scrollbar-width: none;
  touch-action: pan-y pinch-zoom;
  scroll-behavior: auto;
  overflow-anchor: none;
  isolation: isolate;
  overscroll-behavior: contain;
}
.fw-leaf-viewport::-webkit-scrollbar { display: none; }
.fw-leaf-viewport:focus-visible { outline: 2px solid var(--fw-ring, #5b6cff); outline-offset: -3px; }
.fw-leaf-runway { position: relative; height: 128cqh; }
.fw-leaf-scene { position: sticky; top: 0; height: 100cqh; overflow: clip; }
.fw-minisite[data-frozen=true] .fw-leaf-viewport { overflow: clip; }
.fw-minisite[data-frozen=true] .fw-leaf-scene {
  position: absolute;
  left: 0;
  right: 0;
  top: calc(-100cqh * max(0, var(--leaf-offset) - .28));
}
.fw-minisite[data-frozen=true] .fw-site-detail {
  transform: translateY(calc(-100cqh * var(--leaf-offset)));
}
.fw-leaf-gauge {
  position: absolute;
  z-index: 4;
  pointer-events: none;
  bottom: 1.8%;
  right: 6%;
  width: 9%;
  height: 1px;
  background: #948f838c;
}
.fw-leaf-gauge i {
  display: block;
  height: 100%;
  width: 100%;
  transform: scaleX(calc(.12 + .88 * var(--leaf-progress)));
  transform-origin: left;
  background: var(--project-accent, #141416);
}
.fw-site-detail {
  --detail-ink: #141416;
  --detail-paper: #f3f3f1;
  position: relative;
  width: 100%;
  min-height: 100cqh;
  overflow: clip;
  display: flex;
  flex-direction: column;
  padding: 6.5% 7.5% 8%;
  gap: 2.6cqh;
  color: var(--detail-ink);
  background: var(--detail-paper);
}
.fw-site-detail header, .fw-site-detail dl {
  font: 500 clamp(8px, 2cqw, 11px)/1.35 "IBM Plex Mono", ui-monospace, monospace;
}
.fw-site-detail header {
  display: flex;
  justify-content: space-between;
  gap: 3cqw;
  align-items: center;
  border-bottom: 1px solid color-mix(in srgb, currentColor 24%, transparent);
  padding-bottom: 1.8cqh;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.fw-site-detail h3 {
  margin: 0;
  max-width: 24ch;
  font: 700 clamp(16px, 5.2cqw, 30px)/1.05 var(--fw-sans, "Manrope", Arial, sans-serif);
  letter-spacing: -0.04em;
}
.fw-site-detail p {
  margin: 0;
  font: 450 clamp(10px, 2.55cqw, 14px)/1.45 var(--fw-sans, "Manrope", Arial, sans-serif);
  letter-spacing: -0.015em;
  opacity: 0.88;
}
.fw-detail-gallery {
  display: flex;
  flex-direction: column;
  gap: 2.4cqh;
}
.fw-detail-card {
  margin: 0;
  border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
  background: color-mix(in srgb, currentColor 4%, transparent);
  border-radius: 4px;
  overflow: hidden;
}
.fw-detail-card img {
  display: block;
  width: 100%;
  aspect-ratio: 16 / 9;
  object-fit: cover;
}
.fw-detail-card figcaption {
  padding: 1.4cqh 2.5cqw;
  font: 500 clamp(8px, 2cqw, 11px)/1.35 var(--fw-sans, "Manrope", Arial, sans-serif);
  opacity: 0.84;
}
.fw-detail-note {
  padding: 2cqh 2.8cqw;
  border-left: 2px solid var(--project-accent, currentColor);
  background: color-mix(in srgb, currentColor 5%, transparent);
  font: 500 clamp(8.5px, 2.1cqw, 11.5px)/1.45 var(--fw-sans, "Manrope", Arial, sans-serif);
  opacity: 0.86;
}
.fw-site-detail dl {
  margin: auto 0 0;
  display: flex;
  flex-direction: column;
  gap: .6cqh;
}
.fw-site-detail dl div {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 4%;
  padding-top: .9cqh;
  border-top: 1px solid color-mix(in srgb, currentColor 20%, transparent);
}
.fw-site-detail dt { opacity: 0.68; }
.fw-site-detail dd { margin: 0; text-align: right; font-weight: 600; }
.fw-site-detail[data-theme=night] { --detail-paper: #16181c; --detail-ink: #f0f0ec; }
.fw-site-detail[data-theme=optic] { --detail-paper: #eef1f7; --detail-ink: #161a24; }
.fw-site-detail[data-theme=ice] { --detail-paper: #e6ecf1; --detail-ink: #16232e; }
.fw-site-detail[data-theme=moss] { --detail-paper: #e8eee5; --detail-ink: #18291e; }
.fw-site-detail[data-theme=sand] { --detail-paper: #f1ede4; --detail-ink: #24211b; }

.fw-sheet {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  container-type: size;
  isolation: isolate;
  color: #141416;
  background: #f3f3f1;
  font-family: var(--fw-sans, "Manrope", Arial, Helvetica, sans-serif);
  text-align: left;
}
.fw-sheet *, .fw-sheet *::before, .fw-sheet *::after { box-sizing: border-box; }
.fw-page { position: absolute; inset: 0; overflow: hidden; }
.fw-page h2, .fw-page p, .fw-page ul, .fw-page dl, .fw-page dd { margin: 0; }
.fw-page button {
  color: inherit;
  border: 0;
  padding: 0;
  border-radius: 0;
  background: none;
  cursor: pointer;
  font: inherit;
  letter-spacing: inherit;
  text-align: inherit;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.fw-page button:focus-visible, .fw-page a:focus-visible {
  outline: 2px solid var(--project-accent, #5b6cff);
  outline-offset: 2px;
}
.fw-mast {
  position: absolute;
  top: 5.5%;
  left: 7.5%;
  right: 7.5%;
  z-index: 2;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2cqw;
  font: 600 min(2cqw, 2.8cqh)/1.2 "IBM Plex Mono", ui-monospace, monospace;
  letter-spacing: .13em;
  text-transform: uppercase;
  color: #55565b;
}

.fw-index, .fw-notes {
  background: linear-gradient(120deg, #f7f7f5, #ebebea);
}
.fw-contents-title {
  position: absolute;
  left: 7.5%;
  top: 13.5%;
  font: 750 min(10.5cqw, 14cqh)/.94 var(--fw-sans, "Manrope", Arial, sans-serif);
  letter-spacing: -0.055em;
  color: #141416;
}
.fw-contents-title span { opacity: 0.38; }
.fw-index-list {
  position: absolute;
  left: 7.5%;
  right: 7.5%;
  top: 31%;
  bottom: 8%;
  display: grid;
  grid-template-rows: repeat(5, minmax(0, 1fr));
  list-style: none;
  padding: 0;
  border-bottom: 1px solid #14141624;
}
.fw-index-list li {
  min-height: 0;
  display: flex;
  align-items: stretch;
  border-top: 1px solid #14141624;
}
.fw-index-btn {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2.5cqw;
  padding-inline: 1cqw;
  transition: background-color 0.2s ease, transform 0.2s ease;
}
.fw-index-btn:hover { background-color: #14141608; }
.fw-index-btn-left { display: flex; align-items: center; gap: 2.4cqw; min-width: 0; }
.fw-index-dot {
  width: min(2cqw, 2.2cqh);
  height: min(2cqw, 2.2cqh);
  border-radius: 50%;
  flex: none;
}
.fw-index-num {
  font: 600 min(2.1cqw, 2.8cqh)/1 "IBM Plex Mono", ui-monospace, monospace;
  color: #55565b;
  flex: none;
}
.fw-index-name {
  font: 700 min(3.4cqw, 4.7cqh)/1.08 var(--fw-sans, "Manrope", Arial, sans-serif);
  letter-spacing: -0.03em;
  color: #141416;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.fw-index-name small {
  display: block;
  margin-top: 0.45cqh;
  color: #55565b;
  font-size: min(2cqw, 2.8cqh);
  letter-spacing: -0.01em;
  font-weight: 500;
}
.fw-index-go {
  font: 600 min(2.4cqw, 3cqh)/1 var(--fw-sans, "Manrope", Arial, sans-serif);
  color: #55565b;
  flex: none;
  transition: transform 0.2s ease, color 0.2s ease;
}
.fw-index-btn:hover .fw-index-go { transform: translateX(3px); color: #141416; }

/* Right Frontispiece Page */
.fw-frontispiece {
  background: linear-gradient(155deg, #f5f5f2 0%, #eae9e4 100%);
  color: #141416;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 13% 7.5% 8%;
}
.fw-portrait-frame {
  position: relative;
  width: 100%;
  flex: 1 1 auto;
  min-height: 0;
  display: grid;
  grid-template-columns: 0.92fr 1.08fr;
  align-items: center;
  gap: 4cqw;
}
.fw-portrait-card {
  position: relative;
  width: 100%;
  aspect-ratio: 1 / 1;
  border-radius: 6px;
  overflow: hidden;
  background: #e9e8e4;
  border: 1px solid #1414161f;
  box-shadow: 0 10px 24px -16px #0a0a0b44;
}
.fw-portrait-card img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 25%;
}
.fw-front-meta {
  display: flex;
  flex-direction: column;
  gap: 1.8cqh;
}
.fw-front-meta h2 {
  font: 800 min(4.6cqw, 6.8cqh)/1.02 var(--fw-sans, "Manrope", Arial, sans-serif);
  letter-spacing: -0.04em;
  color: #141416;
  white-space: nowrap;
}
.fw-front-role {
  font: 600 min(2.4cqw, 3.2cqh)/1.3 "IBM Plex Mono", ui-monospace, monospace;
  color: #55565b;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.fw-front-bio {
  font: 450 min(2.55cqw, 3.5cqh)/1.45 var(--fw-sans, "Manrope", Arial, sans-serif);
  color: #2a2b30;
}
.fw-front-footer {
  border-top: 1px solid #14141624;
  padding-top: 1.8cqh;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 2cqw;
  font: 500 min(2cqw, 2.7cqh)/1.2 "IBM Plex Mono", ui-monospace, monospace;
  color: #55565b;
}

/* Project Left Leaf */
.fw-project-left {
  background: #f3f3f1;
  color: #141416;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 12.5% 7.5% 7.5%;
  gap: 1.8cqh;
}
.fw-project-accent-bar {
  width: 14cqw;
  height: 4px;
  border-radius: 999px;
  background: var(--project-accent, #141416);
}
.fw-project-head {
  display: flex;
  align-items: flex-start;
  gap: 2.8cqw;
}
.fw-project-logo {
  width: clamp(30px, 9.5cqw, 50px);
  height: clamp(30px, 9.5cqw, 50px);
  border-radius: 10px;
  flex: none;
  object-fit: contain;
  background: #ffffff;
  border: 1px solid #1414161a;
  padding: 3px;
}
.fw-project-title {
  font: 800 clamp(15px, 5.2cqw, 29px)/1.05 var(--fw-sans, "Manrope", Arial, sans-serif);
  letter-spacing: -0.04em;
  color: #141416;
}
.fw-project-summary {
  margin-top: 0.9cqh;
  font: 500 clamp(9.5px, 2.55cqw, 13.5px)/1.38 var(--fw-sans, "Manrope", Arial, sans-serif);
  color: #55565b;
}
.fw-project-features {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.9cqh;
  border-left: 2px solid color-mix(in srgb, var(--project-accent, #141416) 55%, transparent);
  padding-left: 2.6cqw;
}
.fw-project-features li {
  font: 500 clamp(9px, 2.35cqw, 12.5px)/1.3 var(--fw-sans, "Manrope", Arial, sans-serif);
  color: #1d1e22;
}
.fw-tech-row {
  display: flex;
  flex-wrap: wrap;
  gap: 1.2cqw 1.4cqw;
  align-items: center;
}
.fw-tech-chip {
  display: inline-flex;
  align-items: center;
  gap: 1.1cqw;
  padding: 0.7cqh 1.8cqw;
  border-radius: 999px;
  border: 1px solid #1414161c;
  background: #ffffffb8;
  font: 600 clamp(8px, 1.95cqw, 11px)/1.1 var(--fw-sans, "Manrope", Arial, sans-serif);
  color: #141416;
}
.fw-tech-chip img {
  width: clamp(11px, 2.7cqw, 15px);
  height: clamp(11px, 2.7cqw, 15px);
  object-fit: contain;
  flex: none;
}
.fw-project-role {
  padding: 1.3cqh 2.2cqw;
  border-radius: 6px;
  background: color-mix(in srgb, var(--project-accent, #141416) 8%, #ffffff);
  border: 1px solid color-mix(in srgb, var(--project-accent, #141416) 22%, transparent);
  font: 550 clamp(8.5px, 2.15cqw, 11.5px)/1.35 var(--fw-sans, "Manrope", Arial, sans-serif);
  color: #141416;
}
.fw-project-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2cqw;
  padding-top: 1.4cqh;
  border-top: 1px solid #1414161f;
}
.fw-project-cta {
  display: inline-flex;
  align-items: center;
  gap: 1.5cqw;
  padding: 1.5cqh 3.4cqw;
  border-radius: 999px;
  background: var(--project-accent, #141416);
  color: #ffffff;
  text-decoration: none;
  font: 700 clamp(9.5px, 2.4cqw, 13px)/1 var(--fw-sans, "Manrope", Arial, sans-serif);
  letter-spacing: 0.01em;
  transition: transform 0.2s ease, filter 0.2s ease;
  box-shadow: 0 6px 16px -6px color-mix(in srgb, var(--project-accent, #141416) 65%, transparent);
}
.fw-project-cta:hover { transform: translateY(-1px); filter: brightness(1.08); }
.fw-scroll-more-hint {
  font: 500 clamp(8px, 1.9cqw, 10.5px)/1.2 "IBM Plex Mono", ui-monospace, monospace;
  color: #55565b;
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

/* Project Right Leaf (Hero Screenshot) */
.fw-project-right {
  background: #eaeae6;
  color: #141416;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 12.5% 7% 7.5%;
  gap: 2cqh;
}
.fw-hero-shot-stage {
  position: relative;
  flex: 1 1 auto;
  min-height: 0;
  display: flex;
  flex-direction: column;
  justify-content: center;
}
.fw-hero-shot-frame {
  position: relative;
  width: 100%;
  aspect-ratio: 16 / 9;
  border-radius: 6px;
  overflow: hidden;
  border: 1px solid #14141622;
  background: #141416;
  box-shadow: 0 18px 36px -18px #0a0a0b5c;
  transform: scale(calc(1 + var(--leaf-preview, 0) * 0.025));
  transition: transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}
.fw-hero-shot-frame img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.fw-shot-caption-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2cqw;
  padding-top: 1.5cqh;
  border-top: 1px solid #1414161f;
}
.fw-shot-caption-bar p {
  font: 600 clamp(9.5px, 2.35cqw, 13px)/1.3 var(--fw-sans, "Manrope", Arial, sans-serif);
  color: #141416;
}
.fw-shot-count {
  font: 600 clamp(8px, 1.95cqw, 11px)/1 "IBM Plex Mono", ui-monospace, monospace;
  color: var(--project-accent, #55565b);
  white-space: nowrap;
}

/* Colophon & Back Cover */
.fw-notes-page {
  padding: 13% 7.5% 8%;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}
.fw-notes-page h2 {
  font: 800 min(9.5cqw, 13cqh)/0.96 var(--fw-sans, "Manrope", Arial, sans-serif);
  letter-spacing: -0.05em;
  color: #141416;
}
.fw-notes-page h2 span { opacity: 0.38; }
.fw-notes-body {
  display: flex;
  flex-direction: column;
  gap: 2.5cqh;
  margin-block: auto;
}
.fw-notes-body p {
  font: 500 clamp(10.5px, 3cqw, 16px)/1.42 var(--fw-sans, "Manrope", Arial, sans-serif);
  color: #141416;
  max-width: 30ch;
}
.fw-notes-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 2cqw;
}
.fw-jump-pill {
  padding: 1.2cqh 2.8cqw !important;
  border: 1px solid #14141638 !important;
  border-radius: 999px !important;
  font: 600 clamp(8.5px, 2.15cqw, 12px)/1 var(--fw-sans, "Manrope", Arial, sans-serif) !important;
  color: #141416 !important;
  background: #ffffff9e !important;
  transition: border-color 0.2s, background-color 0.2s;
}
.fw-jump-pill:hover {
  border-color: #141416 !important;
  background: #ffffff !important;
}
.fw-back {
  color: #f2f2f0;
  background: radial-gradient(ellipse at 30% 20%, #1c1d20, #0a0a0b 72%);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding: 12% 8%;
}
.fw-back .fw-mast { color: #9c9da3; }
.fw-end-signature {
  margin-block: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 2.6cqh;
}
.fw-edition-seal {
  width: min(21cqw, 22cqh);
  aspect-ratio: 1;
  border-radius: 46% 50%;
  background: repeating-linear-gradient(15deg, #e6e6e3 0 .6cqw, transparent .7cqw 1.5cqw);
  transform: rotate(-18deg);
  opacity: 0.72;
}
.fw-end-signature h2 {
  font: 750 clamp(14px, 5cqw, 28px)/1.12 var(--fw-sans, "Manrope", Arial, sans-serif);
  letter-spacing: -0.04em;
  color: #ffffff;
}
.fw-end-sub {
  font: 500 clamp(8.5px, 2.1cqw, 11.5px)/1.3 "IBM Plex Mono", ui-monospace, monospace;
  color: #9c9da3;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.fw-sheet[data-active=false] *, .fw-sheet[data-active=false] *::before, .fw-sheet[data-active=false] *::after {
  animation-play-state: paused !important;
}
@media (prefers-reduced-motion: reduce) {
  .fw-sheet *, .fw-sheet *::before, .fw-sheet *::after {
    animation: none !important;
    transition-duration: 0s !important;
    transition-delay: 0s !important;
  }
}

/* 18-Strip Page Turn & Shadows */
.fw-turn {
  position: absolute;
  inset: 0;
  z-index: 12;
  pointer-events: none;
  user-select: none;
  perspective: max(1250px, calc(var(--fw-leaf-width, 450px) * 4.8));
  perspective-origin: 50% 75%;
  filter: var(--fw-turn-filter, none);
}
.fw-turn-piece {
  position: absolute;
  top: 0;
  left: 50%;
  height: 100%;
  width: var(--fw-leaf-width);
  transform-origin: 0 0;
  transform-style: preserve-3d;
  will-change: transform;
}
.fw-turn-face {
  position: absolute;
  inset: 0;
  overflow: hidden;
  background: #dcdcd9;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
}
.fw-turn-face-front { clip-path: var(--fw-cut-front); transform: translateZ(.48px); }
.fw-turn-face-back {
  clip-path: var(--fw-cut-back);
  transform: rotateY(180deg) translateZ(.48px);
  --fw-gradient-angle: 295.8deg;
}
.fw-turn-face::after {
  content: "";
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;
  border: 1px solid #ffffff40;
  box-shadow: inset 0 -1px 0 #3c3c3e, inset 0 1px 0 #ffffff55;
  background:
    linear-gradient(var(--fw-gradient-angle, 64.2deg), rgb(225 233 255 / var(--fw-light-start, 0)) var(--fw-start), rgb(225 233 255 / var(--fw-light-end, 0)) var(--fw-end)),
    linear-gradient(var(--fw-gradient-angle, 64.2deg), rgb(12 16 26 / var(--fw-shade-start, 0)) var(--fw-start), rgb(12 16 26 / var(--fw-shade-end, 0)) var(--fw-end));
}
.fw-turn-print {
  position: absolute;
  inset: 0;
  color: var(--ink, #141416);
  background: var(--paper, #f3f3f1);
}
.fw-turn-print::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(90deg, #13131f56, transparent 9%);
}
.fw-turn-face-back .fw-turn-print::after {
  background: linear-gradient(270deg, #13131f56, transparent 9%);
}
.fw-turn-print *, .fw-turn-print *::before, .fw-turn-print *::after {
  animation-play-state: paused !important;
}
.fw-turn-shadow {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  overflow: visible;
  pointer-events: none;
  opacity: var(--fw-shadow-alpha, 0);
}
.fw-turn-shadow-soft {
  fill: #080911;
  opacity: .46;
  filter: blur(calc(2.2 * var(--fw-penumbra, 5px)));
}
.fw-turn-shadow-core {
  fill: #06070d;
  opacity: .84;
  filter: blur(var(--fw-penumbra, 5px));
}
.fw-turn[data-single="true"] .fw-turn-piece { left: 0; }

/* Desk Stage & Palette */
.fw-desk {
  --paper: #f3f3f1;
  --ink: #141416;
  --fw-sans: "Manrope", "Figtree", Arial, Helvetica, sans-serif;
  --fw-open: 0;
  --fw-volume-progress: 0;
  --leaf-w: min(37vw, calc((100svh - 245px) * 1.28), 600px);
  --fw-bg: #e9e8e4;
  --fw-fg: #141416;
  --fw-muted: #55565b;
  --fw-ring: #334c68;
  --fw-desk-filter: grayscale(.94) brightness(1.5) contrast(.62);
  --fw-pool-filter: grayscale(1) brightness(1.5) contrast(.82);
  --fw-pool-tint: #ffffff38;
  --fw-wash: radial-gradient(ellipse 86% 100% at 52% 52%, transparent 38%, #f3f2ee8c 72%, #f1f0ecd9 100%);
  --fw-left-wash: linear-gradient(90deg, #f2f1edc4, #f2f1ed70 30%, transparent 55%);
  position: relative;
  isolation: isolate;
  height: calc(100svh - 64px);
  min-height: 500px;
  width: 100%;
  overflow: clip;
  font-family: var(--fw-sans);
  color: var(--fw-fg);
  background: var(--fw-bg);
  color-scheme: light;
  font-synthesis: none;
  text-rendering: optimizeLegibility;
  -webkit-font-smoothing: antialiased;
}
.fw-desk[data-theme="dark"], :where(.dark) .fw-desk[data-theme="system"] {
  --fw-bg: #030304;
  --fw-fg: #f4f4f2;
  --fw-muted: #a6a7aa;
  --fw-ring: #cfd6ff;
  --fw-desk-filter: grayscale(.85) brightness(.34) contrast(1.35);
  --fw-pool-filter: grayscale(1) brightness(1.25) contrast(1.28) sepia(.12) hue-rotate(175deg) saturate(.9);
  --fw-pool-tint: #dfe8ff1c;
  --fw-wash: radial-gradient(ellipse 86% 100% at 52% 52%, transparent 42%, #01010280 72%, #000000c8 100%);
  --fw-left-wash: linear-gradient(transparent, transparent);
  color-scheme: dark;
}
.fw-desk, .fw-desk *, .fw-desk *::before, .fw-desk *::after { box-sizing: border-box; }
.fw-desk button { font: inherit; }
.fw-desk button:enabled { cursor: pointer; }
.fw-desk :focus-visible { outline: 2px solid var(--fw-ring); outline-offset: 4px; }
.fw-sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }

.fw-scenery {
  --desk-photo: url("${DESK_TEXTURE}") center 24% / cover no-repeat;
  position: absolute;
  z-index: -2;
  inset: -1%;
  pointer-events: none;
  isolation: isolate;
  background: var(--fw-bg);
  transform: scale(calc(1.04 + .04 * var(--fw-open)));
}
.fw-scenery::before, .fw-scenery::after {
  content: "";
  position: absolute;
  inset: 0;
  background: var(--desk-photo);
}
.fw-scenery::before { filter: var(--fw-desk-filter); }
.fw-scenery::after {
  filter: var(--fw-pool-filter);
  mask-image: radial-gradient(ellipse 46% 58% at 52% 54%, #000 0%, #000e 26%, #0008 50%, #0003 70%, transparent 90%);
}
.fw-desk::before {
  content: "";
  position: absolute;
  z-index: -1;
  inset: 0;
  pointer-events: none;
  background:
    radial-gradient(ellipse 34% 44% at 50% 52%, var(--fw-pool-tint), transparent 75%),
    var(--fw-left-wash),
    var(--fw-wash);
}
.fw-desk-header {
  position: absolute;
  z-index: 30;
  inset: 0 0 auto;
  padding: clamp(14px, 2.8vh, 32px) clamp(20px, 4.5vw, 76px);
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  pointer-events: none;
}
.fw-brand {
  display: inline-flex;
  align-items: center;
  gap: .66em;
  font-weight: 700;
  font-size: clamp(15px, 1.5vw, 22px);
  letter-spacing: -.04em;
  color: var(--fw-fg);
}
.fw-mark {
  position: relative;
  flex: none;
  width: 1.12em;
  height: 1.12em;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: .072em;
  transform: skewY(-22deg);
}
.fw-mark i { background: currentColor; display: block; height: .82em; width: .22em; transform: skewY(34deg); }
.fw-mark i:nth-child(2) { height: 1.1em; }
.fw-mark i:nth-child(3) { height: .70em; }
.fw-edition-head, .fw-label, .fw-reading-cue {
  font: 500 10px/1.4 "IBM Plex Mono", ui-monospace, Consolas, monospace;
  letter-spacing: .10em;
}
.fw-edition-head, .fw-reading-cue { color: var(--fw-muted); }
.fw-edition-head { text-transform: uppercase; }

.fw-intro {
  position: absolute;
  z-index: 3;
  left: clamp(27px, 7.3vw, 140px);
  top: 47%;
  width: 31%;
  pointer-events: none;
  opacity: clamp(0, calc(1 - 2.8 * var(--fw-open)), 1);
  transform: translate(calc(-24px * var(--fw-open)), -45%);
}
.fw-label {
  margin: 0 0 clamp(14px, 2.5vh, 28px);
  display: flex;
  gap: 10px;
  align-items: center;
  color: var(--fw-muted);
  text-transform: uppercase;
  letter-spacing: .14em;
}
.fw-label i { width: 6px; height: 6px; background: var(--fw-fg); border-radius: 50%; }
.fw-intro h2 {
  margin: 0;
  color: var(--fw-fg);
  font: 700 clamp(38px, 4.7vw, 80px)/.98 var(--fw-sans);
  letter-spacing: -.06em;
}
.fw-intro h2 em { font-style: normal; font-weight: 300; color: var(--fw-muted); }
.fw-intro-copy {
  max-width: 26ch;
  font-size: clamp(13px, 1.05vw, 16px);
  line-height: 1.55;
  color: var(--fw-muted);
  margin: clamp(14px, 2.5vh, 28px) 0 18px;
}
.fw-scroll-cue {
  display: flex;
  align-items: center;
  gap: 11px;
  color: var(--fw-fg);
  font-size: 13px;
  font-weight: 600;
  margin: 0;
}
.fw-scroll-groove {
  display: block;
  width: 14px;
  height: 24px;
  border: 1px solid color-mix(in srgb, var(--fw-fg) 40%, transparent);
  border-radius: 12px;
  position: relative;
}
.fw-scroll-groove::before {
  content: "";
  position: absolute;
  left: 5px;
  top: 4px;
  width: 2px;
  height: 6px;
  background: var(--fw-fg);
  border-radius: 2px;
  animation: fw-wheel-hint 2.6s ease-in-out infinite;
}
@keyframes fw-wheel-hint {
  0%, 70%, 100% { transform: translateY(0); opacity: .65; }
  35% { transform: translateY(6px); opacity: 1; }
}

.fw-book-rig {
  position: absolute;
  z-index: 4;
  left: 50%;
  top: 50%;
  width: calc(2 * var(--leaf-w));
  height: calc(var(--leaf-w) / 1.28);
  transform: translate(-50%, -48%) perspective(2200px)
    rotateX(calc(26deg - 12deg * var(--fw-open)))
    rotateY(calc(-3deg + 3deg * var(--fw-open)))
    rotateZ(calc(-9deg + 8deg * var(--fw-open)))
    scale(calc(.66 + .34 * var(--fw-open)));
  transform-origin: 50% 50%;
}
.fw-book-rig:focus-visible {
  outline: 1px solid color-mix(in srgb, var(--fw-fg) 35%, transparent);
  outline-offset: 10px;
}
.fw-boards, .fw-spread { position: absolute; inset: 0; }
.fw-boards { pointer-events: none; }
.fw-boards > span {
  position: absolute;
  width: 50%;
  height: 100%;
  top: 0;
  border-radius: 2px 3px 3px 2px;
  background: #0a0a0b;
  box-shadow: 0 1px 0 #dedede, 0 2px 0 #a7a7a6, 0 3px 0 #151516,
    0 5px 6px #000000d9, 10px 14px 30px #000000b3, 26px 30px 60px #00000080;
}
.fw-boards > span::after {
  content: "";
  position: absolute;
  top: 100%;
  left: .3%;
  right: .3%;
  height: 3px;
  border-radius: 0 0 3px 1px;
  background: repeating-linear-gradient(178.8deg, #9b9b9a55 0 .6px, #ededeb66 1px 1.8px);
}
.fw-boards > span:first-child { left: 0; opacity: var(--fw-open); }
.fw-boards > span:last-child { right: 0; }
.fw-spread { display: flex; isolation: isolate; }
.fw-leaf {
  position: relative;
  width: 50%;
  height: 100%;
  min-width: 0;
  overflow: clip;
  isolation: isolate;
  background: var(--paper);
  color: var(--ink);
}
.fw-leaf-l { border-radius: 2px 0 0 2px; opacity: var(--fw-open); }
.fw-leaf-r { border-radius: 0 2px 2px 0; }
.fw-leaf::after { content: ""; position: absolute; inset: 0; z-index: 5; pointer-events: none; }
.fw-leaf-l::after {
  background: linear-gradient(90deg, transparent 88%, #0000001f 97%, #00000052),
    linear-gradient(118deg, #ffffff10, transparent 34%, transparent 70%, #ffffff08);
}
.fw-leaf-r::after {
  background: linear-gradient(90deg, #00000052, #0000001a 3%, transparent 12%),
    linear-gradient(118deg, #ffffff0c, transparent 40%, transparent 72%, #ffffff07);
}
.fw-frontboard {
  position: absolute;
  z-index: 16;
  top: 0;
  left: 50%;
  width: 50%;
  height: 100%;
  transform-origin: left center;
  transform-style: preserve-3d;
  pointer-events: none;
  transform: perspective(1450px) rotateY(calc(-180deg * var(--fw-open)));
}
.fw-desk[data-phase="open"] .fw-frontboard { visibility: hidden; }
.fw-desk[data-phase="cover-turn"] .fw-frontboard { opacity: clamp(0, calc((1 - var(--fw-open)) * 12), 1); }
.fw-cover-face, .fw-cover-inside {
  position: absolute;
  inset: 0;
  backface-visibility: hidden;
  -webkit-backface-visibility: hidden;
  border-radius: 3px 6px 6px 3px;
}
.fw-cover-face { container-type: inline-size; }
.fw-cover-inside {
  display: grid;
  place-content: center;
  transform: rotateY(180deg) translateZ(.4px);
}
.fw-cover-face.fw-matte-board {
  overflow: hidden;
  display: grid;
  place-content: center;
  justify-items: center;
  gap: 2.2cqw;
  padding: 8cqw;
  text-align: center;
  background:
    radial-gradient(ellipse 80% 70% at 42% 38%, #ffffff0a, transparent 70%),
    linear-gradient(160deg, #141416, #0a0a0b 60%, #050506);
  box-shadow: inset 0 0 0 1px #ffffff0d, inset -1px -2px 1px #00000099, inset 1.4cqw 0 1.2cqw -1cqw #ffffff0a;
  color: #ecece9;
}
.fw-matte-board::after {
  content: "";
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  opacity: .16;
  background-image: url("${CLOTH_TEXTURE}");
  background-size: 90px;
  mix-blend-mode: overlay;
}
.fw-cover-avatar {
  width: 14cqw;
  height: 14cqw;
  border-radius: 50%;
  overflow: hidden;
  border: 1px solid #ffffff28;
  background: #1a1a1d;
  margin-bottom: 1.4cqw;
}
.fw-cover-avatar img {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: 50% 25%;
}
.fw-cover-word {
  display: inline-flex;
  align-items: center;
  gap: .5em;
  font: 750 4cqw/1.05 var(--fw-sans);
  letter-spacing: -.04em;
  color: #ffffff;
}
.fw-cover-title {
  font: 600 4.6cqw/1.08 var(--fw-sans);
  letter-spacing: -.035em;
  color: #d6d7dc;
}
.fw-cover-sub {
  font: 500 1.75cqw/1.3 "IBM Plex Mono", ui-monospace, Consolas, monospace;
  letter-spacing: .18em;
  text-transform: uppercase;
  color: #8e8f92;
}

.fw-readerbar {
  position: absolute;
  z-index: 20;
  bottom: clamp(12px, 2.8vh, 32px);
  left: clamp(18px, 4.5vw, 76px);
  right: clamp(18px, 4.5vw, 76px);
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 12px;
  pointer-events: none;
}
.fw-readerbar-controls {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  pointer-events: auto;
}
.fw-nav-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 28px;
  padding: 0 11px;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--fw-fg) 22%, transparent);
  background: color-mix(in srgb, var(--fw-bg) 82%, transparent);
  color: var(--fw-fg);
  font: 600 11px/1 var(--fw-sans);
  transition: border-color 0.2s, background-color 0.2s;
}
.fw-nav-btn:hover:enabled { border-color: var(--fw-fg); }
.fw-nav-btn:disabled { opacity: 0.35; cursor: default; }
.fw-page-meter {
  font-size: 12px;
  color: var(--fw-fg);
  text-align: center;
}
.fw-page-meter b { font-weight: 600; }
.fw-volume-track {
  justify-self: end;
  width: clamp(45px, 7vw, 100px);
  height: 2px;
  background: color-mix(in srgb, var(--fw-fg) 14%, transparent);
}
.fw-volume-track i {
  display: block;
  height: 100%;
  background: var(--fw-fg);
  transform: scaleX(var(--fw-volume-progress));
  transform-origin: left;
}

@media (min-width: 768px) and (max-height: 620px) {
  .fw-desk { --leaf-w: min(38vw, calc((100svh - 140px) * 1.28)); }
  .fw-desk-header { padding-block: 10px; }
  .fw-readerbar { bottom: 10px; }
  .fw-intro h2 { font-size: clamp(34px, 5vw, 72px); }
  .fw-intro-copy { margin: 10px 0; }
}
@media (max-width: 767px) {
  .fw-desk {
    height: calc(100dvh - 64px);
    min-height: 500px;
    --leaf-w: min(90vw, calc((100svh - 196px) * .8), 440px);
    --fw-left-wash: linear-gradient(180deg, #f2f1ede8, #f2f1edb8 34%, transparent 52%);
  }
  .fw-nav-btn {
    height: 40px;
    min-width: 74px;
    padding: 0 14px;
    font-size: 12px;
  }
  .fw-project-cta {
    min-height: 36px;
    padding: 1.5cqh 4cqw;
    font-size: clamp(10.5px, 2.8cqw, 13px);
  }
  .fw-project-left {
    padding: 10% 6.5% 6.5%;
    gap: 1.1cqh;
  }
  .fw-project-title {
    font-size: clamp(14px, 4.7cqw, 22px);
  }
  .fw-project-features {
    gap: 0.65cqh;
  }
  .fw-project-features li {
    font-size: clamp(8.5px, 2.55cqw, 11px);
  }
  .fw-desk-header { padding: 14px 18px; }
  .fw-intro { left: 6.5vw; top: clamp(56px, 8svh, 96px); width: 88%; transform: none; }
  .fw-label { margin-bottom: 8px; font-size: 9px; }
  .fw-intro h2 { font-size: clamp(30px, 8.8vw, 52px); line-height: 1.05; }
  .fw-intro h2 br { display: none; }
  .fw-intro h2 em { margin-inline-start: .14em; }
  .fw-intro-copy { font-size: 12px; margin: 8px 0; max-width: none; }
  .fw-scroll-cue { font-size: 11px; }
  .fw-book-rig {
    width: var(--leaf-w);
    height: calc(var(--leaf-w) / .8);
    top: calc(66% - 17% * var(--fw-open));
    transform: translate(-50%, -50%) perspective(1400px)
      rotateX(calc(18deg - 18deg * var(--fw-open)))
      rotateZ(calc(-8deg + 8deg * var(--fw-open)))
      scale(calc(.64 + .36 * var(--fw-open)));
  }
  .fw-frontboard, .fw-leaf, .fw-boards > span { width: 100%; left: 0; }
  .fw-leaf { position: absolute; inset: 0; border-radius: 3px; opacity: 1; }
  .fw-leaf::after { background: linear-gradient(90deg, #1e201b23, transparent 4%); }
  .fw-desk[data-side="0"] .fw-leaf-r,
  .fw-desk[data-side="1"] .fw-leaf-l,
  .fw-desk[data-phase="closed"] .fw-spread { visibility: hidden; }
  .fw-boards > span:first-child { display: none; }
  .fw-portrait-frame { grid-template-columns: 1fr; align-content: center; gap: 2.2cqh; }
  .fw-portrait-card { width: 42%; margin-inline: auto; }
  .fw-readerbar { left: 16px; right: 16px; bottom: 16px; grid-template-columns: auto 1fr; gap: 8px; }
  .fw-reading-cue { display: none; }
  .fw-page-meter { font-size: 11px; text-align: right; }
  .fw-volume-track { position: absolute; bottom: -6px; left: 0; right: 0; width: 100%; height: 1px; }
}
@media (max-width: 767px) and (max-height: 640px) {
  .fw-intro-copy { display: none; }
  .fw-book-rig { top: calc(70% - 20% * var(--fw-open)); }
}
@media (prefers-reduced-motion: reduce) {
  .fw-desk *, .fw-desk *::before, .fw-desk *::after {
    animation-duration: .01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: .01ms !important;
    transition-delay: 0s !important;
    scroll-behavior: auto !important;
  }
}
`;

export type PortfolioNote = {
  eyebrow: string;
  title: string;
  copy: string;
  theme?: "paper" | "sand" | "optic" | "night" | "ice" | "moss";
  image?: string;
  alt?: string;
  position?: string;
  specs?: [string, string][];
};

export type PortfolioContent = {
  brand: string;
  edition: string;
  eyebrow: string;
  headline: string;
  headlineAccent: string;
  intro: string;
  scrollHint: string;
  year: string;
  projects: BookProject[];
  notes?: PortfolioNote[];
};

const DEFAULT_CONTENT: PortfolioContent = {
  brand: PORTFOLIO_OWNER.name,
  edition: PORTFOLIO_OWNER.edition,
  eyebrow: "03 — Projects",
  headline: "Selected",
  headlineAccent: "projects.",
  intro:
    "Five full-stack web applications and AI systems—from campus operations and Tamil agri-tech to career roadmaps.",
  scrollHint: "Scroll to open the book",
  year: PORTFOLIO_OWNER.year,
  projects: BOOK_PROJECTS,
};

type PortfolioContentInput = { [K in keyof PortfolioContent]?: PortfolioContent[K] };

const ContentContext = createContext(DEFAULT_CONTENT);
function useContent() {
  return useContext(ContentContext);
}

const NavigationContext = createContext<(spreadIndex: number) => void>(() => {});

// ---- useBookPath.ts ----
type Stop = { at: number; to: number };
type InputKind = "wheel" | "touch" | "keyboard";
const clamp = (n: number) => Math.max(0, Math.min(1, n));

function useBookPath(
  desk: RefObject<HTMLElement | null>,
  single: boolean,
  reduced: boolean,
  count: number
) {
  const [stop, setStop] = useState<Stop>({ at: -1, to: -1 });
  const path = useRef({ at: -1, to: -1, target: 0, shown: 0 });
  const progress = useRef(0);
  const previousSingle = useRef(single);
  const helpersRef = useRef<{ jumpTo: (spread: number) => void }>({ jumpTo: () => {} });

  useEffect(() => {
    const stage = desk.current;
    if (!stage) return;
    const p = path.current;
    const last = count * (single ? 2 : 1) - 1;
    const resting = p.shown >= 0.5 ? p.to : p.at;
    const index =
      resting < 0 || single === previousSingle.current
        ? resting
        : single
          ? resting * 2
          : Math.floor(resting / 2);
    previousSingle.current = single;
    Object.assign(p, { at: index, to: index, target: 0, shown: 0 });
    setStop({ at: index, to: index });

    let frame = 0,
      prevFrame = 0;
    let wheelTime = -Infinity,
      wheelSize = 0,
      wheelSign = 0,
      tail = 0;
    let wheelLeaf: HTMLElement | null = null;
    let nativeGesture = false;
    let boundary = 0,
      boundarySign = 0;
    let touch: {
      id: number;
      x: number;
      y: number;
      lastX: number;
      lastY: number;
      owner: "pending" | "page" | "book" | "horiz" | "other";
      leaf: HTMLElement | null;
    } | null = null;
    let pointedLeaf: HTMLElement | null = null;
    let focusOnLanding = false;

    function paint() {
      progress.current = p.shown;
      const cover = p.at < 0 ? (p.to < 0 ? 0 : p.shown) : p.to < 0 ? 1 - p.shown : 1;
      stage!.style.setProperty("--fw-open", String(cover));
      const readingPosition = p.at + (p.to - p.at) * p.shown;
      stage!.style.setProperty("--fw-volume-progress", String(clamp((readingPosition + 1) / (last + 1))));
      if (p.at !== p.to && p.at >= 0 && p.to >= 0) {
        stage!.dispatchEvent(new Event("fw-sheet-pose"));
      }
    }

    function land(on: number) {
      Object.assign(p, { at: on, to: on, target: 0, shown: 0 });
      setStop({ at: on, to: on });
      paint();
      if (focusOnLanding) {
        focusOnLanding = false;
        requestAnimationFrame(() => {
          const destination =
            stage!.querySelector<HTMLElement>(".fw-leaf:not([inert]) [data-fw-scroll]") ||
            stage!.querySelector<HTMLElement>(".fw-book-rig");
          if (stage!.isConnected) destination?.focus({ preventScroll: true });
        });
      }
    }

    function animate(now: number) {
      frame = 0;
      const dt = Math.min(50, Math.max(8, now - prevFrame));
      prevFrame = now;
      p.shown += (p.target - p.shown) * (1 - Math.exp(-dt / 30));
      if (Math.abs(p.shown - p.target) < 0.002) p.shown = p.target;
      paint();
      if (p.shown === p.target) {
        if (p.target === 1) land(p.to);
        else if (p.target === 0) land(p.at);
      } else {
        frame = requestAnimationFrame(animate);
      }
    }

    function move(delta: number, kind: InputKind, startedOnLeaf: boolean) {
      const sign = Math.sign(delta);
      if (!sign) return;
      if (p.at === p.to) {
        const dest = p.at + sign;
        if (dest < -1 || dest > last) return;
        if (boundarySign !== sign) boundary = 0;
        boundarySign = sign;
        boundary += Math.abs(delta);
        const gate = kind === "keyboard" ? 0 : startedOnLeaf ? 36 : 10;
        if (boundary < gate) return;
        delta = sign * (boundary - gate);
        boundary = 0;
        p.to = dest;
        setStop({ at: p.at, to: dest });
      }
      const direction = Math.sign(p.to - p.at);
      if (kind === "keyboard") focusOnLanding = true;
      const distance = Math.min(
        360,
        Math.max(180, stage!.clientHeight * (kind === "touch" ? 0.3 : 0.4))
      );
      p.target =
        kind === "keyboard" || reduced
          ? sign === direction
            ? 1
            : 0
          : clamp(p.target + (delta * direction) / distance);
      if (p.target === 1 || p.target === 0) tail = sign;
      else tail = 0;
      if (reduced) {
        land(p.target === 1 ? p.to : p.at);
        return;
      }
      if (!frame) {
        prevFrame = performance.now();
        frame = requestAnimationFrame(animate);
      }
    }

    helpersRef.current.jumpTo = (targetIndex: number) => {
      const clampedTarget = Math.max(-1, Math.min(last, targetIndex));
      if (clampedTarget === p.at && p.at === p.to) return;
      if (reduced) {
        land(clampedTarget);
        return;
      }
      p.to = clampedTarget;
      p.target = 1;
      p.shown = 0;
      setStop({ at: p.at, to: clampedTarget });
      if (!frame) {
        prevFrame = performance.now();
        frame = requestAnimationFrame(animate);
      }
    };

    function leafOf(target: EventTarget | null) {
      return target instanceof Element
        ? target.closest<HTMLElement>(".fw-leaf:not([inert]) [data-fw-scroll]")
        : null;
    }

    function canScroll(leaf: HTMLElement | null, delta: number) {
      if (!leaf) return false;
      return delta > 0
        ? leaf.scrollTop + leaf.clientHeight < leaf.scrollHeight - 2
        : leaf.scrollTop > 2;
    }

    function wheel(event: WheelEvent) {
      if (
        event.ctrlKey ||
        event.metaKey ||
        Math.abs(event.deltaX) > Math.abs(event.deltaY) ||
        !event.deltaY
      ) {
        return;
      }
      const now = performance.now(),
        sign = Math.sign(event.deltaY);
      const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? stage!.clientHeight : 1;
      const delta = event.deltaY * unit,
        size = Math.abs(delta);
      const notch = event.deltaMode === 1 || size === 100 || size === 120;
      const fresh =
        sign !== wheelSign ||
        now - wheelTime > 160 ||
        (size >= 12 && size > Math.max(4, wheelSize) * 1.8) ||
        (notch && now - wheelTime >= 95);
      const hit = leafOf(event.target);
      if (fresh) {
        tail = 0;
        nativeGesture = false;
        wheelLeaf = hit;
      }
      if (now - wheelTime > 260) boundary = 0;
      wheelTime = now;
      wheelSize = size;
      wheelSign = sign;

      if (tail && sign === tail) {
        event.preventDefault();
        return;
      }
      const leaf = wheelLeaf?.isConnected ? wheelLeaf : null;
      if (leaf && p.at === p.to && canScroll(leaf, delta)) {
        nativeGesture = true;
        boundary = 0;
        if (hit !== leaf) {
          event.preventDefault();
          leaf.scrollBy({ top: delta, behavior: "instant" });
        }
        return;
      }
      if (nativeGesture) {
        event.preventDefault();
        return;
      }

      // Release wheel to the outer portfolio website at the outer boundaries (-1 upward, last downward)
      // so users can scroll seamlessly between About, Projects, and Certificates without scroll traps.
      if (p.at === p.to && ((sign < 0 && p.at <= -1) || (sign > 0 && p.at >= last))) {
        return;
      }

      event.preventDefault();
      move(delta, "wheel", !!leaf);
    }

    function touchStart(event: TouchEvent) {
      if (event.touches.length !== 1) {
        touch = null;
        return;
      }
      const point = event.touches[0];
      tail = 0;
      boundary = 0;
      touch = {
        id: point.identifier,
        x: point.clientX,
        y: point.clientY,
        lastX: point.clientX,
        lastY: point.clientY,
        owner: "pending",
        leaf: leafOf(event.target),
      };
    }

    function touchMove(event: TouchEvent) {
      if (!touch || event.touches.length !== 1) return;
      const point = event.touches[0];
      if (point.identifier !== touch.id) return;
      const dy = touch.y - point.clientY,
        dx = touch.x - point.clientX;
      if (touch.owner === "pending") {
        if (Math.max(Math.abs(dy), Math.abs(dx)) < 8) return;
        const atOuterExit =
          p.at === p.to &&
          !canScroll(touch.leaf, dy) &&
          ((dy < 0 && p.at <= -1) || (dy > 0 && p.at >= last));
        if (Math.abs(dx) > Math.abs(dy) * 1.15) {
          touch.owner = "horiz";
        } else if (atOuterExit) {
          touch.owner = "other";
        } else if (p.at === p.to && canScroll(touch.leaf, dy)) {
          touch.owner = "page";
        } else {
          touch.owner = "book";
        }
      }
      if (touch.owner === "horiz") {
        if (event.cancelable) event.preventDefault();
      } else if (touch.owner === "book") {
        if (event.cancelable) event.preventDefault();
        const delta = touch.lastY - point.clientY;
        if (Math.sign(delta) !== tail) {
          tail = 0;
          move(delta, "touch", !!touch.leaf);
        }
      }
      touch.lastX = point.clientX;
      touch.lastY = point.clientY;
    }

    function endTouch() {
      if (touch && touch.owner === "horiz" && p.at === p.to) {
        const dx = touch.x - touch.lastX;
        if (Math.abs(dx) >= 40) {
          helpersRef.current.jumpTo(p.at + Math.sign(dx));
        }
      }
      touch = null;
    }
    function pointerOver(event: PointerEvent) {
      pointedLeaf = leafOf(event.target);
    }

    function key(event: KeyboardEvent) {
      const target = event.target;
      if (!(target instanceof Node && stage!.contains(target))) return;
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        (target instanceof Element &&
          target.closest(
            "input,textarea,select,summary,[contenteditable=true],[role=slider],[role=tab],[role=radio],[role=menuitem],[role=option],[role=checkbox]"
          ))
      ) {
        return;
      }
      const sign = ["ArrowDown", "PageDown"].includes(event.key)
        ? 1
        : ["ArrowUp", "PageUp"].includes(event.key)
          ? -1
          : event.key === " "
            ? event.shiftKey
              ? -1
              : 1
            : 0;
      if (
        !sign ||
        (event.key === " " && target instanceof Element && target.closest("button,a,[role=button]"))
      ) {
        return;
      }
      const leaf =
        leafOf(target) ||
        (pointedLeaf?.isConnected ? leafOf(pointedLeaf) : null) ||
        stage!.querySelector<HTMLElement>(".fw-leaf:not([inert]) [data-fw-scroll]");
      const canMoveLeaf = p.at === p.to && canScroll(leaf, sign);
      if (!canMoveLeaf && p.at === p.to && (p.at + sign < -1 || p.at + sign > last)) {
        return;
      }
      event.preventDefault();
      if (canMoveLeaf) {
        leaf!.scrollBy({
          top: sign * (event.key.includes("Arrow") ? 54 : leaf!.clientHeight * 0.85),
          behavior: "instant",
        });
      } else if (!event.repeat || p.at !== p.to) {
        move(sign * 500, "keyboard", !!leaf);
      }
    }

    paint();
    stage.addEventListener("wheel", wheel, { passive: false, capture: true });
    stage.addEventListener("touchstart", touchStart, { passive: true, capture: true });
    stage.addEventListener("touchmove", touchMove, { passive: false, capture: true });
    stage.addEventListener("touchend", endTouch);
    stage.addEventListener("touchcancel", endTouch);
    stage.addEventListener("pointerover", pointerOver);
    window.addEventListener("keydown", key);
    return () => {
      cancelAnimationFrame(frame);
      stage.removeEventListener("wheel", wheel, true);
      stage.removeEventListener("touchstart", touchStart, true);
      stage.removeEventListener("touchmove", touchMove, true);
      stage.removeEventListener("touchend", endTouch);
      stage.removeEventListener("touchcancel", endTouch);
      stage.removeEventListener("pointerover", pointerOver);
      window.removeEventListener("keydown", key);
    };
  }, [desk, single, reduced, count]);

  const jumpTo = useCallback((spreadIndex: number) => {
    helpersRef.current.jumpTo(spreadIndex);
  }, []);

  return { ...stop, progress, jumpTo };
}

// ---- LeafTimeline.tsx ----
type ReadingState = { progress: number; offset: number; preview: number; hovered: boolean };
const initial: ReadingState = { progress: 0, offset: 0, preview: 0, hovered: false };
const Timeline = createContext({ ...initial, active: false });
const Bookmarks = createContext<Map<string, ReadingState> | null>(null);

function LeafBookmarks({ children }: { children: ReactNode }) {
  const marks = useRef(new Map<string, ReadingState>());
  return <Bookmarks.Provider value={marks.current}>{children}</Bookmarks.Provider>;
}

type LeafProps = {
  id: string;
  label: string;
  active: boolean;
  accent?: string;
  children: ReactNode;
  detail: ReactNode;
};

function LeafTimeline({ id, label, active, accent, children, detail }: LeafProps) {
  const marks = useContext(Bookmarks);
  const viewport = useRef<HTMLDivElement>(null);
  const saved = marks?.get(id) ?? initial;
  const [position, setPosition] = useState(() => ({
    progress: saved.progress,
    offset: saved.offset,
  }));
  const [hovered, setHovered] = useState(false);
  const [preview, setPreview] = useState(0);
  const motionRef = useRef(0);
  const reading = active ? { ...position, hovered, preview } : saved;

  useLayoutEffect(() => {
    const node = viewport.current;
    if (!node || !active) return;
    const progress = marks?.get(id)?.progress ?? 0;
    node.scrollTop = progress * (node.scrollHeight - node.clientHeight);
    setPosition({ progress, offset: node.scrollTop / Math.max(1, node.clientHeight) });
  }, [active, id, marks]);

  useLayoutEffect(() => {
    if (active) marks?.set(id, { ...position, hovered, preview });
  }, [active, marks, id, position, hovered, preview]);

  useEffect(() => {
    if (!active) {
      setHovered(false);
      setPreview(0);
      motionRef.current = 0;
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    function animate() {
      cancelAnimationFrame(frame);
      const from = motionRef.current;
      const to = hovered && !reduced.matches ? 1 : 0;
      if (to === from) return;
      const started = performance.now();
      const duration = reduced.matches ? 0 : to > from ? 700 : 420;
      function tick(now: number) {
        const t = duration ? Math.min(1, (now - started) / duration) : 1;
        motionRef.current = from + (to - from) * (t * t * (3 - 2 * t));
        setPreview(motionRef.current);
        if (t < 1) frame = requestAnimationFrame(tick);
      }
      frame = requestAnimationFrame(tick);
    }
    animate();
    reduced.addEventListener("change", animate);
    return () => {
      cancelAnimationFrame(frame);
      reduced.removeEventListener("change", animate);
    };
  }, [active, hovered]);

  return (
    <Timeline.Provider value={{ ...reading, active }}>
      <div
        className="fw-minisite"
        data-site={id}
        data-previewing={reading.hovered}
        data-frozen={!active}
        style={
          {
            "--leaf-progress": reading.progress,
            "--leaf-offset": reading.offset,
            "--leaf-preview": reading.preview,
            "--project-accent": accent ?? "#141416",
          } as CSSProperties
        }
      >
        <div
          className="fw-leaf-viewport"
          ref={viewport}
          data-fw-scroll=""
          role="region"
          aria-label={label + ", scrollable page"}
          tabIndex={active ? 0 : -1}
          onPointerEnter={
            active
              ? (event) => {
                  if (event.pointerType === "mouse" || event.pointerType === "pen") setHovered(true);
                }
              : undefined
          }
          onPointerLeave={active ? () => setHovered(false) : undefined}
          onScroll={
            active
              ? (event) => {
                  const node = event.currentTarget;
                  const limit = node.scrollHeight - node.clientHeight;
                  setPosition({
                    progress: limit > 0 ? Math.max(0, Math.min(1, node.scrollTop / limit)) : 0,
                    offset: node.scrollTop / Math.max(1, node.clientHeight),
                  });
                }
              : undefined
          }
        >
          <div className="fw-leaf-runway">
            <div className="fw-leaf-scene">{children}</div>
          </div>
          {detail}
        </div>
        <div className="fw-leaf-gauge" aria-hidden="true">
          <i />
        </div>
      </div>
    </Timeline.Provider>
  );
}

// ---- Customized Portfolio Book Pages ----
type PageProps = {
  index: number;
  side: "left" | "right";
  active: boolean;
  single: boolean;
};

function IndexPage({ active, single }: { active: boolean; single: boolean }) {
  const { brand, projects } = useContent();
  const jumpTo = useContext(NavigationContext);
  return (
    <div className="fw-page fw-index">
      <div className="fw-mast">
        <span>{brand}</span>
        <span>00 / Index</span>
      </div>
      <h2 className="fw-contents-title">
        Contents<span>.</span>
      </h2>
      <ul className="fw-index-list">
        {projects.map((project, idx) => {
          const target = single ? (idx + 1) * 2 : idx + 1;
          return (
            <li key={project.id}>
              <button
                type="button"
                className="fw-index-btn"
                tabIndex={active ? 0 : -1}
                onClick={() => jumpTo(target)}
              >
                <span className="fw-index-btn-left">
                  <span
                    className="fw-index-dot"
                    style={{ backgroundColor: project.accent }}
                    aria-hidden="true"
                  />
                  <span className="fw-index-num">{String(idx + 1).padStart(2, "0")}</span>
                  <span className="fw-index-name">
                    {project.shortTitle}
                    <small>{project.category}</small>
                  </span>
                </span>
                <span className="fw-index-go" aria-hidden="true">
                  →
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function Frontispiece() {
  const { brand, year } = useContent();
  return (
    <div className="fw-page fw-frontispiece">
      <div className="fw-mast">
        <span>{PORTFOLIO_OWNER.title}</span>
        <span>{year}</span>
      </div>
      <div className="fw-portrait-frame">
        <div className="fw-portrait-card">
          <img
            src={PORTFOLIO_OWNER.portrait}
            alt={PORTFOLIO_OWNER.portraitAlt}
            width={1254}
            height={1254}
            decoding="async"
          />
        </div>
        <div className="fw-front-meta">
          <span className="fw-front-role">Selected Projects</span>
          <h2>{brand}</h2>
          <p className="fw-front-bio">
            Engineering full-stack products across computer vision, bilingual AI assistants, RAG
            knowledge pipelines, and career platforms.
          </p>
        </div>
      </div>
      <div className="fw-front-footer">
        <span>5 Verified Systems</span>
        <span>Scroll down on any leaf for details ↓</span>
      </div>
    </div>
  );
}

function ProjectLeftPage({ project, active }: { project: BookProject; active: boolean }) {
  return (
    <div className="fw-page fw-project-left">
      <div className="fw-mast">
        <span>Project {project.number}</span>
        <span>{project.category}</span>
      </div>

      <div>
        <div className="fw-project-accent-bar" aria-hidden="true" />
        <div className="fw-project-head" style={{ marginTop: "1.6cqh" }}>
          <img
            src={project.logo}
            alt={project.logoAlt}
            className="fw-project-logo"
            width={50}
            height={50}
            decoding="async"
          />
          <div>
            <h2 className="fw-project-title">{project.title}</h2>
            <p className="fw-project-summary">{project.summary}</p>
          </div>
        </div>
      </div>

      <ul className="fw-project-features">
        {project.features.map((feat) => (
          <li key={feat}>{feat}</li>
        ))}
      </ul>

      <div className="fw-tech-row" aria-label="Technology stack">
        {project.tech.map((item) => (
          <span key={item.name} className="fw-tech-chip">
            <img src={item.icon} alt="" aria-hidden="true" width={15} height={15} />
            <span>{item.name}</span>
          </span>
        ))}
      </div>

      <div className="fw-project-role">{project.roleAchievement}</div>

      <div className="fw-project-foot">
        <a
          href={sanitizeHref(project.actionUrl)}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={active ? 0 : -1}
          className="fw-project-cta"
        >
          <span>{project.actionLabel}</span>
          <span aria-hidden="true">↗</span>
        </a>
        <span className="fw-scroll-more-hint">Specs below ↓</span>
      </div>
    </div>
  );
}

function ProjectRightPage({ project }: { project: BookProject }) {
  return (
    <div className="fw-page fw-project-right">
      <div className="fw-mast">
        <span>Visual Preview</span>
        <span>{project.gallery.length + 1} Screens</span>
      </div>

      <div className="fw-hero-shot-stage">
        <div className="fw-hero-shot-frame">
          <img
            src={project.coverShot.src}
            alt={project.coverShot.alt}
            style={{ objectPosition: project.coverShot.position ?? "50% 50%" }}
            decoding="async"
          />
        </div>
      </div>

      <div className="fw-shot-caption-bar">
        <p>{project.coverShot.caption}</p>
        <span className="fw-shot-count">Scroll for gallery ↓</span>
      </div>
    </div>
  );
}

function ColophonPage({ active, single }: { active: boolean; single: boolean }) {
  const { brand, year, projects } = useContent();
  const jumpTo = useContext(NavigationContext);
  return (
    <div className="fw-page fw-notes fw-notes-page">
      <div className="fw-mast">
        <span>Colophon</span>
        <span>{year}</span>
      </div>
      <h2>
        Edition<span>.</span>
      </h2>
      <div className="fw-notes-body">
        <p>
          {PORTFOLIO_OWNER.signOff}. Every screenshot, repository stack, and award entry in this
          volume reflects verified project assets and builds.
        </p>
        <div className="fw-notes-actions">
          <button
            type="button"
            className="fw-jump-pill"
            tabIndex={active ? 0 : -1}
            onClick={() => jumpTo(0)}
          >
            Back to Contents
          </button>
          {projects[0] && (
            <button
              type="button"
              className="fw-jump-pill"
              tabIndex={active ? 0 : -1}
              onClick={() => jumpTo(single ? 2 : 1)}
            >
              Jump to Project 01
            </button>
          )}
        </div>
      </div>
      <div className="fw-front-footer">
        <span>{brand}</span>
        <span>{projects.length} Featured Builds</span>
      </div>
    </div>
  );
}

function BackCoverPage() {
  const { year } = useContent();
  return (
    <div className="fw-page fw-back">
      <div className="fw-mast">
        <span>{PORTFOLIO_OWNER.edition}</span>
        <span>{year}</span>
      </div>
      <div className="fw-end-signature">
        <div className="fw-edition-seal" aria-hidden="true" />
        <h2>{PORTFOLIO_OWNER.signOff}</h2>
        <span className="fw-end-sub">Full-Stack Developer · Chennai, India</span>
      </div>
      <div className="fw-front-footer" style={{ borderColor: "#ffffff24", color: "#9c9da3" }}>
        <span>End of Volume</span>
        <span>Continue scrolling ↓</span>
      </div>
    </div>
  );
}

type LeafDetailData = {
  eyebrow: string;
  badge: string;
  title: string;
  copy: string;
  theme: "paper" | "sand" | "optic" | "night" | "ice" | "moss";
  accent?: string;
  gallery?: ProjectGalleryShot[];
  note?: string;
  specs: [string, string][];
};

function ProjectDetailPanel({ detail }: { detail: LeafDetailData }) {
  return (
    <section
      className="fw-site-detail"
      data-theme={detail.theme}
      aria-label={detail.eyebrow}
      style={{ "--project-accent": detail.accent ?? "#141416" } as CSSProperties}
    >
      <header>
        <span>{detail.eyebrow}</span>
        <span>{detail.badge}</span>
      </header>
      <h3>{detail.title}</h3>
      <p>{detail.copy}</p>

      {detail.gallery && detail.gallery.length > 0 && (
        <div className="fw-detail-gallery">
          {detail.gallery.map((shot) => (
            <figure key={shot.src} className="fw-detail-card">
              <img
                src={shot.src}
                alt={shot.alt}
                loading="lazy"
                decoding="async"
                style={{ objectPosition: shot.position ?? "50% 50%" }}
              />
              <figcaption>{shot.caption}</figcaption>
            </figure>
          ))}
        </div>
      )}

      {detail.note && <div className="fw-detail-note">{detail.note}</div>}

      <dl>
        {detail.specs.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function getLeafDetail(
  index: number,
  side: "left" | "right",
  projects: BookProject[],
  notes?: PortfolioNote[]
): LeafDetailData {
  const custom = notes?.[index * 2 + (side === "left" ? 0 : 1)];
  if (custom) {
    return {
      eyebrow: custom.eyebrow,
      badge: PORTFOLIO_OWNER.year,
      title: custom.title,
      copy: custom.copy,
      theme: custom.theme ?? "paper",
      gallery: custom.image
        ? [{ src: custom.image, alt: custom.alt ?? "", caption: custom.title, position: custom.position }]
        : undefined,
      specs: custom.specs ?? [],
    };
  }

  if (index === 0) {
    return side === "left"
      ? {
          eyebrow: "Reader's Guide",
          badge: "Navigation",
          title: "Inside this volume.",
          copy: "Scroll inside any active page to inspect full architecture notes and screenshot galleries. When a page reaches its edge, a fresh scroll turns to the next spread.",
          theme: "paper",
          specs: [
            ["Page Turn", "Scroll at page edge or over desk"],
            ["Direct Jump", "Click any row in Contents"],
            ["Touch & Keys", "Swipe vertically or use Page Up / Down"],
          ],
        }
      : {
          eyebrow: "Author & Edition",
          badge: PORTFOLIO_OWNER.year,
          title: PORTFOLIO_OWNER.name,
          copy: "Selected engineering builds spanning computer vision attendance systems, bilingual Tamil AI interfaces, RAG chatbots, and career acceleration platforms.",
          theme: "sand",
          specs: [
            ["Role", PORTFOLIO_OWNER.title],
            ["Location", "Chennai / Tamil Nadu, India"],
            ["Projects Included", `${projects.length} Complete Builds`],
          ],
        };
  }

  const projectIdx = index - 1;
  if (projectIdx >= 0 && projectIdx < projects.length) {
    const proj = projects[projectIdx];
    return side === "left"
      ? {
          eyebrow: `Architecture · ${proj.number}`,
          badge: proj.category,
          title: proj.shortTitle,
          copy: proj.techNote ?? proj.summary,
          theme: proj.detailTheme,
          accent: proj.accent,
          note: proj.roleAchievement,
          specs: proj.specs,
        }
      : {
          eyebrow: `Screens · ${proj.number}`,
          badge: "Verified Captures",
          title: "Interface Gallery",
          copy: "Captured directly from live deployments and local previews without synthetic mockups.",
          theme: "paper",
          accent: proj.accent,
          gallery: proj.gallery,
          note: proj.unverifiedNote,
          specs: [
            ["Primary Link", proj.actionLabel],
            ["Accent Token", proj.accent],
          ],
        };
  }

  return side === "left"
    ? {
        eyebrow: "Production Notes",
        badge: "Verification",
        title: "Built & Verified.",
        copy: "Every technology badge and feature listed in this book was audited directly against the project repositories and live deployments.",
        theme: "paper",
        specs: [
          ["Designed & Built", PORTFOLIO_OWNER.name],
          ["Edition", PORTFOLIO_OWNER.year],
        ],
      }
    : {
        eyebrow: "Endpaper",
        badge: "Exit Book",
        title: "Continue Exploring",
        copy: "Scroll upward to revisit any spread, or continue scrolling downward to view Certificates, Achievements, and Contact.",
        theme: "night",
        specs: [
          ["Collection", PORTFOLIO_OWNER.edition],
          ["Author", PORTFOLIO_OWNER.name],
        ],
      };
}

function PageContent({ index, side, active, single }: PageProps) {
  const { projects, notes } = useContent();
  const projectIdx = index - 1;
  const project = projectIdx >= 0 && projectIdx < projects.length ? projects[projectIdx] : null;
  const chapterLabel =
    index === 0 ? "Contents" : project ? project.shortTitle : "Colophon";

  let page: ReactNode;
  if (index === 0) {
    page = side === "left" ? <IndexPage active={active} single={single} /> : <Frontispiece />;
  } else if (project) {
    page =
      side === "left" ? (
        <ProjectLeftPage project={project} active={active} />
      ) : (
        <ProjectRightPage project={project} />
      );
  } else {
    page = side === "left" ? <ColophonPage active={active} single={single} /> : <BackCoverPage />;
  }

  const id = `${index}-${side}`;
  const detail = getLeafDetail(index, side, projects, notes);

  return (
    <div className="fw-sheet" data-active={active} inert={!active} aria-hidden={!active}>
      <LeafTimeline
        id={id}
        label={`${chapterLabel}, ${detail.eyebrow}`}
        active={active}
        accent={project?.accent}
        detail={<ProjectDetailPanel detail={detail} />}
      >
        {page}
      </LeafTimeline>
    </div>
  );
}

// ---- PageTurn.tsx ----
type PageTurnProps = {
  from: number;
  to: number;
  direction: 1 | -1;
  progress: RefObject<number>;
  single: boolean;
};
type Point = { x: number; y: number };
type SpatialPoint = Point & { z: number };

const bands = Array.from({ length: 18 }, (_, i) => i);
const nx = Math.cos(-0.45);
const ny = Math.sin(-0.45);
const dot = (p: Point, height: number) => p.x * nx + (p.y - height / 2) * ny;

function clip(points: Point[], value: number, side: 1 | -1, height: number) {
  const result: Point[] = [];
  let a = points[points.length - 1];
  for (const b of points) {
    const da = (dot(a, height) - value) * side;
    const db = (dot(b, height) - value) * side;
    if ((da >= 0) !== (db >= 0)) {
      const t = da / (da - db);
      result.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    }
    if (db >= 0) result.push(b);
    a = b;
  }
  return result;
}

function shadowOutline(points: Point[]) {
  const sorted = points.sort((a, b) => a.x - b.x || a.y - b.y);
  const half = (input: Point[]) => {
    const line: Point[] = [];
    for (const p of input) {
      while (line.length >= 2) {
        const a = line[line.length - 2],
          b = line[line.length - 1];
        if ((b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x) > 0.01) break;
        line.pop();
      }
      line.push(p);
    }
    line.pop();
    return line;
  };
  return [...half(sorted), ...half(sorted.reverse())]
    .map((p) => p.x.toFixed(1) + "," + p.y.toFixed(1))
    .join(" ");
}

function PageTurn({ from, to, direction, progress, single }: PageTurnProps) {
  const overlay = useRef<HTMLDivElement>(null);
  const rightPrint = direction === 1 ? from : to;
  const leftPrint = direction === 1 ? to : from;
  const print = (n: number, side: "left" | "right") => ({
    index: single ? Math.floor(n / 2) : n,
    side: single ? (n % 2 ? ("right" as const) : ("left" as const)) : side,
    single,
  });

  useLayoutEffect(() => {
    const root = overlay.current;
    if (!root) return;
    const pieces = Array.from(root.querySelectorAll<HTMLElement>(".fw-turn-piece"));
    const shadows = Array.from(root.querySelectorAll<SVGPolygonElement>(".fw-turn-shadow polygon"));
    const stage = root.closest(".fw-desk");
    const blur = root.querySelector<SVGFEGaussianBlurElement>("#fw-turn-blur feGaussianBlur");
    let width = 0,
      height = 0,
      startS = 0,
      step = 1,
      lastPose = -1;
    let perimeter: Point[] = [];

    function paint() {
      if (progress.current === lastPose) return;
      const speed = lastPose < 0 ? 0 : Math.abs(progress.current - lastPose);
      const smear = Math.min(5, speed * width * 0.045);
      blur?.setAttribute("stdDeviation", smear.toFixed(2) + " " + (smear * 0.12).toFixed(2));
      root!.style.setProperty("--fw-turn-filter", smear > 0.25 ? "url(#fw-turn-blur)" : "none");
      lastPose = progress.current;
      const t = direction === 1 ? lastPose : 1 - lastPose;
      const lift = Math.sin(Math.PI * t);
      const hinge = Math.PI * t - 0.86 * lift;
      const hingeCos = Math.cos(hinge),
        hingeSin = Math.sin(hinge);
      const radius = width * (0.215 + 0.06 * (1 - lift));
      const onset = (-height / 2) * ny + width * (0.075 + 0.46 * (1 - t) ** 2);
      const endAngle = Math.min(2.72 * lift, Math.PI - hinge);
      const angleAt = (s: number) => Math.min(endAngle, Math.max(0, (s - onset) / radius));

      function crossSection(s: number) {
        if (s <= onset) return { u: s, z: 0 };
        const a = angleAt(s);
        const free = Math.max(0, s - onset - radius * a);
        return {
          u: onset + radius * Math.sin(a) + free * Math.cos(a),
          z: radius * (1 - Math.cos(a)) + free * Math.sin(a),
        };
      }

      function place(p: Point, u: number, z: number): SpatialPoint {
        const axis = -ny * p.x + nx * (p.y - height / 2);
        const x = nx * u - ny * axis;
        return {
          x: x * hingeCos - z * hingeSin,
          y: ny * u + nx * axis + height / 2,
          z: x * hingeSin + z * hingeCos,
        };
      }

      const projectShadow = (p: Point) => {
        const s = crossSection(dot(p, height));
        const q = place(p, s.u, s.z);
        return { x: q.x + (single ? 0 : width) + q.z * 0.92, y: q.y + q.z * 0.46 };
      };

      const shadow = shadowOutline(perimeter.map(projectShadow));
      for (const layer of shadows) layer.setAttribute("points", shadow);
      root!.style.setProperty("--fw-shadow-alpha", String(Math.pow(lift, 0.78)));
      root!.style.setProperty("--fw-penumbra", (3 + lift * width * 0.017).toFixed(1) + "px");

      for (const [i, piece] of pieces.entries()) {
        const s0 = startS + i * step;
        const a = crossSection(s0),
          b = crossSection(s0 + step);
        const du = (b.u - a.u) / step,
          dz = (b.z - a.z) / step;
        const origin = { x: 0, y: 0 };
        const along = dot(origin, height) - s0;
        const o = place(origin, a.u + along * du, a.z + along * dz);
        const xx = nx * nx * du + ny * ny,
          xy = nx * ny * (du - 1),
          yy = ny * ny * du + nx * nx;
        const ax = xx * hingeCos - nx * dz * hingeSin,
          ay = xy,
          az = xx * hingeSin + nx * dz * hingeCos;
        const bx = xy * hingeCos - ny * dz * hingeSin,
          by = yy,
          bz = xy * hingeSin + ny * dz * hingeCos;
        const normal = [ay * bz - az * by, az * bx - ax * bz, ax * by - ay * bx];
        piece.style.transform =
          "matrix3d(" +
          [ax, ay, az, 0, bx, by, bz, 0, ...normal, 0, o.x, o.y, o.z, 1]
            .map((n) => n.toFixed(5))
            .join(",") +
          ")";

        for (const [edge, s] of [
          ["start", s0],
          ["end", s0 + step],
        ] as const) {
          const ang = angleAt(s);
          const normalAngle = hinge + ang;
          const glint = Math.exp(-((normalAngle - 1.6) ** 2) / 0.16);
          const shade = Math.sin(normalAngle * 0.8);
          piece.style.setProperty("--fw-light-" + edge, (lift * (0.01 + 0.17 * glint)).toFixed(3));
          piece.style.setProperty("--fw-shade-" + edge, (lift * (0.07 + 0.34 * shade)).toFixed(3));
        }
      }
    }

    function resize() {
      width = root!.clientWidth / (single ? 1 : 2);
      height = root!.clientHeight;
      if (!width || !height) return;
      root!.style.setProperty("--fw-leaf-width", width + "px");
      const corners = [
        { x: 0, y: 0 },
        { x: width, y: 0 },
        { x: width, y: height },
        { x: 0, y: height },
      ];
      startS = Math.min(...corners.map((p) => dot(p, height)));
      step = (Math.max(...corners.map((p) => dot(p, height))) - startS) / pieces.length;
      perimeter = corners;
      for (const [i, piece] of pieces.entries()) {
        const a = startS + i * step,
          b = a + step;
        const points = clip(clip(corners, a - 0.7, 1, height), b + 0.7, -1, height);
        const poly = (back: boolean) =>
          "polygon(" +
          points.map((p) => (back ? width - p.x : p.x).toFixed(2) + "px " + p.y.toFixed(2) + "px").join(",") +
          ")";
        piece.style.setProperty("--fw-cut-front", poly(false));
        piece.style.setProperty("--fw-cut-back", poly(true));
        piece.style.setProperty("--fw-start", (100 * i) / pieces.length + "%");
        piece.style.setProperty("--fw-end", (100 * (i + 1)) / pieces.length + "%");
        perimeter = perimeter.concat(points);
      }
      lastPose = -1;
      paint();
    }

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(root);
    stage?.addEventListener("fw-sheet-pose", paint);
    return () => {
      stage?.removeEventListener("fw-sheet-pose", paint);
      observer.disconnect();
    };
  }, [from, to, direction, progress, single]);

  return (
    <div className="fw-turn" ref={overlay} data-single={single} aria-hidden="true" inert>
      <svg className="fw-turn-shadow" aria-hidden="true">
        <defs>
          <filter id="fw-turn-blur" x="-5%" y="-5%" width="110%" height="110%">
            <feGaussianBlur stdDeviation="0 0" />
          </filter>
        </defs>
        <polygon className="fw-turn-shadow-soft" />
        <polygon className="fw-turn-shadow-core" />
      </svg>
      {bands.map((i) => (
        <div className="fw-turn-piece" key={i}>
          <div className="fw-turn-face fw-turn-face-front">
            <div className="fw-turn-print">
              <PageContent {...print(rightPrint, "right")} active={false} />
            </div>
          </div>
          <div className="fw-turn-face fw-turn-face-back">
            <div className="fw-turn-print">
              <PageContent {...print(leftPrint, "left")} active={false} />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ---- Cover.tsx ----
function StudioMark() {
  return (
    <span className="fw-mark" aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}

function Cover({ closed }: { closed: boolean }) {
  const { brand, edition, year } = useContent();
  return (
    <div className="fw-frontboard" aria-hidden={!closed}>
      <div
        className="fw-cover-face fw-matte-board"
        role="img"
        aria-label={`${brand}, ${edition}. ${PORTFOLIO_OWNER.title}, ${year}.`}
      >
        <div className="fw-cover-avatar">
          <img src={PORTFOLIO_OWNER.portrait} alt="" width={120} height={120} />
        </div>
        <span className="fw-cover-word">{brand}</span>
        <span className="fw-cover-title">{edition}</span>
        <span className="fw-cover-sub">
          {PORTFOLIO_OWNER.title} · {year}
        </span>
      </div>
      <div className="fw-cover-inside fw-endpaper" aria-hidden="true">
        <StudioMark />
      </div>
    </div>
  );
}

// ---- Main Stage ----
function useMedia(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia(query).matches : false
  );
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, [query]);
  return matches;
}

export type ScrollableHeroPortfolioProps = PortfolioContentInput & {
  /** "system" follows a `.dark` class on any ancestor (the shadcn convention). */
  theme?: "system" | "dark" | "light";
  className?: string;
};

function BookStage({ theme, className }: { theme: "system" | "dark" | "light"; className?: string }) {
  const { brand, edition, eyebrow, headline, headlineAccent, intro, scrollHint, year, projects } =
    useContent();

  const chapters = useMemo(
    () => ["Contents", ...projects.map((p) => p.shortTitle), "Colophon"],
    [projects]
  );

  const desk = useRef<HTMLDivElement>(null);
  const single = useMedia("(max-width: 767px)");
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const { at, to, progress, jumpTo } = useBookPath(desk, single, reduced, chapters.length);

  const traveling = at !== to;
  const closed = at < 0 && !traveling;
  const bookOpen = at >= 0 && to >= 0;
  const curling = bookOpen && traveling;
  const forward = to > at;
  const chapterOf = (n: number) => (single ? Math.floor(Math.max(0, n) / 2) : Math.max(0, n));
  const bounds = (side: "left" | "right") => {
    if (!curling) return Math.max(0, at, to);
    if (single) return forward ? to : at;
    return side === "left" ? Math.min(at, to) : Math.max(at, to);
  };
  const chapter = chapterOf(at);
  const visibleSide = single ? bounds("left") % 2 : 0;
  const count = chapters.length * (single ? 2 : 1);
  const phase = closed ? "closed" : bookOpen ? "open" : "cover-turn";
  const last = !traveling && at === count - 1;
  const currentStep = Math.max(-1, at);

  return (
    <NavigationContext.Provider value={jumpTo}>
      <div
        ref={desk}
        role="region"
        className={"fw-desk" + (className ? " " + className : "")}
        data-theme={theme}
        data-phase={phase}
        data-side={visibleSide}
        aria-label={`${edition} interactive portfolio book`}
      >
        <div className="fw-scenery" aria-hidden="true" />
        <header className="fw-desk-header">
          <span className="fw-brand">
            <StudioMark />
            <span>{brand}</span>
          </span>
          <span className="fw-edition-head">{edition}</span>
        </header>

        <div className="fw-intro" aria-hidden={!closed}>
          <p className="fw-label">
            <i /> {eyebrow}
          </p>
          <h2 aria-label={`${headline} ${headlineAccent}`}>
            {headline}
            <br />
            <em>{headlineAccent}</em>
          </h2>
          <p className="fw-intro-copy">{intro}</p>
          <p className="fw-scroll-cue">
            <span className="fw-scroll-groove" aria-hidden="true" />
            {scrollHint}
          </p>
        </div>

        <p id="fw-instructions" className="fw-sr">
          Scroll over a page to read details and screenshot galleries. Scroll at the edge of a page
          or over the desk to turn spreads. Use Page Down and Page Up on the keyboard.
        </p>

        <div
          className="fw-book-rig"
          role="group"
          tabIndex={0}
          aria-describedby="fw-instructions"
          aria-label={closed ? `${edition}, closed hardcover` : `${edition}, ${chapters[chapter]}`}
        >
          <div className="fw-boards" aria-hidden="true">
            <span />
            <span />
          </div>
          <div className="fw-spread">
            {(["left", "right"] as const).map((side, i) => {
              const n = chapterOf(bounds(side));
              const active = !closed && !traveling && (!single || visibleSide === i);
              return (
                <div
                  key={side}
                  className={"fw-leaf fw-leaf-" + (i ? "r" : "l")}
                  inert={!active}
                  aria-hidden={!active}
                >
                  <PageContent key={n} index={n} side={side} active={active} single={single} />
                </div>
              );
            })}
            {curling && !reduced && (
              <PageTurn
                key={at + "/" + to}
                from={at}
                to={to}
                direction={forward ? 1 : -1}
                progress={progress}
                single={single}
              />
            )}
          </div>
          <Cover closed={closed} />
        </div>

        <footer className="fw-readerbar">
          <div className="fw-readerbar-controls">
            <button
              type="button"
              className="fw-nav-btn"
              disabled={currentStep <= -1}
              onClick={() => jumpTo(currentStep - 1)}
              aria-label="Previous spread"
            >
              ← Prev
            </button>
            <button
              type="button"
              className="fw-nav-btn"
              disabled={currentStep >= count - 1}
              onClick={() => jumpTo(currentStep + 1)}
              aria-label={closed ? "Open book" : "Next spread"}
            >
              {closed ? "Open →" : "Next →"}
            </button>
            <span className="fw-reading-cue">
              {closed
                ? "Scroll or press Open"
                : last
                  ? "Scroll down to Certificates"
                  : single
                    ? "Scroll leaf & turn"
                    : "Scroll inside pages · Turn at edges"}
            </span>
          </div>
          <div className="fw-page-meter" aria-live="polite" aria-atomic="true">
            <b>{at < 0 ? year : chapters[chapter]}</b>
          </div>
          <div className="fw-volume-track" aria-hidden="true">
            <i />
          </div>
        </footer>
      </div>
    </NavigationContext.Provider>
  );
}

export function ScrollableHeroPortfolio({
  theme = "system",
  className,
  ...content
}: ScrollableHeroPortfolioProps) {
  const merged = useMemo(() => {
    const out: { [key: string]: unknown } = { ...DEFAULT_CONTENT };
    for (const [key, entry] of Object.entries(content)) {
      if (entry !== undefined) out[key] = entry;
    }
    return out as PortfolioContent;
  }, [content]);

  return (
    <>
      <style>{STYLES}</style>
      <ContentContext.Provider value={merged}>
        <LeafBookmarks>
          <BookStage theme={theme} className={className} />
        </LeafBookmarks>
      </ContentContext.Provider>
    </>
  );
}

export type { PortfolioContentInput };
export default ScrollableHeroPortfolio;
