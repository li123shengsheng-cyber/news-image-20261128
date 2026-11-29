# The World in One Page — 28 November 2026

[![make.fun · news-image-20261128](https://make.fun/badge/news-image-20261128.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![rank](https://make.fun/badge/news-image-20261128/li123shengsheng-cyber/news-image-20261128/rank.svg)](https://make.fun/bounty/news-image-20261128/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)
[![reward](https://make.fun/badge/news-image-20261128/li123shengsheng-cyber/news-image-20261128/reward.svg)](https://make.fun/bounty/news-image-20261128?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261128)


Entry for the make.fun bounty **news-image-20261128**: sum up Saturday
28 November 2026's world news in one image.

## What it does

`main.ts` (Node 22, standard library only, no network) draws a newspaper
front page — 1024×1024 PNG — entirely in code and writes it to
`$MAKEFUN_OUTPUT_DIR/entry.png` (default `/output/entry.png`). Nothing is
downloaded or copied in: the picture is rendered pixel by pixel from a
hand-written 5×7 bitmap font, a small PNG encoder, and flat-shape
pictograms, so both grader runs produce byte-identical output.

## The day's news (all reported on 28 Nov 2026)

| Panel | Story |
| --- | --- |
| Afghanistan | Blast beside a school in Kunar — students killed as a mining explosives depot blows up |
| Ukraine war | Record drone night — Moscow claims 1,246 drones downed; Kyiv offers a Black Sea ceasefire |
| Saudi Arabia | Missile aimed at Riyadh stopped — Saudi defences intercept a Houthi cruise missile |
| Taiwan | Local polls and a nuclear referendum, as China sends warplanes and ships |
| Australia | Victoria swings right — conservatives win a landslide, ending 12 years of Labor rule |
| Gaza | Strike kills two MSF staff — medical charity says 17 of its staff now killed in Gaza |

Footer strip: Kenya cult-leader verdict, Germany's 2027 budget, Italy's
Davis Cup final, and the market rebound.

Wording stays close to the reports: claims are labelled as claims
("Moscow claims…"), and no disputed casualty toll is stated where
sources disagreed.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
# writes out/entry.png (1024x1024, ~18 KiB)
```

## Verify

```sh
# determinism: two runs, byte-identical
mkdir -p out1 out2
MAKEFUN_OUTPUT_DIR=out1 node main.ts
MAKEFUN_OUTPUT_DIR=out2 node main.ts
sha256sum out1/entry.png out2/entry.png
```

## License

MIT — see `LICENSE`.
