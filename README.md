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

## Dictate setelah punya anak (Remotion, Reels 1080×1920, 55.4s)

`dictate-anak/dictate-anak.mp4` is built from 12 phone clips (`IMG_5915…5930.MOV`). It uses the "Hari Guru" format from `false-expertise`: red pill tags, outlined headlines, and animations over blurred footage. There is no title card at the start; the title is on the thumbnail only. The captions are CapCut style: 1–3 words at a time, white with a black outline, and the word being spoken turns yellow.

- **Cut** (`scripts/cut.py`): the false starts and retakes are dropped (5915, 5916, 5917, 5918, 5923). Dead air is cut with a 50 ms loudness envelope, because the outdoor noise defeats `silencedetect`. Speech plays at normal speed. 87s of clips become 55.4s. Cue times are written in "script seconds" (the first cut, at 1.07×) and remapped by `s()` in `src/theme.ts`.
- **Baby censor** (`src/baby.ts`): a sticker covers the baby's face. Its position is hand-placed every 0.5s and checked against an overlay, and it never interpolates across a cut. While the baby stares at their dad ("dia suka bingung… ngapain sih?") the sticker switches to a confused face, with "?" marks.
- **Captions dodge the sticker**: the caption line sits above the sticker when there is room (down to the dad's chin) and below it otherwise. It glides within one side and jumps when it switches, so it never slides across the sticker (`capY` in `src/Video.tsx`).
- **Mic / sound wave**: the mic button, dictation pill and wave bars move with the real voice level (`scripts/level.py` → `src/level.json`).

```sh
cd dictate-anak
npm install
# work/raw/IMG_*.MOV (clips), work/wav/IMG_*.wav (16 kHz mono), scripts/words.json (faster-whisper words)
python3 scripts/cut.py && python3 scripts/master.py cut_raw.mov public/source.mp4 voice
python3 scripts/level.py
npm run render -- --browser-executable=<chrome-headless-shell>
python3 scripts/master.py dictate-anak.mp4 final.mp4     # final mix to -14 LUFS
npx remotion still Thumbnail thumbnail.jpg --image-format=jpeg --browser-executable=<chrome-headless-shell>
```
