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

## 23 Nov 2026, Alex's values (after rounds 45 to 49, sent with the request to remove the upper limits)

`camDur=3.4; riseDelay=0; riseIn=88; riseOut=19; giveCount=5; giveSpan=2.3; streamShift=6.9; ansRate=6; bcStart=8.65; hitLast=10.25; topFirst=9.9992; topLast=12.048; fallFirst=10.4492; fallLast=11.6992; landFirst=10.7672; landLast=12.5464; ringFirst=11.3755; ringLast=12.5464; raysOut=15; Ende=15.77`

Not final: he wanted to push everything below "Linie: trifft ein" further back (film about 20 s) and was stopped by range limits.
