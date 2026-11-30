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

## AI (An Info) · Spinner words di Claude Code (Remotion, Reels 1080×1920, 30s)

`claude-code-mode/claude-code-mode.mp4` is a drawn-only (no footage, no voice) AI (An Info) episode about the orange "Brewing… / Clauding… / Cooking…" words Claude Code shows while it works. It follows the AI (An Info) segment standard (cream paper, serif headlines, white cards, grey caption pills, `SegmentTag`), squeezed to 30 s:

| Time | Scene |
|---|---|
| 0–3.4 | hook: the word keeps changing, spinning dots |
| 3.4–9.6 | what it means: Claude is working (seconds and tokens count up) |
| 9.6–11.4 | turn: why does the word change? |
| 11.4–19.6 | 12 of the words, each with a loose Indonesian meaning |
| 19.6–25.8 | reading the rest of the line: `12s`, `↓ tokens`, `esc to interrupt` |
| 25.8–30 | outro + comment prompt |

```sh
cd claude-code-mode
npm install
npm run render -- --browser-executable=<chrome-headless-shell>
npx remotion still Thumbnail cover.png --browser-executable=<chrome-headless-shell>
```

## AI (An Info) · Harness itu apa? (Remotion, Reels 1080×1920, 50.9s, self-recorded VO)

`harness-explained/harness-explained.mp4` (v3, 50.9 s) explains an AI "harness" for beginners, drawn only (no footage), in the AI (An Info) style, with a self-recorded VO. `harness-explained-v2-omnivoice.mp4` (41.8 s) is the earlier version with the cloned voice. It is built from `claude-code-mode`, and everything, captions included, stays inside the safe box x 120–960, y 250–1250. The analogy: the model is the brain, the harness is the body around it.

| Scene | VO line(s) |
|---|---|
| hook: "Harness itu apa sih?" + the phrases people hear | h1 |
| a model on its own only gives advice in text | b1, b2 (stamp on "cuma") |
| harness = the program that wraps the model (literally: a horse's harness) | n1 |
| what's inside: tools, the work loop, memory, permissions | i0–i4 (one part per line) |
| example: Claude Code = model + harness | e1 |
| recap + comment CTA ("Istilah AI apa yang masih bikin bingung?") | o1 |

**VO (v3).** 17 self-recorded clips from Drive, read from `script.md`; some lines were recorded as two clips, which `build_vo.py` joins with `+` (for example `b2=b17.m4a+b18.m4a`). Every clip is cleaned the same way so the two recording sessions match: 80 Hz high-pass, light FFT denoise, levelled to -16 LUFS, 1.07× speed (`atempo`, pitch unchanged). Silence at the edges is cut, and pauses inside a clip longer than 0.25 s are shortened to 0.15 s; that took the raw 67.8 s down to 50.9 s. Captions use the script's spelling from `scripts/script_lines.json`, aligned word by word to Whisper's timestamps, because Whisper mishears some words in the real voice ("Gambangnya", "cloud code").

**VO (v2, cloned).** OmniVoice (`k2-fsa/OmniVoice`, `pip install omnivoice`, CPU, about 1 minute per sentence) cloning a 4.8-second reference of Faqihpedia #27 (13.15–17.95 s). `scripts/vo_lines.json` has the reference, the 11 lines and the picked seed for each. Every sentence is generated separately at 0.9× speed, two or three takes each, and the take whose Whisper transcript matches the script best wins. Lessons: lines that start with a vowel lose their first syllable ("Empat" → "Pat", "Istilah" → "Silah"), so those lines start with a consonant ("Terakhir, izin", "Kalau kalian, istilah…"); "harness" can stay in English; "Claude Code" is spelled "Klood Kood". `scripts/build_vo.py` joins the takes, normalizes to -14 LUFS and writes `src/timing.ts` (part spans + Whisper word times). Scene cuts, the four harness parts and the captions all come from that file, so a new VO re-times the video by itself. Captions show the script's spelling via the `FIX` table in `src/scenes.tsx`.

```sh
cd harness-explained
npm install
# VO: generate each line of scripts/vo_lines.json with OmniVoice, then
python3 scripts/build_vo.py h1=h1.wav b1=b1.wav b2=b2.wav n1=n1.wav i0=i0.wav i1=i1.wav i2=i2.wav i3=i3.wav i4=i4.wav e1=e1.wav o1=o1.wav
npm run render -- --browser-executable=<chrome-headless-shell>
npx remotion still Thumbnail cover.png --browser-executable=<chrome-headless-shell>
```
