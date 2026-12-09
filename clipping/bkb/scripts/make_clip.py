#!/usr/bin/env python3
"""Render one vertical 9:16 BKB clip from a JSON spec.

  python3 scripts/make_clip.py clips/<name>.json

Spec fields (times are in SOURCE seconds):
  src         input video (16:9 broadcast or 9:16 phone footage)
  segments    [{in, out, speed?=1, zoom?=1, impact?=<src sec>, tag?, captions?=true}]
  hook        [{until: <output sec>, text: "LINE ONE\\NLINE TWO"}]   (top text, \\N = new line,
              {y}word{/y} = yellow)
  lower       fighter line under the video, e.g. "SHARIF RAHMAN vs WILLIAMS"
  event       event line, e.g. "BKB 62 · LOS ANGELES"
  cta         end text (shown the last cta_secs seconds in place of the hook)
  fix         {"WRONG": "RIGHT"} word fixes for auto captions (uppercase)
  segment src  optional per-segment source (mix files in one clip)
  layout      "wide" (16:9 source, default) or "full" (source already vertical)
"""
import json, os, re, subprocess, sys

SCRIPT_ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO = os.path.dirname(os.path.dirname(SCRIPT_ROOT))
ROOT = os.environ.get("CLIP_ROOT", SCRIPT_ROOT)   # project folder with footage/, clips/, out/
WHISPER = os.environ.get("WHISPER_CLI", os.path.join(REPO, "tools/whisper/build/bin/whisper-cli"))
MODEL = os.path.join(REPO, "tools/whisper/models/ggml-small.bin")
FONTS = os.path.join(SCRIPT_ROOT, "fonts")
FPS = 30
W, H = 1080, 1920
VID_Y, VID_H = 540, 840          # where the 16:9 footage sits in the vertical frame


