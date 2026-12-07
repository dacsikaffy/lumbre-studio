#!/usr/bin/env bash
# KTH-ComicTest audio: FILE 003 narration 316.55–369.7 s, the same beds as the episode (mystery-sax, crypto, mystery-sax),
# levelled like scripts/kothon-mix.mjs (-27 LUFS beds, sidechain duck), page-flip + cup SFX, mastered to -14 LUFS / -1 dBTP.
set -euo pipefail
A=public/kothon/audio
ffmpeg -y -loglevel error \
  -ss 316.55 -t 53.15 -i public/kothon/ep03.mp3 \
  -i $A/music/mystery-sax.mp3 \
  -ss 60 -i $A/music/crypto.mp3 \
  -ss 30 -i $A/music/mystery-sax.mp3 \
  -i $A/sfx/page-flip-01a.mp3 \
  -i $A/sfx/coffee-cup-1.mp3 \
  -filter_complex "
[0:a]aformat=sample_rates=48000:channel_layouts=stereo,apad=pad_dur=1,atrim=0:53.15,asplit[voice][key];
[1:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:34,volume=-15dB,afade=t=in:d=0.6,afade=t=out:st=32.6:d=1.4[m1];
[2:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:12.6,volume=-10.3dB,afade=t=in:d=1,afade=t=out:st=11.2:d=1.4,adelay=32600:all=1[m2];
[3:a]aformat=sample_rates=48000:channel_layouts=stereo,atrim=0:10,volume=-15.4dB,afade=t=in:d=1,afade=t=out:st=7.6:d=2.2,adelay=43800:all=1[m3];
[m1][m2][m3]amix=inputs=3:normalize=0:duration=longest[mraw];
[mraw][key]sidechaincompress=threshold=0.02:ratio=5:attack=40:release=600:makeup=1[music];
[4:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=0.5dB,adelay=32450:all=1[s1];
[5:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=-9.7dB,atrim=0:1.5,adelay=17950:all=1[s2];
[voice][music][s1][s2]amix=inputs=4:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.84:level=false,aresample=48000[out]" \
  -map "[out]" -c:a pcm_s16le public/kothon/comic/test-mix.wav
echo done
