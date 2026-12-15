# twin-lanterns

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/qx45624sa/twin-lanterns/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/qx45624sa/twin-lanterns/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

Twin Lanterns: two pictures lit by the same lantern — almost. Six
hand-drawn picture pairs (Harbor Dawn, Market Noon, Forest Camp,
Observatory Night, Desert Oasis, Snow Village), each hiding exactly
seven differences: a bird that flew away, a lamp that went out, a cat
that changed colour, a telescope swung to a new star. Click either
picture where it differs from its twin and the spot is ringed in gold
on both.

Streaks earn bonus points, wrong clicks cost points and add five
seconds, and three hints per level pulse a dashed ring around a
difference you have not found yet. Beat par time with few mistakes for
three stars; finish all six pairs for a final score out of eighteen
stars, kept as a local best.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

Click or tap a difference on either panel. `H` uses a hint, `R`
restarts the level, `M` mutes, `1`–`6` jump to a level from the start
screen, Space/Enter advances. `?shot=start|play|found|done` stages a
screenshot scene. All art and sound are drawn and synthesised by the
game itself — no external assets, no network.

## Design

Every pair is drawn twice from the same scene code, with the twin
carrying seven quiet, listed changes — colour, presence, position,
size — so a click on either side is judged against the same truth.
Early pairs change big things (a tent's colour, a full moon); later
ones move a snowman a few steps and shrink a cactus. The pressure is
the clock and your own streak: greedy clicking is taxed in seconds,
so looking properly is the fast strategy.

---

<sub>Entered on [make.fun](https://make.fun/?ref=qx45624sa&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
