"""Makes the two test videos in tests/media. Everything in them is invented for the tests.
Needs Windows, ffmpeg, Microsoft Edge, and: pip install pillow edge-tts
Run: python tests/make-media.py          (or add: bangla, story)"""
import os, subprocess, sys, tempfile, time
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent / "media"
FF = ["ffmpeg", "-v", "error", "-y"]

# caption as drawn (five are misspelled on purpose), and the sentence spoken
BANGLA = [("দোকানটা আজ বন্দ", "আজ সকালে দোকানটা বন্ধ ছিল, কারণ রহিম চাচা অসুস্থ।"), ("একটা পুরনো চিঠি", "টেবিলের ওপর একটা পুরনো চিঠি পড়ে ছিল।"),
    ("চিঠিতে তিনটা প্রস্ন", "চিঠিতে লেখা ছিল তিনটা প্রশ্ন, আর একটা ঠিকানা।"), ("ঠিকানাটা খুলনার", "ঠিকানাটা ছিল খুলনার এক স্কুলের।"),
    ("মেয়েটা অপেক্ষা করচে", "মেয়েটা এখনো বারান্দায় বসে অপেক্ষা করছে।"), ("বৃষ্টি থামল না", "সেদিন সারা রাত বৃষ্টি থামল না।"),
    ("সবাই তাকে ভূলে গেছে", "সবাই তাকে ভুলে গেছে, শুধু রহিম চাচা ভোলেননি।"), ("শেষ কথাটা সত্যী", "শেষ কথাটা সত্যি, ভালোবাসা দেরি করে, কিন্তু হারায় না।")]

# title, text on the sign, and the sentence spoken
STORY = [("Mina opens a tea stall","Sign on stall: STALL 47","Mina opens her tea stall near the river. Her grandfather gave her a brass kettle."),
    ("First morning","Price board: tea 12 taka","On the first morning only four customers come."),
    ("A rainy day","Clock on wall: 6:40","It rains. A student named Rafi forgets his blue umbrella at the stall."),
    ("The notebook","Notebook page: DEBT 850","Mina writes her debt in a notebook. She owes the money to her uncle Karim."),
    ("A new recipe","Jar label: CARDAMOM","She tries a new recipe, and the secret is a little orange peel."),
    ("Word spreads","Counter: 31 cups","By the second week more people come after evening prayer."),
    ("A problem","Broken part: VALVE B","The gas stove breaks. The repair man asks for three days."),
    ("Working by fire","Wood bundle: 5 kg","Mina cooks on a wood fire and people like the smoky taste."),
    ("Rafi returns","Bag tag: ROOM 208","Rafi comes back for his umbrella and offers to draw a menu."),
    ("The menu","Menu item 3: LEMON TEA","The drawn menu makes children laugh because the kettle has a face."),
    ("A big order","Order slip: 120 cups","A wedding family orders tea for Friday night."),
    ("Not enough cups","Shelf: 45 cups","Mina does not have enough cups, so she borrows from the school."),
    ("Friday night","Banner: SHILA AND TANVIR","At the wedding the brass kettle leaks, and Rafi fixes it with candle wax."),
    ("Payment","Envelope: 2400 taka","The family pays, and the bride asks for the recipe. Mina refuses politely."),
    ("Uncle Karim","Receipt number: R-619","Mina pays back her uncle, but he returns half as a gift."),
    ("A rival","Rival sign: TEA 9 TAKA","A rival stall opens across the road with a lower price."),
    ("Mina's answer","Board: FREE BISCUIT TUESDAY","Mina does not cut her price. She gives something free once a week."),
    ("The storm","Radio: SIGNAL 4","A storm comes and the rival's roof is damaged. Mina lends him her wood."),
    ("Two stalls","Shared sign: RIVER TEA","They decide to work together under one name."),
    ("One year later","Photo date: 14 MARCH","A year later the brass kettle hangs on the wall and Rafi teaches art.")]

