import subprocess, os
from playwright.sync_api import sync_playwright
D=os.path.dirname(os.path.abspath(__file__)); FPS=30; N=40*FPS
tmp=f'{D}/scene_ext.tmp.mp4'
ff=subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','image2pipe','-framerate',str(FPS),'-c:v','mjpeg','-i','-','-c:v','libx264','-preset','veryfast','-crf','18','-pix_fmt','yuv420p','-r',str(FPS),tmp],stdin=subprocess.PIPE)
with sync_playwright() as p:
    b=p.chromium.launch(); pg=b.new_page(viewport={'width':1920,'height':1080})
    pg.goto('file://'+D+'/scene.html'); pg.wait_for_timeout(500)
    for i in range(N):
        pg.evaluate(f'render({i/FPS})'); ff.stdin.write(pg.screenshot(type='jpeg',quality=92))
    b.close()
ff.stdin.close()
if ff.wait()==0: os.replace(tmp,f'{D}/scene_ext.mp4')
print('done')
