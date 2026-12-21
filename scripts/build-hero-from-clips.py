"""
Build the scroll-scrubbed hero frames from real video clips + stills (e.g. made in Google Flow).

  python scripts/build-hero-from-clips.py <source_dir> <out_root>

Each hero scene (sceneConfig.ts SCENES) gets one source; frames are sampled evenly across the
clip, upscaled to 1920x1080 (Lanczos + light sharpen), the generator's corner watermark is
painted out, and neighbouring scenes cross-fade. Stills get a slow push-in (Ken Burns).
Writes <out_root>/desktop/NNNN.webp (16:9) and <out_root>/mobile/NNNN.webp (portrait crop).
Swap a source in SOURCES and re-run to replace a shot.
"""
import glob, os, subprocess, sys, tempfile
import cv2
import numpy as np
from PIL import Image, ImageFilter

W, H = 1920, 1080
TOTAL = 180
MOBILE_TOTAL = 120
MOBILE_W, MOBILE_H = 720, 1280

# scene → (kind, file glob, start, end) ; start/end = part of the clip to use (0..1)
SOURCES = [
    ("loom", 0.15, "video", "*Wooden_handloom_rotating*", 0.0, 1.0),
    ("threads", 0.10, "video", "*Camera_gliding_along_loom_threads*", 0.0, 1.0),
    ("weaving", 0.15, "video", "*Jacquard_loom_operating*", 0.0, 1.0),  # swap for a no-hands weaving clip
    ("saree", 0.20, "video", "*Silk_saree_unrolling*", 0.0, 1.0),
    ("brand", 0.12, "video", "*Saree_hanging_in_studio*", 0.0, 1.0),
    ("packaging-a", 0.09, "image", "23030035-image.png", 0, 0),  # saree laid flat
    ("packaging-b", 0.12, "image", "750e1682-image.png", 0, 0),  # folded saree in the box
    ("final", 0.07, "image", "44deb25f-image.png", 0, 0),  # bag
]
FADE = 6  # frames of cross-fade between scenes


def clean_watermark(im: Image.Image) -> Image.Image:
    """Inpaint the generator's sparkle (bottom-right) from the pixels around it."""
    a = cv2.cvtColor(np.asarray(im), cv2.COLOR_RGB2BGR)
    h, w = a.shape[:2]
    cx, cy = w * 0.906, h * 0.833
    rx, ry = w * 0.026, h * 0.047  # a little bigger than the star
    star = np.array(
        [[cx, cy - ry], [cx + rx * 0.28, cy - ry * 0.28], [cx + rx, cy], [cx + rx * 0.28, cy + ry * 0.28],
         [cx, cy + ry], [cx - rx * 0.28, cy + ry * 0.28], [cx - rx, cy], [cx - rx * 0.28, cy - ry * 0.28]],
        dtype=np.int32,
    )
    mask = np.zeros((h, w), np.uint8)
    cv2.fillPoly(mask, [star], 255)
    mask = cv2.dilate(mask, np.ones((5, 5), np.uint8), iterations=2)
    a = cv2.inpaint(a, mask, 7, cv2.INPAINT_TELEA)
    # soften the video grain a little (cleaner picture, much smaller files)
    a = cv2.bilateralFilter(a, 5, 18, 5)
    return Image.fromarray(cv2.cvtColor(a, cv2.COLOR_BGR2RGB))


def video_frames(path, n, a, b):
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, f"{d}/%04d.png"], check=True)
        src = sorted(glob.glob(f"{d}/*.png"))
        lo, hi = int(a * (len(src) - 1)), int(b * (len(src) - 1))
        out = []
        for k in range(n):
            i = lo + round((hi - lo) * k / max(1, n - 1))
            im = Image.open(src[i]).convert("RGB")
            out.append(finish(clean_watermark(im)))
        return out


def still_frames(path, n):
    base = clean_watermark(Image.open(path).convert("RGB"))
    base = base.resize((W, round(W * base.height / base.width)), Image.LANCZOS)
    out = []
    for k in range(n):
        z = 1.0 + 0.1 * k / max(1, n - 1)  # slow push-in
        cw, ch = W / z, H / z
        cx, cy = base.width / 2, base.height / 2
        out.append(base.crop((int(cx - cw / 2), int(cy - ch / 2), int(cx + cw / 2), int(cy + ch / 2))).resize((W, H), Image.LANCZOS))
    return out


def finish(im):
    im = im.resize((W, H), Image.LANCZOS)
    return im.filter(ImageFilter.UnsharpMask(radius=1.6, percent=70, threshold=2))


def main(src_dir, out_root):
    counts = [round(TOTAL * s[1]) for s in SOURCES]
    counts[-1] += TOTAL - sum(counts)
    scenes = []
    for (name, _, kind, pat, a, b), n in zip(SOURCES, counts):
        path = sorted(glob.glob(os.path.join(src_dir, pat)))[0]
        print(name, n, os.path.basename(path), flush=True)
        scenes.append(video_frames(path, n + FADE, a, b) if kind == "video" else still_frames(path, n + FADE))
    # stitch with cross-fades: each scene's extra FADE frames overlap the next scene's start
    frames = []
    for si, fr in enumerate(scenes):
        body = fr[: len(fr) - FADE] if si < len(scenes) - 1 else fr[: counts[si]]
        if si > 0:
            prev_tail = scenes[si - 1][-FADE:]
            body = [Image.blend(prev_tail[k], body[k], (k + 1) / (FADE + 1)) if k < FADE else body[k] for k in range(len(body))]
        frames.extend(body)
    frames = frames[:TOTAL]
    os.makedirs(f"{out_root}/desktop", exist_ok=True)
    os.makedirs(f"{out_root}/mobile", exist_ok=True)
    for i, im in enumerate(frames):
        im.save(f"{out_root}/desktop/{i:04d}.webp", "WEBP", quality=60, method=5)
    for j in range(MOBILE_TOTAL):
        im = frames[round(j * (len(frames) - 1) / (MOBILE_TOTAL - 1))]
        cw = round(H * MOBILE_W / MOBILE_H)
        x = (W - cw) // 2
        im.crop((x, 0, x + cw, H)).resize((MOBILE_W, MOBILE_H), Image.LANCZOS).save(f"{out_root}/mobile/{j:04d}.webp", "WEBP", quality=60, method=5)
    print("frames:", len(frames), flush=True)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
