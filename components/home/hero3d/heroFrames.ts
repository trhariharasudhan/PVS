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
  desktop: { count: 180, path: "/hero/v3/desktop", ext: "webp" },
  mobile: { count: 120, path: "/hero/v3/mobile", ext: "webp" },
};
