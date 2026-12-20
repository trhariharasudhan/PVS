/**
 * Capture mode (?heroCapture=1) is used only by scripts/render-hero-frames.py to render the
 * 3D scene into the image frames the public hero plays. Not linked anywhere on the site.
 */
export const isHeroCapture = () => typeof window !== "undefined" && /[?&]heroCapture=1/.test(window.location.search);
