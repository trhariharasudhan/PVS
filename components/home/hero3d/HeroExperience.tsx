"use client";

import { useCallback, useEffect, useState } from "react";
import { QUALITY, type QualitySettings } from "./sceneConfig";
import { HeroFallback } from "./HeroFallback";
import { HeroScrollStory } from "./HeroScrollStory";

/** The scroll story plays pre-rendered frames (no WebGL needed): only reduced-motion and data-saver get the static hero. */
function canRunStory(): boolean {
  try {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    return !c?.saveData;
  } catch {
    return false;
  }
}
import { isHeroCapture } from "./capture";

/**
 * Homepage hero entry point.
 *
 * Decides BEFORE first paint (tiny inline script) whether this device gets the scroll
 * story or the static hero, so there is no flash/jump between the two:
 *   - prefers-reduced-motion → static
 *   - data-saver             → static
 * The story plays pre-rendered frames (HeroFrames), so it needs no WebGL and three.js is
 * never downloaded by visitors. The static hero is always in the server HTML (SEO + no-JS).
 */

const DECIDE_SCRIPT = `(function(){try{
var d=document.documentElement,n=navigator;
if(/[?&]heroCapture=1/.test(location.search)){d.setAttribute('data-hero3d','1');return;}
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var c=n.connection;if(c&&c.saveData)return;
d.setAttribute('data-hero3d','1');
}catch(e){}})();`;

function pickQuality(): QualitySettings {
  // frame rendering: full device pixel ratio so frames are sharp (render script sets the scale)
  if (isHeroCapture()) return { ...QUALITY.high, dpr: [1, 3] };
  const w = window.innerWidth;
  if (w < 768) return QUALITY.low;
  if (w < 1280) return QUALITY.medium;
  return QUALITY.high;
}

export function HeroExperience() {
  const [quality, setQuality] = useState<QualitySettings | null>(null);

  const disable3d = useCallback((reason: string) => {
    console.warn(`[PVS hero] falling back to static hero: ${reason}`);
    document.documentElement.removeAttribute("data-hero3d");
    setQuality(null);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (root.getAttribute("data-hero3d") !== "1" && (canRunStory() || isHeroCapture())) root.setAttribute("data-hero3d", "1");
    if (root.getAttribute("data-hero3d") === "1") setQuality(pickQuality());

    // Respect a reduced-motion change made while the page is open.
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => {
      if (mq.matches) disable3d("reduced-motion");
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, [disable3d]);

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: DECIDE_SCRIPT }} />
      <HeroFallback />
      {quality ? (
        <HeroScrollStory quality={quality} onFatal={disable3d} />
      ) : (
        // Same-size placeholder so 3D visitors never see the static hero flash before hydration.
        <div className="hero-3d-placeholder bg-[#140c0a] h-[100svh]" aria-hidden="true" />
      )}
    </>
  );
}
