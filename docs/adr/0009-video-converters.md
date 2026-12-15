# ADR 0009: Video converters (mediabunny, browser-native)

Status: accepted (owner chose "browser-native first" on 16 Dec 2026)

## Context
Rows 56-70 of the owner's list are 15 video conversions. Converting video in a browser needs either FFmpeg compiled to WebAssembly (about 30 MB, and the common builds are GPL) or the browser's own decoders and encoders (WebCodecs).

## Decision
Use `mediabunny` 1.66.8 (MPL-2.0), exact version, installed with `--ignore-scripts`; `npm audit` shows 0 vulnerabilities. It has no runtime dependencies. It reads and writes MP4, MOV, WebM, MKV and MPEG-TS and uses the browser's WebCodecs for any re-encoding. Where the pictures and sound already fit the new container they are copied without re-encoding.

- Loaded with a dynamic `import()` only when a conversion starts. No other page is affected.
- GIF output uses our own encoder (`lib/video/gif.ts`): exact colours when 256 or fewer, otherwise median-cut, only changed areas stored per frame. It was checked against Pillow's decoder.
- No `eval`, no workers: the content security policy is unchanged.
- Input limit 800 MB (the result is held in memory).

## Built (9 of 15)
MOV to MP4, MP4 to MOV, MKV to MP4, MP4 to WebM, WebM to MP4, 3GP to MP4, MTS to MP4, MP4 to GIF, MOV to GIF.

## Not built here (6 of 15) and why (built later, see ADR 0010)
AVI to MP4, WMV to MP4, FLV to MP4, MPEG to MP4, MP4 to AVI, MKV to AVI: mediabunny cannot read or write AVI, WMV, FLV or MPEG program streams, and browsers cannot decode their usual codecs (MPEG-4 Part 2, WMV, Sorenson). These need FFmpeg WebAssembly. That is a separate decision about size and GPL licensing, to be taken by the owner.

## Consequences
- What works depends on the visitor's browser (codec support differs). Pages say so, and a file the browser cannot decode gets a clear message.
- Audio the new container allows is copied as it is (for example Dolby AC-3 from MTS into MP4, which Chrome cannot play but Safari and VLC can). Audio that cannot be copied or re-encoded (for example AMR from old 3GP files, if the browser has no encoder) is dropped and the page says so.
- Tests use small real videos made with FFmpeg (`web/e2e/fixtures/video`, about 200 KB in all) and the outputs were checked with ffprobe and ffmpeg.
