# The cloud: saved settings

Values lines copied from the player ("Werte kopieren"). To load one: open the page, then in the browser console `window.__cloud.setParams({...})` with the values as film times, or ask Claude to make it the default.

## 22 Nov 2026, Alex, provisional ("vorläufige Werte")

Version of the page: artifact version 39 (commit b1782cb).

```
riseAcc=1.7; riseVmax=2.5; streamShift=4.65; bcStart=5.85; hitLast=8.6; startFirst=6.6089; startLast=8.3089; topFirst=7.3089; topLast=8.7083; fallFirst=7.6589; fallLast=9.9089; landFirst=8.4268; landLast=10.2061; ringFirst=9.0352; ringLast=10.2061; raysOut=60; Ende=13.44
```

Note of 22 Nov, after round 38: `riseVmax` changed its meaning (now peak speed relative to average, default 1.5). The 2.5 above was saved before that and corresponds to 3.75 now. The page converts values stored in the browser by itself; a line pasted by hand is taken literally.

Note of 22 Nov, after round 39: `riseAcc` and `riseVmax` no longer exist (replaced by `riseIn` and `riseOut`, default 50 / 50). The page ignores them in the line above.

Note (22 Nov, after round 44): `startFirst` and `startLast` no longer exist either. A star starts at its own broadcast hit plus `riseDelay` ("Leuchten vor dem Aufstieg", default 0.12 s). The values above still load; the start times are derived.