def join(parts, target):
    Path("list.txt").write_text("".join(f"file '{p}'\n" for p in parts))
    subprocess.run([*FF, "-f", "concat", "-safe", "0", "-i", "list.txt", "-c", "copy", str(target)], check=True)

def bangla():
    edge = next(p for p in (r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe", r"C:\Program Files\Microsoft\Edge\Application\msedge.exe") if os.path.exists(p))
    here = Path.cwd()
    for i, (caption, speech) in enumerate(BANGLA):
        Path(f"b{i}.html").write_text(f"<meta charset=utf-8><body style='margin:0;background:#243b53;color:#fff;font:700 40px Nirmala UI;display:grid;place-items:center;height:854px;width:480px;text-align:center'><div style='padding:20px'>{caption}</div>", encoding="utf-8")
        subprocess.run([edge, "--headless=new", "--disable-gpu", "--hide-scrollbars", f"--user-data-dir={here / 'profile'}", "--window-size=480,854", f"--screenshot={here / f'b{i}.png'}", (here / f"b{i}.html").as_uri()], capture_output=True, timeout=40)
        for _ in range(5):  # the free voice service sometimes fails once
            if Path(f"b{i}.mp3").exists() and Path(f"b{i}.mp3").stat().st_size > 3000: break
            subprocess.run([sys.executable, "-m", "edge_tts", "--voice", "bn-IN-BashkarNeural", "--text", speech, "--write-media", f"b{i}.mp3"], capture_output=True, timeout=40); time.sleep(1)
        subprocess.run([*FF, "-loop", "1", "-framerate", "5", "-t", "7", "-i", f"b{i}.png", "-i", f"b{i}.mp3", "-af", "apad", "-t", "7", "-vf", "scale=480:854", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "24", "-pix_fmt", "yuv420p", "-c:a", "aac", "-ar", "24000", "-ac", "1", f"b{i}.mp4"], check=True)
    join([f"b{i}.mp4" for i in range(len(BANGLA))], OUT / "bangla.mp4")

def story():
    big, small = ImageFont.truetype("arialbd.ttf", 48), ImageFont.truetype("arial.ttf", 26)
    for i, (title, sign, speech) in enumerate(STORY):
        im = Image.new("RGB", (854, 480), ["#243b53", "#5b2333", "#1f4d3a", "#4a3f12", "#3a2a5c"][i % 5]); d = ImageDraw.Draw(im)
        d.text((60, 70), title, font=big, fill="white"); d.rounded_rectangle((60, 300, 520, 370), 8, fill="#eeeeee"); d.text((80, 318), sign, font=small, fill="#111111"); im.save(f"s{i:02}.png")
        Path(f"t{i:02}.txt").write_text(speech)
    subprocess.run(["powershell", "-NoProfile", "-Command", "$ErrorActionPreference = 'Stop'; Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; Get-ChildItem t*.txt | % { $s.SetOutputToWaveFile(($_.FullName -replace 'txt$', 'wav')); $s.Speak((Get-Content $_.FullName -Raw)) }; $s.Dispose()"], check=True)
    for i in range(len(STORY)):
        subprocess.run([*FF, "-loop", "1", "-framerate", "5", "-t", "30", "-i", f"s{i:02}.png", "-i", f"t{i:02}.wav", "-af", "adelay=2000:all=1,apad", "-t", "30", "-c:v", "libx264", "-preset", "ultrafast", "-crf", "28", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "48k", "-ar", "24000", "-ac", "1", f"s{i:02}.mp4"], check=True)
    join([f"s{i:02}.mp4" for i in range(len(STORY))], OUT / "story10.mp4")

if __name__ == "__main__":
    OUT.mkdir(exist_ok=True)
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:
        os.chdir(tmp)
        try:
            for name in sys.argv[1:] or ["bangla", "story"]: {"bangla": bangla, "story": story}[name]()
        finally: os.chdir(OUT)
    print("Made", *(f"{p.name} ({p.stat().st_size // 1024} KB)" for p in sorted(OUT.glob("*.mp4"))))
