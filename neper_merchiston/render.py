import sys, subprocess, os
from playwright.sync_api import sync_playwright

D = os.path.dirname(os.path.abspath(__file__))
FPS, DUR = 30, 18.0
mode = sys.argv[1] if len(sys.argv) > 1 else "stills"

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={"width": 1920, "height": 1080})
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto("file://" + D + "/calculs.html")
    pg.wait_for_timeout(300)
    if mode == "stills":
        ts = [float(x) for x in sys.argv[2:]]
        for t in ts:
            pg.evaluate(f"render({t})")
            pg.screenshot(path=f"{D}/still_{t}.png")
    else:
        tmp = f"{D}/scene_calculs.tmp.mp4"
        ff = subprocess.Popen(["ffmpeg", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", str(FPS),
                               "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
                               "-pix_fmt", "yuv420p", "-r", str(FPS), tmp], stdin=subprocess.PIPE)
        for i in range(int(FPS * DUR)):
            pg.evaluate(f"render({i / FPS})")
            ff.stdin.write(pg.screenshot(type="jpeg", quality=92))
        ff.stdin.close()
        if ff.wait() == 0:
            os.replace(tmp, f"{D}/scene_calculs.mp4")
    print("errors:", errs)
    b.close()
