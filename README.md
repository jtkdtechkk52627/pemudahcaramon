# PemudahcaraMon: MHS KK5

A mobile-first, retro GBA Pokémon-style web RPG inspired by Universiti Malaya's **Minggu Haluan Siswa (MHS)** at **Kolej Kediaman 5 (KK5)**. Pure static HTML/CSS/JS—no backend required, all paths relative using `./`.

## Deploy to GitHub Pages
1. Put all files (`index.html`, `style.css`, `manifest.json`, `.nojekyll`, `README.md`, `assets/`, `data/`, `js/`) in a GitHub repository.
2. Open **Settings → Pages**.
3. Under **Build and deployment**, set Source to **Deploy from a branch** → `main` / `/ (root)` → **Save**.
4. Open `https://<username>.github.io/<repo>/` on your phone and tap **Add to Home Screen** for full-screen standalone launch.

## Customizing the 40-PM Roster
Open `data/roster.js` and edit any PM's `likes`, `dislikes`, `personality`, `others`, or `moves` array. Leaving strings blank keeps lively default MHS dialogue; leaving `moves: []` automatically uses that Biro's 4 themed moves.

## Biro Type Cycle (1.75× / 0.6×)
`DNK > Suksen > KDM > TechLog > MulPub > PNP > PTTK > DNK`
- **MT (Majlis Tertinggi)** & **Aizat Amdan** use the neutral **Executive** type (no weakness).

## Controls
- **Mobile:** Thumb-draggable D-Pad, **A** (interact/confirm), **B** (back/close), **MENU** (stamps/squad/bag/guide), **HINT** (toggle objective compass).
- **Desktop:** Arrows / WASD, `Z`/`Enter`/`Space` (A), `X`/`Esc` (B), `M`/`Tab` (Menu).
