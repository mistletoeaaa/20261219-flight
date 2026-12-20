# ICEWING

[![make.fun · best-flight-game-20261219-1200](https://make.fun/badge/best-flight-game-20261219-1200.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)
[![rank](https://make.fun/badge/best-flight-game-20261219-1200/mistletoeaaa/20261219-flight/rank.svg)](https://make.fun/bounty/best-flight-game-20261219-1200/leaderboard)
[![reward](https://make.fun/badge/best-flight-game-20261219-1200/mistletoeaaa/20261219-flight/reward.svg)](https://make.fun/bounty/best-flight-game-20261219-1200)

Fly two rescue routes through a glacial pass. Thread the orange beacons, collect the turquoise supply markers and bring the aircraft home. Fly through a gate at 86 m/s or faster for a speed bonus. Clipping the rim costs speed, fuel and your streak.

![ICEWING over North Pass](screenshots/01-pass.jpg)

## Play

Download the repository, extract it and open `game/index.html` in a browser. No build or network connection is required.

- Press Enter or tap to launch. Use WASD, arrow keys or drag to steer.
- Press M to switch between assisted and manual control. Assist handles turns and altitude when you release the controls.
- Hold Shift or + for power. Hold Space or − to brake.
- On final approach, slow to about 42 m/s. Aim for the centerline and level off at 7 m.
- Press P to pause or R to restart. Tap after landing to fly the next route.

## Build the judging dossier

Use Node.js 22.18 or later. In PowerShell, run the following from the repository root.

```powershell
$env:MAKEFUN_OUTPUT_DIR = "out"
node main.ts
```

The build copies the game and three screenshots into the output directory and writes `dossier.json` with the supplied make.fun library.
