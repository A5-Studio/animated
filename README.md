# animated

Short explainer animations, built as time-driven HTML pages and rendered to video.

## Push notifications on Android (Reels, 1080×1920, 60s)

`push-notification-android/push-notification-android.mp4` walks through how a push notification reaches an Android phone:

1. **Get a token**: the Firebase SDK registers the app with FCM and receives a registration token.
2. **Send it to your server**: the app uploads the token, and the backend stores it with the user's account.
3. **Server asks FCM**: the backend calls the FCM HTTP v1 API with the token and the message.
4. **FCM delivers it**: this goes over the single connection Google Play services keeps open for all apps. If the phone is offline, FCM queues the message until it reconnects.
5. **Android shows it**: in the background it goes straight to the notification tray. In the foreground it goes to `onMessageReceived()`. On Android 13+ the user must allow the `POST_NOTIFICATIONS` permission.

### Preview / re-render

- Open `push-notification-android/index.html` in a browser to watch it live. Click to pause, and use ←/→ to seek.
- Re-render the MP4 (needs ffmpeg with libx264 on `PATH`, or set `FFMPEG=/path/to/ffmpeg`):

```sh
npm install
python3 scripts/soundtrack.py push-notification-android/soundtrack.wav   # optional: regenerate audio
npm run render
```

`scripts/snapshots.mjs` grabs still frames at given times for quick review.

## Push notification untuk orang awam: Bahasa Indonesia (Remotion, Reels 1080×1920, 67s)

`push-notification-id/push-notification-id.mp4` retells the same story for non-technical viewers, in Bahasa Indonesia and a neobrutalist style. It uses a letter-and-post-office analogy:

| Analogi | Aslinya |
|---|---|
| Rumah | HP kamu |
| Toko (pengirim) | server aplikasi |
| Kantor Pos | Google FCM |
| Alamat | token |
| Jalur khusus kurir | koneksi Google Play services |

