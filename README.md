# Arena – Gaming Tournament Portal

A frontend-only React project: players browse games, join tournaments (Solo / Duo / Squad) with a Game ID and
in-game username, climb rankings and earn XP. An admin panel manages tournaments, games, users and the home page.
All data is saved in the browser (`localStorage`), so there is no backend to run.

## Features
- **3D home page** – glass PS5 DualSense (Three.js) with clickable face buttons (✕ Games, ○ Profile, △ Rankings, □ About), golden "A" intro, swipe sequence, floating hero stats
- **CD carousel** – golden 3D "A" with every game's CD circling it (drag to spin, click a CD to open the game)
- **Games** – endless draggable strip, full-screen game page that takes the theme colour of its tournament, slot booking
- **Rankings**, **About**, **Profile** (auto-created, photo upload, themes, XP, badges, My Games)
- **Admin** (`/#/admin`) – Dashboard, Tournaments, Games, Users, History, Homepage slider editor

## Run it
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview
```
Needs Node 18+. Open the site through the dev server (not by double-clicking `index.html`) so the 3D model can load.

## Admin
Go to `/#/admin` (or log in and use the **Admin** link). Default sign-in: `admin` / `arena@2026`.
Change it by copying `.env.example` to `.env`. This is a demo gate only: a frontend-only app cannot hide secrets.
Use **Dashboard → Load demo data** to fill the site with sample tournaments and players.

## Project structure
```
src/
  main.jsx, App.jsx          entry + routes (HashRouter)
  config.js                  admin sign-in, demo numbers
  context/                   AuthContext (player + admin session), UIContext (intro, game page, profile pop-up)
  data/                      store.js (localStorage data layer + useStore hook), games.js (built-in games, themes)
  hooks/                     useGames, useMyProfile, useReveal
  utils/                     helpers, profile stats/badges, rankings, admin helpers
  components/                Navbar, Footer, Intro, FloatingBackground, GameDetail, ProfileModal, ...
    home/                    ControllerCanvas (3D gamepad), OrbitSection (3D CDs), Highlights, Ticker
    admin/                   ShadowHost, shared admin UI
  pages/                     Home, Games, Rankings, About, Profile, Login
    admin/                   AdminLayout + Dashboard, Tournaments, Games, Users, History, HomeSlides
  styles/                    style.css (site), admin.css (admin panel, loaded inside a shadow root)
public/assets/               dualsense.glb, games/*.jpg
```
Data flow: components read/write through `AD` in `src/data/store.js`; `useStore()` re-renders them on any change,
and the `storage` event keeps several browser tabs in sync. To add a real backend, replace that one file.

## Deploy to GitHub Pages
The build uses relative paths and `HashRouter`, so it works from any sub-path.
```bash
npm run build
# publish the dist/ folder (e.g. with the gh-pages package or a GitHub Actions Pages workflow)
```

## Credits and notes
- 3D model "Playstation 5 Dualsense" by AHarmlessPotato, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) (Sketchfab). Attribution is also shown on the About page.
- Three.js is pinned to `0.128.0` because the lighting and materials were tuned for that version (MIT, see `THREE_LICENSE.txt`).
- Game cover art in `public/assets/games/` belongs to the game publishers and is used for this class project only. Delete that folder (or swap the images) if you publish the repo publicly; games without a cover fall back to a coloured card with initials.
- Wins/losses and ranking scores are demo values.
