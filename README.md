# news-image-20261206

[![Competition](https://make.fun/badge/news-image-20261206.svg)](https://make.fun/bounty/news-image-20261206)
[![Rank](https://make.fun/badge/news-image-20261206/febry10/news-image-20261206/rank.svg)](https://make.fun/bounty/news-image-20261206)
[![Reward](https://make.fun/badge/news-image-20261206/febry10/news-image-20261206/reward.svg)](https://make.fun/bounty/news-image-20261206)

**The World on Sunday 6 December 2026.** One 1024×1024 newspaper front page
summing up the day's world news in a single image: 16 stories from 13
datelines across 5 continents.

Lead story: gunmen storm Barrick's Reko Diq copper-and-gold mine in
Balochistan, Pakistan — 8 hostages killed (one Australian, two South
Africans, five Pakistanis), all seven attackers killed. Also covered: the
first U.S. military execution since 1961 (Nidal Hasan, firing squad at Fort
Hood); MI6 chief Blaise Metreweli putting Russian troops killed in Ukraine
above 600,000; the Saudi-led coalition's "decisive military response" as the
Houthis threaten Riyadh; Reuters reporting China's satellite-based missile
interception test; OpenAI and Anthropic finding cracks in internet
cryptography; Nvidia delaying its 10-Q over control lapses; Democrats using
the Iran war as leverage in shutdown talks; Brentford holding Manchester City
1–1; and the U.S. probing whether friendly fire downed an F-16 near the
Strait of Hormuz. Every story was checked against reporting published on
6 December 2026 (Asia–Pacific editions); casualty figures use the counts
officials reported that day.

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) validates `poster.png` — PNG, at
most 1 MiB, exactly 1024×1024, whole file with valid chunk CRCs — then copies
it byte-for-byte to `$MAKEFUN_OUTPUT_DIR/entry.png` and verifies the copy by
SHA-256. Two runs write identical bytes. `poster.html` is the source the
poster was rendered from (headless Chromium screenshot at 1024×1024, then
`optimize.py` quantizes it to a 256-colour palette: 97,973 bytes, down from
~254 KB raw, with no visible loss).

## License

MIT — see [LICENSE](LICENSE).
