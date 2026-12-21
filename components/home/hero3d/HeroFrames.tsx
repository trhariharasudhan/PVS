"use client";

import { useEffect, useRef } from "react";
import type { ProgressStore } from "./math";
import { HERO_FRAMES, type FrameSet } from "./heroFrames";

/**
 * Scroll-scrubbed hero "video": pre-rendered frames of the 3D story drawn to a canvas.
 * Smooth on any phone or laptop (no live 3D), and fully reversible with the scroll.
 *
 * Loading: frame 0 first, then every 16th, 8th, 4th, 2nd frame, then the rest, so the
 * whole story is scrubbable after a few hundred KB and gets sharper as frames arrive.
 * Until a frame is loaded the nearest loaded frame is shown.
 */

function pickSet(): FrameSet {
  const portrait = window.innerHeight > window.innerWidth;
  return portrait ? HERO_FRAMES.mobile : HERO_FRAMES.desktop;
}

function loadOrder(n: number): number[] {
  const seen = new Set<number>();
  const out: number[] = [];
  for (const step of [16, 8, 4, 2, 1]) {
    for (let i = 0; i < n; i += step) {
      if (!seen.has(i)) {
        seen.add(i);
        out.push(i);
      }
    }
  }
  if (!seen.has(n - 1)) out.push(n - 1);
  return out;
}

export function HeroFrames({ progress, onReady }: { progress: ProgressStore; onReady: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: false });
    if (!ctx) return;

    let set = pickSet();
    let images: (HTMLImageElement | null)[] = [];
    let loaded: boolean[] = [];
    let cancelled = false;
    let readySent = false;
    let lastDrawn = -1;
    let raf = 0;

    const load = () => {
      images = new Array(set.count).fill(null);
      loaded = new Array(set.count).fill(false);
      lastDrawn = -1;
      const order = loadOrder(set.count);
      let next = 0;
      // a few parallel requests; the browser caches them, so a later resize is instant
      const pump = () => {
        if (cancelled || next >= order.length) return;
        const i = order[next++];
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
          loaded[i] = true;
          images[i] = img;
          if (!readySent && i === 0) {
            readySent = true;
            onReady();
          }
          pump();
        };
        img.onerror = pump;
        img.src = `${set.path}/${String(i).padStart(4, "0")}.${set.ext}`;
      };
      for (let k = 0; k < 6; k++) pump();
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.round(canvas.clientWidth * dpr);
      const h = Math.round(canvas.clientHeight * dpr);
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        lastDrawn = -1;
        lastKey = "";
      }
      const s = pickSet();
      if (s !== set) {
        set = s;
        load();
      }
    };

    const nearestLoaded = (i: number) => {
      if (loaded[i]) return i;
      for (let d = 1; d < set.count; d++) {
        if (i - d >= 0 && loaded[i - d]) return i - d;
        if (i + d < set.count && loaded[i + d]) return i + d;
      }
      return -1;
    };

    const blit = (img: HTMLImageElement) => {
      // cover-fit, anchored to the centre
      const cw = canvas.width;
      const ch = canvas.height;
      const sc = Math.max(cw / img.naturalWidth, ch / img.naturalHeight);
      const dw = img.naturalWidth * sc;
      const dh = img.naturalHeight * sc;
      ctx.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    };

    let lastKey = "";
    const draw = () => {
      raf = requestAnimationFrame(draw);
      const f = Math.min(1, Math.max(0, progress.value)) * (set.count - 1);
      const a = Math.floor(f);
      const b = Math.min(set.count - 1, a + 1);
      const t = f - a;
      const ia = nearestLoaded(a);
      if (ia < 0 || !images[ia]) return;
      // blend the two neighbouring frames, so motion stays fluid between rendered frames
      const ib = loaded[b] ? b : -1;
      const alpha = ib >= 0 && ia === a ? Math.round(t * 16) / 16 : 0;
      const key = `${ia}:${ib}:${alpha}:${canvas.width}`;
      if (key === lastKey) return;
      ctx.globalAlpha = 1;
      blit(images[ia]!);
      if (alpha > 0 && images[ib]) {
        ctx.globalAlpha = alpha;
        blit(images[ib]!);
        ctx.globalAlpha = 1;
      }
      lastKey = key;
      lastDrawn = ia;
    };

    resize();
    load();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [progress, onReady]);

  return <canvas ref={canvasRef} className="block h-full w-full" aria-hidden="true" />;
}
