"""
Render the 3D hero into still frames for the scroll-scrubbed hero player.

Usage (site running locally, e.g. `npx next start -p 3100`):
  python scripts/render-hero-frames.py desktop 240 /tmp/frames/desktop [start] [end]
  python scripts/render-hero-frames.py mobile  200 /tmp/frames/mobile
Frames are JPEGs named 0000.jpg…; encode them to WebP afterwards (see encode step in the docs).
"""
import asyncio, os, sys
from playwright.async_api import async_playwright

PRESETS = {
    "desktop": dict(viewport={"width": 1600, "height": 900}, scale=1.2),   # → 1920×1080
    "mobile": dict(viewport={"width": 450, "height": 900}, scale=2.0),     # → 900×1800
}
HIDE = """
[data-hero-story] [data-hero-canvas] ~ * { display: none !important; }
header, nav, [aria-haspopup="dialog"], a[aria-label*="WhatsApp"] { display: none !important; }
"""

async def main(kind, n, out, start=0, end=None):
    cfg = PRESETS[kind]
    os.makedirs(out, exist_ok=True)
    end = n if end is None else end
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path="/usr/bin/google-chrome",
                                    args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        ctx = await b.new_context(viewport=cfg["viewport"], device_scale_factor=cfg["scale"])
        pg = await ctx.new_page()
        await pg.goto(os.environ.get("HERO_URL", "http://localhost:3100") + "/?heroCapture=1", wait_until="networkidle", timeout=120000)
        await pg.add_style_tag(content=HIDE)
        await pg.wait_for_function("window.__pvsProgress !== undefined", timeout=60000)
        await pg.wait_for_timeout(9000)  # textures + first frames
        canvas = pg.locator("[data-hero-canvas]")
        for i in range(start, end):
            v = i / (n - 1)
            await pg.evaluate(f"window.__pvsProgress.value = {v}")
            # let the scene settle: a few animation frames (cloth, camera, lights)
            await pg.evaluate("new Promise(r => { const SETTLE = " + str(int(os.environ.get("SETTLE", "4"))) + "; let k = 0; const f = () => (++k > SETTLE ? r() : requestAnimationFrame(f)); requestAnimationFrame(f); })")
            await canvas.screenshot(path=f"{out}/{i:04d}.jpg", type="jpeg", quality=92)
            if i % 20 == 0:
                print(kind, i, flush=True)
        await b.close()

if __name__ == "__main__":
    a = sys.argv
    asyncio.run(main(a[1], int(a[2]), a[3], *(int(x) for x in a[4:6])))
