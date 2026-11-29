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

## Carousel IG: meta tags untuk vibe coder (1080×1350, 10 slide)

`carousel-meta-tags/slides/01.png`–`10.png` is a ready-to-post carousel (alternative covers: `cover-alt-a.png`, `cover-alt-b.png`; swap one in for `01.png`) reminding vibe coders to ask their AI for a favicon, meta title, meta description and OG image. It uses the same neobrutalist building blocks as the videos above, in a warm minimal palette (cream, ink, one burnt-orange accent); text on orange is always white and large.

Edit the text in `carousel-meta-tags/index.html` (open it in a browser to preview), then re-export:

```sh
NODE_PATH=$(npm root -g) node carousel-meta-tags/export.mjs
```

## Slide IG: dua versi navbar Instagram (1080×1350, 1 slide)

`ig-navbar/slides/01.png` shows the two bottom-nav layouts side by side: version 1 where Home opens Reels (second tab = posts feed), and version 2 where Home opens posts (second tab = Reels). Same palette as the carousel. Edit `ig-navbar/index.html`, then run `NODE_PATH=$(npm root -g) node ig-navbar/export.mjs`.

## Carousel IG: Git vs GitHub untuk vibe coder (1080×1350, 5 slide)

`git-vs-github/slides/01.png`–`05.png` explains the difference with a game analogy: Git = save point (on your laptop, works offline, commit = save, revert = load), GitHub = cloud save (push = upload, pull = download; backup, collaboration, deploys). It reuses the carousel-meta-tags style. Edit `git-vs-github/body.html`, then:

```sh
python3 git-vs-github/build.py && NODE_PATH=$(npm root -g) node git-vs-github/export.mjs
```

## Carousel IG: apa itu deploy, buat orang awam (1080×1350, 5 slide)

`deploy/slides/01.png`–`05.png` explains deploying with a food-stall analogy: web on your laptop = cooking in your own kitchen, deploy = opening a stall; code = the food (usually on GitHub), hosting = renting the spot (Vercel, Netlify), domain = the signboard. Slide 3 shows why a `localhost` link doesn't open for a friend. Same build as git-vs-github:

```sh
python3 deploy/build.py && NODE_PATH=$(npm root -g) node deploy/export.mjs
```