def run(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.stderr.write(r.stderr[-3000:])
        raise SystemExit(f"command failed: {' '.join(cmd[:6])} ...")
    return r.stdout


def transcribe(src, work):
    js = os.path.join(work, "words.json")
    if not os.path.exists(js):
        wav = os.path.join(work, "a.wav")
        run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ar", "16000", "-ac", "1", wav])
        run([WHISPER, "-m", MODEL, "-f", wav, "-l", "en", "-ml", "1", "-oj", "-of", js[:-5], "-np"])
    words = []
    for s in json.load(open(js))["transcription"]:
        t = s["text"]
        a, b = s["offsets"]["from"] / 1000, s["offsets"]["to"] / 1000
        if not t.strip():
            continue
        if words and (not t.startswith(" ") or re.fullmatch(r"\s*[.,!?']\S*", t)):
            words[-1]["w"] += t.strip(); words[-1]["b"] = b
        else:
            words.append({"w": t.strip(), "a": a, "b": b})
    return words


def seg_video_filter(s, CW=1920, CH=1080):
    sp = s.get("speed", 1.0); z = s.get("zoom", 1.0)
    if s.get("fit"):   # landscape footage inside a vertical clip: blurred fill + fitted video
        fit = (f"split[fa][fb];[fa]scale={CW}:{CH}:force_original_aspect_ratio=increase,crop={CW}:{CH},"
               f"boxblur=30:2,eq=brightness=-0.28:saturation=1.2[fbg];[fb]scale={CW}:-2[ffg];"
               f"[fbg][ffg]overlay=0:(H-h)/2")
        f = [fit, f"fps={FPS}",
             f"setpts=(PTS-STARTPTS)/{sp}"]
    else:
        f = [f"fps={FPS}", f"scale={CW}:{CH}:force_original_aspect_ratio=increase", f"crop={CW}:{CH}",
         f"setpts=(PTS-STARTPTS)/{sp}"]
    if "impact" in s:
        T = (s["impact"] - s["in"]) / sp
        zexpr = f"({z}+0.28*exp(-pow((t-{T:.3f})/0.22,2)))"
        f += [f"scale=w='trunc({CW}*{zexpr}/2)*2':h=-2:eval=frame",
              f"crop={CW}:{CH}:x='(iw-{CW})/2+14*sin(90*t)*exp(-pow((t-{T:.3f})/0.15,2))':"
              f"y='(ih-{CH})/2+10*cos(80*t)*exp(-pow((t-{T:.3f})/0.15,2))'",
              f"drawbox=c=white@0.55:t=fill:enable='between(t,{T:.3f},{T+0.07:.3f})'"]
    elif z != 1.0:
        f += [f"scale=trunc({CW}*{z}/2)*2:-2", f"crop={CW}:{CH}"]
    return ",".join(f)


def atempo(sp):
    parts = []
    while sp < 0.5:
        parts.append("atempo=0.5"); sp /= 0.5
    parts.append(f"atempo={sp:.4f}")
    return ",".join(parts)


def ass_time(t):
    t = max(0, t); h = int(t // 3600); m = int(t % 3600 // 60); s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def yel(text):
    return text.replace("{y}", r"{\c&H00C8FF&}").replace("{/y}", r"{\c&HFFFFFF&}")


def build_ass(spec, segs_map, total, words, path):
    st = [
        "Hook,Anton,118,&H00FFFFFF,&H00000000,&H00000000,&H64000000,0,0,0,0,100,100,1,0,1,7,0,8,40,40,250,1",
        "Lower,Anton,66,&H00FFFFFF,&H00000000,&H001A1AD8,&H001A1AD8,0,0,0,0,100,100,1,0,3,10,0,8,40,40,1405,1",
        "Event,Anton,52,&H0000C8FF,&H00000000,&H00000000,&H00000000,0,0,0,0,100,100,3,0,1,4,0,8,40,40,1505,1",
        "Cap,Anton,86,&H00FFFFFF,&H00000000,&H00000000,&H96000000,0,0,0,0,100,100,1,0,1,6,2,8,60,60,1610,1",
        "Tag,Anton,50,&H00FFFFFF,&H00000000,&H001A1AD8,&H001A1AD8,0,0,0,0,100,100,2,0,3,8,0,7,0,0,0,1",
    ]
    ev = []
    cta_s = spec.get("cta_secs", 3.0)
    cta_t = total - cta_s if spec.get("cta") else total
    prev = 0.0
    for h in spec.get("hook", []):
        end = min(h["until"], cta_t)
        if end > prev:
            ev.append(("Hook", prev, end, r"{\fad(0,80)}" + yel(h["text"])))
        prev = end
    if spec.get("cta"):
        ev.append(("Hook", cta_t, total, r"{\fad(120,0)}" + yel(spec["cta"])))
    if spec.get("lower"):
        ev.append(("Lower", 0, total, spec["lower"]))
    if spec.get("event"):
        ev.append(("Event", 0, total, spec["event"]))
    for o0, o1, s in segs_map:
        if s.get("tag"):
            ev.append(("Tag", o0, o1, r"{\pos(40,%d)}" % (VID_Y + 30) + f" {s['tag']} "))
    # captions: words whose start falls in a captioned segment, mapped to output time
    fix = {k.upper(): v for k, v in spec.get("fix", {}).items()}
    mapped = []
    for o0, o1, s in segs_map:
        if not s.get("captions", True):
            continue
        sp = s.get("speed", 1.0)
        for w in s["_words"]:
            if max(s["in"], s.get("cap_from", 0)) <= w["a"] < min(s["out"], s.get("cap_until", 1e9)):
                a = o0 + (w["a"] - s["in"]) / sp
                b = min(o1, o0 + (w["b"] - s["in"]) / sp)
                if spec.get("cta") and a >= cta_t:
                    continue
                txt = re.sub(r"[^\w'@&-]", "", w["w"].upper()).strip("-")
                txt = fix.get(txt, txt)
                if txt and not re.fullmatch(r"(ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN)", txt) or spec.get("keep_counts"):
                    mapped.append([a, max(b, a + 0.12), txt, w["w"][-1] in ".,!?"])
    chunks, cur = [], []
    for i, w in enumerate(mapped):
        if cur and (len(cur) >= 3 or w[0] - cur[-1][1] > 0.45):
            chunks.append(cur); cur = []
        cur.append(w)
        if w[3]:
            chunks.append(cur); cur = []
    if cur:
        chunks.append(cur)
    for ci, c in enumerate(chunks):
        end_c = c[-1][1] + 0.25
        if ci + 1 < len(chunks):
            end_c = min(end_c, chunks[ci + 1][0][0])
        for j, w in enumerate(c):
            a = w[0]; b = c[j + 1][0] if j + 1 < len(c) else end_c
            line = " ".join((r"{\c&H00C8FF&\fscx108\fscy108}" + x[2] + r"{\c&HFFFFFF&\fscx100\fscy100}") if k == j else x[2]
                            for k, x in enumerate(c))
            ev.append(("Cap", a, b, line))
    with open(path, "w") as f:
        f.write("[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 0\n\n"
                "[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, "
                "Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, "
                "Alignment, MarginL, MarginR, MarginV, Encoding\n")
        if spec.get("layout") == "full":
            st = [x.replace(",1405,1", ",1660,1").replace(",1505,1", ",1760,1").replace(",1610,1", ",1480,1") for x in st]
        for s in st:
            f.write("Style: " + s + "\n")
        f.write("\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n")
        for sty, a, b, t in ev:
            f.write(f"Dialogue: 0,{ass_time(a)},{ass_time(b)},{sty},,0,0,0,,{t}\n")


def main(spec_path):
    spec = json.load(open(spec_path))
    name = os.path.splitext(os.path.basename(spec_path))[0]
    src = os.path.join(ROOT, spec["src"])
    work = os.path.join(ROOT, "work", name); os.makedirs(work, exist_ok=True)
    out_dir = os.path.join(ROOT, "out"); os.makedirs(out_dir, exist_ok=True)
    full = spec.get("layout") == "full"
    CW, CH = (1080, 1920) if full else (1920, 1080)
    wcache = {}
    def words_for(path):
        if path not in wcache:
            txdir = os.path.join(ROOT, "work", "tx_" + re.sub(r"\W", "_", os.path.basename(path)))
            os.makedirs(txdir, exist_ok=True)
            wcache[path] = transcribe(path, txdir)
        return wcache[path]

    parts, segs_map, t = [], [], 0.0
    for i, s in enumerate(spec["segments"]):
        sp = s.get("speed", 1.0)
        p = os.path.join(work, f"seg{i}.mp4")
        ssrc = os.path.join(ROOT, s["src"]) if s.get("src") else src
        s["_words"] = words_for(ssrc) if s.get("captions", True) else []
        run(["ffmpeg", "-v", "error", "-y", "-ss", str(s["in"]), "-to", str(s["out"]), "-i", ssrc,
             "-vf", seg_video_filter(s, CW, CH), "-af", f"aresample=48000,{atempo(sp)},asetpts=PTS-STARTPTS",
             "-c:v", "libx264", "-preset", "veryfast", "-crf", "16", "-pix_fmt", "yuv420p",
             "-c:a", "pcm_s16le", "-ac", "2", p.replace(".mp4", ".mov")])
        p = p.replace(".mp4", ".mov")
        d = float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p]))
        parts.append(p); segs_map.append((t, t + d, s)); t += d
    total = t
    lst = os.path.join(work, "list.txt")
    open(lst, "w").write("".join(f"file '{p}'\n" for p in parts))
    joined = os.path.join(work, "joined.mov")
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", joined])

    ass = os.path.join(work, "text.ass")
    build_ass(spec, segs_map, total, None, ass)
    if spec.get("layout", "wide") == "wide":
        vf = (f"[0:v]split[a][b];"
              f"[a]scale=-2:{H},crop={W}:{H},boxblur=30:2,eq=brightness=-0.28:saturation=1.2[bg];"
              f"[b]scale=-2:{VID_H},crop={W}:{VID_H}[fg];"
              f"[bg][fg]overlay=0:{VID_Y},ass={ass}:fontsdir={FONTS}[v]")
    else:
        vf = f"[0:v]scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H},ass={ass}:fontsdir={FONTS}[v]"
    out = os.path.join(out_dir, name + ".mp4")
    run(["ffmpeg", "-v", "error", "-y", "-i", joined, "-filter_complex", vf, "-map", "[v]", "-map", "0:a",
         "-af", "loudnorm=I=-14:TP=-1:LRA=11,aresample=48000",
         "-c:v", "libx264", "-preset", "medium", "-crf", "19", "-pix_fmt", "yuv420p", "-r", str(FPS),
         "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out])
    print(f"{out}  {total:.1f}s")


if __name__ == "__main__":
    main(sys.argv[1])
