// Every poster template, in the order the Templates tab lists its groups.
//
// A template provides:
//   pal      default palette  (bg1 edge, bg2 middle, bg3 glow, accent, accent2, text, sub, ...)
//   fonts    default font family per language + heading
//   frame    default photo frame shape
//   poster   { layout(g), scene, hero, fx, ... }   (see draw/poster.js)
//   base()   background fill
//   motif()  decorations painted over the picture (e.g. the footer band)
//   border() frame lines (most templates draw none)

import { MORNING_TEMPLATES } from './morningPosters.js';
import { POSTER_TEMPLATES } from './posters.js';
import { GLASS_TEMPLATES } from './glassPosters.js';
import { DEPTH_TEMPLATES } from './depthPosters.js';
import { MATERIAL_TEMPLATES } from './materialPosters.js';
import { VIBE_TEMPLATES } from './vibePosters.js';

export const TEMPLATES = [...MORNING_TEMPLATES, ...GLASS_TEMPLATES, ...DEPTH_TEMPLATES, ...MATERIAL_TEMPLATES, ...VIBE_TEMPLATES, ...POSTER_TEMPLATES];

export const TEMPLATE_MAP = Object.fromEntries(TEMPLATES.map((t) => [t.id, t]));