It is built with [Remotion](https://www.remotion.dev/). Scenes live in `push-notification-id/src/scenes.tsx`, and timing is set in `src/theme.ts`.

```sh
cd push-notification-id
npm install
npm run studio                                         # live preview / scrub
python3 scripts/soundtrack.py public/soundtrack.wav    # optional: regenerate audio
npm run render                                         # add --browser-executable=<chrome> if Remotion can't download one
```

## Faqihpedia · Anak Penasaran, hari ke-27 (Remotion, Reels 1080×1920, 88.5s)

`faqihpedia-27/faqihpedia-27.mp4` takes a talking-head clip and adds neobrutalist illustrations in the same style as `push-notification-id`. The clip is cut right before the outro ("Itu aja video ke-27…").

The single video layer morphs between three layouts. The schedule is `LAYOUT` in `src/theme.ts`:

| Layout | What you see |
|---|---|
| `full` | talking head fills the frame, with stickers above the face |
| `split` | illustration on top, cropped talking head on the bottom |
| `anim` | illustration only; the voice keeps playing with our own captions |

Scenes are in `src/scenes.tsx`. Each one is timed to the transcript in absolute seconds. Subtle sound effects (`src/sfx.tsx`) sit on the same cue times; the sounds come from `scripts/sfx.py`.

```sh
cd faqihpedia-27
npm install
cp <original clip>.mp4 public/source.mp4    # not committed; trimmed to 0–89.5s is enough
python3 scripts/sfx.py public/sfx            # optional: regenerate sound effects
npm run render -- --browser-executable=<chrome-headless-shell>
```

## Faqihpedia · Yang Penting Ngomong #22 (Remotion, Reels 1080×1920, 72.8s)

`faqihpedia-22/faqihpedia-22.mp4` is built the same way as `faqihpedia-27` (same layout engine, palette and sound effects). The topic is "pengalaman kerja ≠ durasi kerja", a line from the GJLS podcast with Anies Baswedan. The clip is cut right before the outro ("Mungkin itu saja video ke-22…" at 73.0s).

| Time | Layout | Scene |
|---|---|---|
| 3.3–12.0 | `anim` | source: GJLS thumbnail (`public/gjls.jpg`) + the quote |
| 16.0–27.4 | `split` | years on the job, still confused |
| 27.4–40.6 | `anim` | the sharp one: dropped into a new field, gets A to Z |
| 45.8–51.3 | `anim` | years go up, learning stays at zero |
| 51.3–63.3 | `split` | learn as much as you can |
| 63.3–end | `anim` | same years, more learned |

```sh
cd faqihpedia-22
npm install
cp <original clip>.mp4 public/source.mp4    # not committed; trimmed to 0–73.5s is enough
npm run render -- --browser-executable=<chrome-headless-shell>
```

## Weekly meeting, tapi tim marketing-mu isinya AI semua (Remotion, Reels 1080×1920, 86s)

`weekly-meeting-ai/weekly-meeting-ai.mp4` is a skit in a video-call UI. You (the talking head) run the weekly meeting, and the four teammates are AI tiles: Claude (Sosmed), Claude (Copywriter), ChatGPT (Desainer) and Claude (Performance, which never answers because its limit is used up).

The AI voices are made with [OmniVoice](https://huggingface.co/k2-fsa/OmniVoice) (`pip install omnivoice`). Each role starts from one voice-design line (`public/voices/ref_*.wav`), and the other lines of that role are voice-cloned from it so the voice stays the same:

| Role | OmniVoice design | Lines |
|---|---|---|
| Sosmed | female, young adult, high pitch | S1–S3 |
| Copywriter | female, middle-aged, moderate pitch | C1–C3 |
| Desainer | male, young adult, very low pitch | D1–D2 |

`scripts/build_source.py` prepares the clip. It converts the iPhone HLG footage to SDR. Where an AI line is longer than the pause the user left, it stretches that pause by playing the "listening" frames back and forth. It also mixes the voices into `public/voice.wav` and writes every cue (captions, active speaker, emoji reactions) to `src/timeline.json`.

```sh
cd weekly-meeting-ai
npm install
python3 scripts/build_source.py <original.MOV>    # writes public/source.mp4 + public/voice.wav (not committed)
npm run render -- --browser-executable=<chrome-headless-shell>
```

## Tutorial edit video pakai Claude dari HP (Remotion, Reels 1080×1920, 2:15)

`tutorial-video-ai/tutorial-video-ai.mp4` explains how the Weekly Meeting skit was made. The first 10 s reuse the Google Meet look (full width): the AI team leaves the call, and "seperti ini" zooms a TikTok screenshot into its 100K views. On the finger snap (10.26 s), the layout switches to the AI · An Info look (cream paper, white cards, Newsreader headlines, amber ring), with the talking head in a rounded square at the bottom left.

- **Progress bar:** Instagram Story style, with one segment per part (Intro, Alat, Setup, Produksi, Penutup). It sits at y 264, inside the TikTok safe area, like everything after the snap (x 60–840, y 260–1600; the phone may touch ~870).
- **Cut** (`scripts/build_source.py`): 14 takes → 134.7 s. Wrong and cut-off takes are dropped (the last good take wins), and pauses over 0.45 s are shortened. The iPhone HLG footage is tone-mapped to SDR, and the audio is set to -14 LUFS.
- **Claude Code screen recording** (`scripts/blur_screenrec.py`): every private row (sessions, pinned, recents) gets its own blur box.
- **Captions** (`scripts/captions.py`): from faster-whisper medium words on `public/voice.wav`, with fixes (left, faster-whisper, Playwright + Chromium, safe zone, ChatGPT).
- **Orientation:** the opening take (IMG_5390) is landscape and goes to `public/intro.mp4` (`scripts/build_intro.py`). Every other take is portrait and goes to `public/source.mp4` (720×1280). After the snap, the square crops the portrait frame from just above the head.
- **"Oke Mas, bye!":** a 1.47 s pause is inserted after "…biar makin bisa diandalkan." There the team answers together, using OmniVoice clones of the weekly-meeting voices (`public/voices/bye.wav`), and then leaves. Every later cue shifts by `HOLD_F` frames (`src/theme.ts`).
- **Reference clip:** on "video referensi" and "berdasarkan referensinya", a few seconds of the original (pre-marketing) video play (`public/img/reference.mp4`).
- **Scenes:** `src/meet.tsx` (opening), `src/scenes.tsx` (cards, phone mockups, chat), `src/phone.tsx` (phone, chat typing, Thinking…, MP4 card, player).
- **Cover:** `tutorial-video-ai/thumbnail/cover.png` (`src/Thumbnail.tsx`). It uses the AI · An Info look, with the Google Meet frame of the "tim AI" video as the key visual and no talking head. Everything sits in x 120–840, y 285–1470: left of TikTok's action column, above its caption area, and inside the IG 4:5 crop. `thumbnail/cover-safe-area-check.png` shows the guides.

```sh
cd tutorial-video-ai
npm install
python3 scripts/build_source.py <folder with IMG_*.MOV> <transcript.json>   # writes public/source.mp4 + public/voice.wav (not committed)
python3 scripts/build_intro.py <folder with IMG_*.MOV>                        # writes public/intro.mp4 (not committed)
python3 scripts/blur_screenrec.py <ScreenRecording.MP4>
python3 scripts/sfx.py public/sfx
npx remotion render TutorialVideoAI main.mp4 --browser-executable=<chrome-headless-shell>
# then a static gain to -14 LUFS -> tutorial-video-ai.mp4
```
