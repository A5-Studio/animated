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

## AI (An Info) · Website untuk orang awam (Remotion, Reels 1080×1920, 99.3s)

`aninfo-website/aninfo-website.mp4` explains a website to non-technical viewers with one analogy: a website is a building. It follows the "AI (An Info): Segment Standard" doc and uses the segment's own look from `faqihpedia-askmaps` and `harness-explained`:

- cream paper with soft white cards
- Newsreader serif headlines with one accent word
- Inter UI text in blue, orange and grey pills
- an amber ring on the item being said
- grey caption pills and the AI · An Info mark on the hook
- very quiet SFX, with no music bed

| Analogi | Aslinya |
|---|---|
| Bangunan | Website |
| Tanah | Server |
| Developer perumahan | Hosting |
| Koordinat (lintang/bujur) | IP address |
| Alamat (Jl. Sudirman No. 1) | Domain |

- **Cut** (`scripts/cut.py`, ranges in `scripts/cuts.json`): 155 s raw → 89.8 s of the clip, followed by 9.0 s of closing VO.
  - Pauses of 0.28 s or longer are dropped.
  - Three broken takes of the domain line are dropped, as is "Mungkin penjelasanku segitu…".
  - The clip stops before its own outro takes. The closing is a separate VO from Drive: "Dengan analogi tadi, apakah kamu makin ngerti konsep website? Coba jawab di komentar ya" (`Jl Kujang No. 5 28.m4a`, without the stray "sebelum" at its end), then "Jangan lupa like dan follow sebelum scroll konten lain" (`Jalan Rawajati Barat III No. 53 7.m4a`). It is turned down to the clip's level. The picture holds still under it, out of sight in the `anim` layout.
  - The iPhone HLG footage is tone-mapped to SDR.
  - About 2 s of room tone after "domain buat website" is kept on purpose for the recap.
- **Recap:** 87.9–93.4 s is an anim beat, "Ringkasnya", with all five analogies.
- **Captions:** `scripts/captions.py` (faster-whisper medium on `source.mp4`) makes pills of at most ~22 characters. Its fix list corrects slips and mishearings, e.g. "posad pam" → "pos satpam". The two "langitot" words become "longitude" and then "latitude", fixed per word so it holds however Whisper splits them.

| Time | Layout | Scene |
|---|---|---|
| 0–4.3 | `full` | opening: talking head on the whole screen, AI · An Info mark on top |
| 4.3–12.8 | `split` | website = bangunan: rumah, hotel, perkantoran, pos satpam |
| 12.8–24.9 | `split` | bangunan butuh tanah → tanah = server (kode, gambar, dll.) |
| 24.9–29.4 | `anim` | "Tanahnya siapa yang nyediain?" → Hosting |
| 29.4–47.2 | `split` | developer perumahan: land split into plots, one server each |
| 47.2–49.8 | `full` | "Terus, rumah kan berdiri di sebuah tanah" |
| 49.8–69.5 | `split` | koordinat → IP address, both hard to remember |
| 69.5–78.7 | `anim` | the IP gets wrapped into a domain: www.tokoku.com |
| 78.7–87.9 | `split` | domain = alamat (Jl. Sudirman No. 1) |
| 87.9–93.4 | `anim` | recap of all five analogies (closing VO starts at 89.8) |
| 93.4–end | `anim` | "Giliran kamu: makin ngerti konsep website?" + comment box, then Like / Follow |

The cover is `aninfo-website/thumbnail/cover.png`. It follows the strictest of two rule sets: the AI (An Info) cover box (x 120–960, y 285–1250, face below with eyes and mouth above y 1635 for the IG 4:5 crop) and the `tiktok-safe-area` skill (keep left of x 840 because of the action buttons; only the top strip, y 252–360, may reach x 960). So the tag, headline and analogy card sit in x 120–840, y 285–1250, centred on x 480. `thumbnail/cover-safe-area-check.png` (the `ThumbnailGuides` still) shows the platform UI in red, the safe box in orange and the IG 3:4 and 4:5 crops in blue and green.

```sh
cd aninfo-website
npm install
python3 scripts/cut.py <IMG_5364.MOV> public/source.mp4 scripts/cuts.json <Jl Kujang No. 5 28.m4a> <Jalan Rawajati Barat III No. 53 7.m4a>   # not committed
python3 scripts/captions.py scripts/transcript.json src/captions.ts           # transcript = faster-whisper medium on source.mp4
npx remotion render AnInfoWebsite main.mp4 --browser-executable=<chrome-headless-shell>
# then a two-pass loudnorm to -14 LUFS -> aninfo-website.mp4
npx remotion still Thumbnail thumbnail/cover.png
npx remotion still ThumbnailGuides thumbnail/cover-safe-area-check.png
```
