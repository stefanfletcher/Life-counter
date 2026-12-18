# Who's Life Is It Anyway

A dark fantasy life counter for Commander nights. 1 to 5 players, phone flat in
the middle of the table, every panel turned to face its player.

It is a web app: you open a link in Chrome, and it can be installed to the home
screen and then works with no signal. No account, no ads, no tracking. Saved
players, wins and game history stay on the phone.

## What it does

- **Life:** everyone starts at 40. Tap the left half of your panel to lose 1
  life (blood splash, and a potion-cork pop and glug) or the right half to gain
  1 (heart). Life shows in a Diablo-style health orb that drains towards empty
  at 0, with the number inside. Hold either side to
  change it by 10, repeating while you hold. A floating total shows the change
  for 2 seconds.
- **Commander damage:** each panel shows small portraits of the opponents. To
  log a hit, either the victim taps the attacker's portrait, or the attacker
  drags their own portrait onto the victim's panel. Then tap 1 to 5. The damage
  comes off life and fills a red ring towards 21. The pill under the life total
  switches between commander damage and other damage. Partner commanders get two
  portraits (turn on the partner button at setup).
- **Character attacks:** every tap on 1 to 5 sends a character walking on to
  strike the life total, bigger from 1 to 5. With an attacker picked it is their
  character; otherwise it is whoever last hit that player, or a random opponent
  (and the damage is plain life loss). Each has
  its own sounds, made in the browser with no sound files. Tap the panel to skip.
  - Luke, the baked bean: bean flick, sauce squirt, bean volley, the tin comes
    down, tidal wave of beans.
  - Josh, asleep in bed: a Z to the face, a thrown pillow, a flurry of Zs, a
    ringing alarm clock, an almighty snore and the duvet.
  - Stefan, the soldier: shield punch, slash, double slash, war horn then a cut,
    shield charge and overhead cleave.
  - Carole, the French waiter: napkin flick, thrown baguette, flying plates,
    the tray, champagne and the bill.
  - Liam, the doner kebab: chilli sauce, onion rings, the slicer, the spit, the
    whole cone spinning.
  - Jack, the wall: one brick, two bricks, a barrage, a slab of wall, the whole
    wall coming down.
  - Mages cast (ember, hex bolt, chain lightning, shadow tendrils, pillar of
    black fire), warriors swing (pommel jab, slash, cross slash, shield bash,
    leaping cleave) and zombies lunge (claw, bite, rake, hands from the ground,
    tearing lunge).
- **Fixing mistakes:** there is no undo. Tap + or − to fix life, and tap your
  own name or portrait to correct commander damage taken.
- **Out and wins:** a player at 0 life or 21 commander damage from one
  commander is stamped "Fallen" (never removed). When everyone else has fallen
  and one player is still above 0, that player's win is recorded automatically.
  If the last players fall together, no win is recorded. A moment later the
  game ends with a results screen (winner, wins so far, final life) and buttons
  for a rematch, a new table, the leaderboard or home.
- **Leaderboard and game history:** players are ranked by total wins, with
  games played and win rate. Every finished game is listed with its date,
  length, players and final life. Wins can be fixed by hand, a game can be
  deleted, and everything can be backed up to a file and restored.
- **Characters:** twelve original portraits. Luke the baked bean, Josh asleep
  in bed, Stefan the soldier, Carole the French waiter, Liam the doner kebab and
  Jack the wall, plus six more in three classes. Mage: The Ash Hexer,
  The Bone Oracle. Warrior: The Grave Knight, The Pit Reaver. Zombie: The
  Rotting Thrall, The Drowned Bride.
- **Also:** the screen stays awake while the app is open, the game survives
  closing the app or restarting the phone, there are dice (d4 to d20), a coin
  and a "who goes first" pick, and settings to mute sound or turn off the blood
  and animations.

## Put it online with GitHub Pages (free)

1. Merge the pull request into `main`.
2. On GitHub, open the repository's **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, then branch
   `main` and folder `/ (root)`, and press **Save**.
4. After a minute or two the page shows the link, for example
   `https://stefanfletcher.github.io/Life-counter/`. That is the link to share.

The repository has to be public for free GitHub Pages, or on a paid plan if it
stays private. Any other static host (Netlify, Cloudflare Pages) also works:
there is no build step, just upload the folder.

## Install it on the Pixel

1. Open the link in **Chrome**.
2. Tap the **Install on this device** button on the home screen of the app, or
   Chrome's **⋮ menu → Install app** (on some versions **Add to home screen →
   Install**).
3. Open it from the new home screen icon. It runs full screen and works in
   airplane mode from then on.

## On other devices

- **iPhone or iPad:** open the link in Safari, tap **Share → Add to Home
  Screen**. Keeping the screen awake needs iOS 16.4 or later; on older versions,
  turn off Auto-Lock while playing.
- **Other Android phones and tablets:** same as the Pixel, in Chrome.
- **Laptop or desktop:** open the link in Chrome, Edge or Safari. On a wide
  screen the seats are laid out for a landscape table.

Saved players and wins live in each device's own browser storage and are not
shared between devices. Use **Leaderboard → Back up** and **Restore** to move
them.

## Updating

The app keeps an offline copy of itself. After changing any file, raise
`VERSION` in `sw.js` (for example `wlia-v5`) so phones pick up the new version.
They switch over the next time the app is opened with a connection, after it has
been closed once.

## Running it locally

Any static file server works, for example:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000>. Opening `index.html` straight from the disk
does not work, because the app uses JavaScript modules.

## Files

- `index.html`, `css/app.css`: page and styles
- `js/main.js`: home, setup, menus, leaderboard and history
- `js/board.js`: the game board, seats, taps and commander damage
- `js/game.js`: rules for life, commander damage, being out and winning
- `js/fx.js`: blood, hearts and the character attacks
- `js/audio.js`: character sounds, made with the Web Audio API
- `js/avatars.js`: the character portraits, drawn in SVG
- `js/store.js`: saving to the device
- `sw.js`, `manifest.webmanifest`, `icons/`: offline support and install

## Credits

Art, name and design are original to this project. Fonts: Cinzel and Cinzel
Decorative by Natanael Gama, under the SIL Open Font License 1.1, bundled in
`fonts/` so the app works offline. This is an unofficial fan tool and is not
affiliated with Wizards of the Coast.
