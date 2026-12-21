/**
 * Pre-rendered frames of the 3D hero story (rendered with scripts/render-hero-frames.py from
 * the scene in this folder, then encoded to WebP). Desktop = landscape 16:9, mobile = portrait.
 * To swap in real footage later: export frames with the same names (0000.webp…) and update counts.
 */
export interface FrameSet {
  count: number;
  path: string;
  ext: "webp" | "jpg";
}

export const HERO_FRAMES: { desktop: FrameSet; mobile: FrameSet } = {
  desktop: { count: 150, path: "/hero/v2/desktop", ext: "webp" },
  mobile: { count: 96, path: "/hero/v2/mobile", ext: "webp" },
};
