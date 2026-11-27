# Intro script: "The cloud" (Alex's own picture, 19 Nov 2026)

This is the sequence Alex saw in his head and described by voice on 19 Nov 2026, written down by Claude. It replaces "One dot each" as the direction. Where Claude added something, it says so. Nothing is built from it yet.

## What matters most

The effect comes from the movement itself: acceleration, rest, kinetics. "Sehr ansprechend und magisch." Everything flows into the next thing; no stopping between zoom, depth and rotation.

## The sequence

**1 · One faint star.** A single weak point of light in the dark. It lights up very gently and flickers a little: too little light for the dark around it. The camera is already beginning to pull back.

**2 · More and more.** Pulling back, more stars come into view, more and more toward the outside, and they are a little brighter. Still a flat picture.

**3 · It has depth.** Without a cut, in the same pull-back, the picture becomes three-dimensional and the viewpoint drifts a little to the right. Through that drift one suddenly sees it: this is a cloud in space, and it rotates. Every star circles one centre, at its own distance, position and angle. The moment of "oh, it's a three-dimensional cloud".

**4 · A few give.** Single stars, not all of them, send something into the centre.

**5 · The centre answers everyone.** Like a fusion reaction, a stronger impulse bursts from the centre to all stars. Every ray starts at the origin at the same time and reaches its star at the same time. So a ray to a near star travels slowly and a ray to a far star travels fast: speed is proportional to distance. All stars are hit in the same instant.

**6 · The switch to science.** In the instant of the hit all stars react at once. This must not look like "oh, it is flat again". It has to say clearly: now comes a different thing, a statistical evaluation, another model that belongs to science. A change of subject. Then every charged star, the whole cloud, rises to the ceiling and gathers along a line at the top: **everyone takes part in the study.**

How Claude makes the switch readable (first draft, not yet judged): the hit freezes the rotation for a quarter of a second, a held breath. Then the view swings face-on and the depth collapses while a straight baseline with fine tick marks draws itself at the bottom and a thin line at the top: the organic cloud gives way to the straight lines of a chart. Only then do the stars shoot up to the top line. As each star leaves the line to fall, it takes one of two colours at random: the randomisation of the study.

**7 · Rain.** From that line they fall, like rain, to the ground.

**8 · Two bells.** Out of the ground grow two normal distributions, two peaks side by side, quickly and with energy. "Sexy, and on the subject of science."

**9 · From the bells to a structure (open).** Alex: two lines that separate, then a curve; it need not be a rising curve, any data structure will do. He does not yet know how to get there. Claude's suggestion, not yet judged: no extra structure; the outlines of the two bells are already curves of points, they join at their ends and round themselves into the circle.

**10 · The circle.** The curve dissolves; its points draw together into a circle that turns.

**11 · Hands, name.** Hands pass over it and away again. Then "MEjority".

## Rhythm (Claude's reading of it, not yet judged)

Rest (1) · swelling (2) · wonder, slow (3) · a few quiet pulses inward (4) · one strong pulse outward (5) · the snap: flat, up, a held breath at the line (6) · acceleration (7) · impact and stillness (8) · flowing (9, 10) · rest (11).

## What it says

A weak light alone (1). There are many (2). They belong to one system without knowing it (3). A few contribute (4); everyone gets something back, at the same time, near or far (5). What comes back turns the crowd into data that can be read: statistics (6 to 8). And in the end a circle of people (10, 11).

## How to make it

SVG is out. This is a particle system in space with a moving camera: every star is one particle that has several target positions (cloud, line, rain, bells, circle) and moves between them. Claude's recommendation: Three.js (3D in the browser, real depth and glow, viewable on the phone by link, timing changed in minutes); a video can be recorded from it for the app. Video models cannot hold an exact choreography of the same points; Blender would be the most beautiful but slow to try things in. Not decided by Alex.

## Open

- Step 9.
- Whether the few in step 4 give one after another or together.
- Whether words are spoken or shown at all.
- Length. Claude's guess: 14 to 16 seconds for the full version, a short one from step 8 on.
- The tool.

## Short version (Alex, 19 Nov 2026, evening)

He now sees it more sharply, and much shorter: **5 to 7 seconds in all.** Same story, fewer beats, no pauses. This is the version to build next; the long sequence above stays as the source for details.

In his words, in order:
1. **One single star.**
2. **Pull back: many stars.**
3. **A dimension is added.** One sees a sphere, and it turns.
4. **Single points go into the centre.**
5. **One impulse goes out to all.** Every star lights up in the moment it is hit.
6. **Suddenly two-dimensional.** All lit points go to a line at the top.
7. **They fall down.**
8. **Out of the ground jumps the distribution with its two peaks.**
9. **A circling swirl with three points forms.**
10. **Hands move over it and apart again, and there stands "MEjority".**

What changed against the long version:
- Length: 5 to 7 seconds instead of 18.
- A sphere that turns, not a loose cloud. The surprise is the added dimension.
- The step from the bells to a structure (old step 9, open) is answered: a swirl of three points.
- The hands cover the swirl and open again; the wordmark is what they reveal.

Timing, Claude's proposal for 6.5 seconds (not judged): star 0.5 · pull back 0.8 · sphere appears and turns 1.0 · points in, impulse out, all light up 1.0 · flat, line at the top 0.6 · fall 0.5 · two peaks jump up 0.7 · swirl of three 0.6 · hands and wordmark 0.8. At this speed every beat has to flow into the next; nothing stands still except the wordmark.

Open: whether the two colours of the randomisation still fit in at this length (Claude: yes, as colour only, without an extra beat); what the three points of the swirl stand for (Claude's reading, not his: none needed, it is the sign that becomes the logo).

## Feedback on the playable draft, round 1 (Alex, 19 Nov 2026, late)

Times are seconds in the 18-second draft (`cloud/index.html`). Overall: "richtig fucking geil". The look from 7.3 on (rotation, single stars giving) is great, apart from the transitions.

**0 to 4.5 s: perfect.** Do not touch.

**4.5 to 7 s: the turn is jerky and changes direction.** What he sees: pull back, then a sideways shift (the observer moves right from about 4.7 to 5.3, so the cloud seems to turn left), a stop, then from about 5.7 the cloud turns the other way. "Das macht gar keinen Sinn." What he wants: while still pulling back, the turning begins slowly; the observer moves right, the cloud turns left, and the cloud's own rotation carries on **in that same direction**, in one smooth movement with the pull-back. No stop in between.

**7 to 8.8 s, a few give:** a star does not fall in and nothing flies like a star. The star stays where it is. It gets a very faint, very thin ray to the centre, and along that ray it sends one small light signal, "ein Mini-Stern", down to the centre. The centre flashes softly each time one arrives (that is already good) and grows brighter.

**8.8 to 9.7 s, the centre answers:** now it explodes in white and shoots stars at the stars. "Zu krass", it looks like an explosion. Wanted: the centre lights everyone gently. A very thin ray from the centre to every star; the centre lights up once; then a light signal runs back along every ray. What only a few sent in now goes out to all. Every star that is reached lights up; not white, not all at once like a flash.

**9.7 to 11 s, the switch:** now the motion stops when all are reached, they flash white, the rays vanish, the sphere is abruptly turned a few degrees further, then thrown to the ceiling, then down. "Stopp, gedreht, an die Decke geschmissen, runter." The flow is lost. Wanted: no stop, no jerk; one continuous movement.

### What Claude changes for round 2 (Claude's decisions, to be judged)
- The cloud's rotation is reversed so that it continues the turn the observer's move to the right begins. The observer's move is stretched (about 3.5 to 8 s, very soft), the rotation speeds up under it; measured on screen, the direction never reverses and nothing stands still between 4.5 s and the switch.
- Giving: a thin ray fades in per giver and follows the star; one small point travels down it; the ray fades after arrival.
- The answer: no shrinking, no burst, no background flash. The centre swells softly (8.8 to 9.3), faint rays to all fade in, small signals travel out with a gentle start and a gentle arrival (9.3 to 10.2), still all arriving in the same instant. Reached stars glow up over 0.3 s, warm, a little larger, and stay charged.
- The switch: the rotation is never frozen. From 10.5 to 12.0 the rotation slows to rest, the view swings face-on and the depth collapses in the same eased movement, and inside it every star leaves its orbit in a curve and settles on the top line (upper stars first, 0.9 s each, no bounce). The chart lines draw themselves meanwhile.
- Everything from the rain on is unchanged, 1.2 s later. The draft is 19.2 s long now.

**Round 2 is built and published (19 Nov 2026), not judged yet.** Measured: on screen the near stars move left without a change of direction from 4.6 s to the switch; in the switch no star's speed changes by more than 3 % of its peak between two frames. Also in it: after the hit the stars are a little larger and shrink back while they fall; an old error is fixed that turned the heaps into white blobs in Chrome, so the rain and the heaps look calmer than in round 1. Known: the flash when a star leaves the top line is the only near-white left. He has not commented on anything from the rain on.

## Feedback, round 2 (Alex, 19 Nov 2026, late)

Still a little rough. It runs in blocks: rotation, stop, move up, line, stop, heaps form, stop, curve drawn over the heaps, stop, ring. **"Die einzelnen kinetischen Elemente sollten überlappen."** In detail:
- After the broadcast (all reached, all glow, still turning) the rotation stops before the move upward has begun, then they accelerate upward. A break. The rotation may only come to rest after the move up is under way.
- At about 12.1 all are at the top, then all fall. Around 14.4 the heaps are done, and only then is the curve drawn over them. The bell curve should form, very pale, **while** the stars fall, and be finished when the last star has fallen. Two steps become one.

### What Claude changes for round 3 (Claude's decisions, to be judged)
- The rise begins right after the glow (10.45) and takes longer; the rotation keeps its full speed until 11.0 and only comes to rest at 12.4, when the last stars reach the line. The stars spiral upward.
- No standing line: a star falls shortly after it arrives at the top, so the first fall while the last still rise.
- The bell outlines grow out of the baseline, pale at first, during the fall, and are complete with the last landing.
- No "silence" before the ring: the first stars leave for the ring as the last ones land, and the ring already starts to turn while it fills.
- The draft gets shorter: about 17.6 s.

**Round 3 is built and published (19 Nov 2026), not judged yet.** 17.6 s. Measured: between the hit and the line the stars are never slower than while rotating (no rest); 507 stars are still rising when the first one falls; 31 are still falling when the first leaves for the ring; at most 266 of 600 sit on the top line at once; the bell outlines are at a third of their strength when half the stars have landed. Known: around 12.0 the top line still shows as a bright, near-white strip, because the stars sit side by side there; from the ring on nothing was changed except that it starts earlier and turns while it fills.

**Verdict on round 3 (Alex, 19 Nov 2026): "YES!!!"** Round 3 is the reference for the final animation. What made the difference, and holds for the final version: the movements overlap, nothing comes to rest between two steps.

## Feedback, round 3 (Alex, 19 Nov 2026, late)

"Ich fühle mich einfach verstanden." The giving at 7.5 to 8 s (small rays, light signals running along them, the centre flaring a little each time) is "perfekt, wunderschön". Still open:
- **The turn starts too late.** At 4 s one sees a cloud, but it only starts to rotate at about 4.6; between 4.5 and 4.6 there is hardly any movement. It should be a 3D cloud that starts turning at 3.5; visible movement from about 3.8, one second earlier.
- **The centre needs a small climax.** From 8.5 on, stimulated by what it received, it should get brighter and swell a little, inside the flowing movement, without costing time.
- **The broadcast is too synchronous.** All rays appear in one stroke (9.0 to 9.1), then "eine Detonation von Signalen" in one stroke. Each ray by itself looks great. Rays and signals should be slightly spread in time: almost together, not perfectly together.

### What Claude changes for round 4 (Claude's decisions, to be judged)
- Depth, the observer's move and the rotation all begin about half a second to a second earlier, so the cloud visibly turns from 3.8 s.
- The centre swells from 8.3 to 9.4 (overlapping the last arrivals), a little larger and brighter than before.
- Each ray to a star fades in at its own moment within about half a second, near stars slightly earlier; each signal leaves and arrives at its own moment within about a third of a second; each star glows up when its own signal arrives. This gives up the earlier rule "all are hit in the same instant", on his word.
- From the rise on (10.45) nothing changes.

**Round 4 is built and published (19 Nov 2026), not judged yet.** Depth opens from 2.8, the observer's move from 2.6, the rotation from 2.8; the rotation alone reaches about a quarter of its final speed on screen at 3.8 and half at 4.0. Rays to the stars fade in between 8.8 and 9.2, signals leave between 9.3 and 9.6 and arrive between 10.06 and 10.49; signals are invisible at the centre and brighten on the way out, so there is no white clump. From 8.0 on every star position is the same as in round 3. Known: between 4.2 and 5.0 the turn looks slower on screen for a moment because the pull-back makes the cloud smaller (the rotation itself keeps speeding up); the centre's bright core is at its widest around 9.6 to 9.7.

## Feedback, round 4 (Alex, 19 Nov 2026, late)

- **The first star is an individual.** It should shine a little brighter than the others, be alone at the start, be seen more strongly and have more presence. (This replaces "one faint, weak star" from the first script.)
- The pull-back stays continuous and must not take longer than now (about 3.5 s as he feels it).
- **The giving should start at 4.4 s** instead of 7.0, and everything up to the broadcast ends correspondingly earlier.

### What Claude changes for round 5 (Claude's decisions, to be judged)
- The first star: calm and clear instead of weak and flickering; larger at the start, and it stays a little larger and brighter than all others until it rises to the line. There it becomes one data point among the others (in the evaluation everyone counts the same). The first neighbours appear from 1.2 s instead of 0.8.
- Everything from the giving on moves 2.6 s earlier, unchanged in itself: giving 4.4 to 6.2, centre climax to 6.8, broadcast arrives around 7.5 to 7.9, rise from 7.85. The first star is the first to give. The draft is 15.0 s long.
- The rotation reaches its full speed by 5.6 and the observer's move ends at 6.0, so the turn is complete before the broadcast.

**Round 5 is built and published (19 Nov 2026), not judged yet.** 15.0 s. The first star: calm, about 14 px across with a soft warm glow for the first two seconds, then a little larger and brighter than the rest until it rises. Giving 4.4 to 6.2, rays to all 6.2 to 6.6, signals arrive 7.46 to 7.89, rise from 7.85, rain from 9.0, ring from 10.8, wordmark from 13.8. Known: from about 3 s on the first star is only slightly distinct from the brightest stars near it.

## Feedback, round 5 (Alex, 19 Nov 2026, late)

- **From the single star through the pull-back to the cloud everything is right, kinematically.** ("alles top")
- Same stars, same mapping, same camera path; only the timing changes: **the giving should start at 2.9 s**, the same rays in somewhat faster succession.
- **The centre should light up and grow before the rays to all and the broadcast begin.**

### What Claude changes for round 6 (Claude's decisions, to be judged)
- Giving from 2.9 s, one giver every 0.11 s instead of 0.1375; the signals arrive between 3.6 and 4.5. The eight other givers light up earlier than before so each is lit when its ray appears.
- The centre grows from 4.0 to 5.0 and holds its peak; the first ray to a star appears at 5.01, not before.
- Everything from the broadcast on moves 1.2 s earlier, unchanged in itself. The draft is 13.8 s long.

**Round 6 is built and published (19 Nov 2026), not judged yet.** 13.8 s. Camera identical to round 5 until 6.6 s, all star positions identical until 6.6 s. Giving 2.9 to 4.5, centre grows 4.0 to 5.0, rays to all 5.01 to 5.44, signals leave 5.5 to 5.8 and arrive 6.26 to 6.69, rise from 6.65, rain from 7.8, ring from 9.6, wordmark from 12.6. The centre now fades in with the first arrival instead of jumping on. **Known, a consequence of his three wishes together:** at 2.9 to 3.5 the picture is still zoomed in, so five of the eight other givers (144, 67, 351, 301, 273) are outside the frame when they give; their rays and signals come in from beyond the edge. With the same stars and the same camera every giver is in the frame only from a start at about 4.2 s; a start at 2.9 with every giver visible needs other stars.

## Feedback, round 6 (Alex, 19 Nov 2026, night)

"Ganz kleine störende Details." The timing stays as it is.
- **The first star should not give.** It disturbs him; he cannot say why.
- **The packages from the outer stars to the centre** are too tiny. The ray is fine; the package itself should be a little thicker, more luminous and have a trail.
- **What goes from the centre outwards** should not be such hard discrete dots.
- **The centre should swell larger** before it sends the rays out.
- (The givers outside the frame at 2.9 to 3.5 s were not mentioned.)

### What Claude changes for round 7 (Claude's decisions, to be judged)
- Eight givers instead of nine (144, 67, 351, 301, 273, 344, 322, 107), same order, same span 2.9 to 3.78.
- Each package is a small comet: a warm glowing head (size 11 instead of 5) with a continuous tapering tail of about 0.14 s of travel.
- The broadcast is a streak of light running along each ray, bright at the head and fading to the tail, with only a soft glint at the head. Inside the inner 45 % of a ray the streak stays dark, otherwise 600 streaks add up to a white burst at the centre.
- The centre swells to size 100 instead of 70, with a soft warm halo, and keeps drifting to 104 until 5.6 so it never freezes. The growth is warm glow, not a larger white disc.

**Round 7 is built and published (19 Nov 2026), not judged yet.** 13.8 s, camera, star positions and all times as in round 6. Measured: the visible glow of the centre at 5.0 is 1.46 times as wide as in round 6, its white core unchanged; white pixels around the centre during the broadcast (5.7 to 6.2) are at most 1.1 times round 6. Known: the first version of the streaks (round 7 before the fix) was a white star-burst around 6.0, the "explosion" he rejected in round 1; it took three steps to remove (darker inner zone, warmer and dimmer streaks, shorter streaks 0.16). In stills the larger centre is a modest change; the thin rays still converge into a white core about 25 px across.

## Feedback, round 7 (Alex, 19 Nov 2026, night)

- The rain into the two bells "ist noch perfekt".
- **A slight halt remains between rain and ring.** The lower stars start to lift only about when the last one lands. "Es ist fast kein Stopp, aber es fühlt sich trotzdem wie einer an." The lower ones could flow away from 9.2 s.
- **Both sides should form the ring counter-clockwise together**, not running against each other. The old motion "ist auch sexy", but this flows better.

### What Claude changes for round 8 (Claude's decisions, to be judged)
- The ring starts at 9.2 instead of 9.58. Stars leave in the order they landed, so the heaps empty from below while the last stars still fall.
- One swirl: every star travels counter-clockwise around the ring's centre, slots given in angle order so no two paths cross. The ring turns counter-clockwise from the first departure on, so an arriving star merges into the turning ring.
- A star first comes in to the ring (radius done after 55 % of its travel) and then runs along it to its slot, like a thread winding onto a spool. Far travellers get more time (0.94 to 1.64 s) and a softer ease.
- Highlight and wordmark keep their distance to the ring start, so they come 0.38 s earlier. The draft is 13.4 s long.

**Round 8 is built and published (19 Nov 2026), not judged yet.** 13.42 s; everything up to 9.15 s identical to round 7. First departure 9.20; at 9.83 (last landing) 70 % of the stars are already under way; last arrival 11.72; wordmark from 12.2. No star ever turns clockwise; fastest star 346°/s (the first build had 644°/s and left the frame over the top). Known: because both heaps lie within 68° as seen from the ring's centre, some stars must travel almost a full turn (40° to 368°). While the ring fills, the arc already wound on (right side, around 10.0 to 10.5) is brighter than the finished ring. The columns hollow out from below, so their tops hang for about half a second. One star leaves the stage on the right by about 16 px around 9.97. The bell outlines fade 9.58 to 10.18 as before, so for a moment they frame heaps that are mostly gone.

## Feedback, round 8 (Alex, 19 Nov 2026, night)

- That the stars landing in the distribution already pass into the circular motion "ist sehr cool".
- **The swirl is still a little unsmooth.** Some stars make a rather large arc and only join the ring tangentially at the top. That startles the viewer. They should fly directly, tangent-wise, onto the circle and cling to it.

### What Claude changes for round 9 (Claude's decisions, to be judged)
- Each star flies in a straight line along a tangent onto the ring (touching it at the lower right, where the ring moves the same way) and runs on along it counter-clockwise, without a kink and without a change of speed at the touch point. No star moves farther from the ring than where it started.
- One speed for all: ease up in the heap, cruise at 260°/s through the touch, ease down into the slot.
- The ring fills like a thread winding on: the first to arrive runs farthest, each later one seats itself behind. Stars are dimmed to 62 % while they run along the ring, otherwise the running thread is a white strip.

**Round 9 is built and published (19 Nov 2026), not judged yet.** 13.42 s; everything up to 9.15 s and every departure time identical to round 8. First touch 9.86, first star seated 10.96, last arrival 11.72. Direction changes at the touch point by at most 2.6°, speed by 0.9 %. Known: 26 stars start inside the ring and spiral outward onto it instead of flying a tangent. Runs along the ring are 37° to 422°, so the head of the thread goes once round. Stars still overtake each other slightly on the ring (up to 6°, about ten places in a thread of 600; Claude's first slot rule gave 70°); a fix is known (order by pass time in the fixed frame), not applied. Where the stream meets the ring (lower right, around 10.2) the picture is busy and a little bright.

## Feedback, round 9 (Alex, 19 Nov 2026, night)

- Rise and rain: "super smooth".
- **The giving starts a little too early** (while one only begins to see the cloud) **and then leaves a pause**: "Die Mitte leuchtet, die Mitte leuchtet. Und dann strahlt sie nach außen." The relays from outside should go on and on while the centre glows and grows, even while the centre's rays to the stars appear. Only when the centre sends its packages outward do the stars stop sending; from then on light travels only outward. They should also come more often. The length of the scene from the start of the third dimension to broadcast and rise stays.
- **The lower stars still leave the heaps too late:** from 9.0 or 9.1. The upper ones stay at their target places in the column; nothing drops down to fill gaps.

### What Claude changes for round 10 (Claude's decisions, to be judged)
- 24 gives instead of 8, from 3.3 s (was 2.9), in ever shorter gaps (0.10 down to 0.03 s). The last package arrives at 5.48, just before the centre sends its own at 5.5; every inbound ray is gone by 5.6.
- Only stars inside the frame give. The eight old givers stay, each at the first moment it is in the frame; sixteen new ones come from changing directions (each 77° to 150° away from the one before), from the outer part of the cloud.
- The pulses of the many arrivals add up with a soft cap, so the centre does not flash.
- The ring starts at 9.0 instead of 9.2. Highlight, wordmark and the end keep their times.

**Round 10 is built and published (19 Nov 2026), not judged yet.** 13.42 s. Camera identical at every moment; star positions identical to round 9 until 8.95; broadcast, rise and rain untouched. At most 14 packages in flight at once (at 4.75). Ring: 553 of 600 stars under way when the last star lands (9.83); last arrival 11.52; overtaking on the ring down to 15 stars at the tail of the thread (3.6°). Known: between 4.6 and 5.2 the white area around the centre is about twice that of round 9, because comet heads and rays now converge there the whole time (the centre itself is capped: brightness at most 1.19, size 104); a fix is known (fade each comet over the last quarter of its way), not applied. The eight old givers therefore no longer give in their old order.

## Feedback, round 10 (Alex, 19 Nov 2026, night)

"Richtig geil, ich bin stoked." One halt is left:
- **The broadcast should not hit all stars at the same moment**, and **a star that has been hit should start to rise at once.** Today the rays reach the stars, nothing happens for a moment, then all go up: "Das sind zwei Schritte hintereinander. Es soll fließen."

### What Claude changes for round 11 (Claude's decisions, to be judged)
- The packages arrive between 6.2 and 7.2 s instead of 6.26 to 6.69, the upper stars first, with a little scatter.
- Each star lights up and starts its rise at its own arrival. Before, a star hit at 6.3 could wait until 7.3.
- Each star reaches the top line at the same moment as before, so its rise takes 1.27 to 1.54 s instead of 1.1, and rain, ring and end stay exactly as they were.
- The camera's collapse into the flat picture starts with the first rise (6.2) and ends as before (8.2).

**Round 11 is built and published (19 Nov 2026), not judged yet.** 13.42 s. Identical to round 10 up to 5.0 and from 8.45 on. No star starts before it is hit; each visibly leaves its orbit 0.04 to 0.07 s after its arrival. Signals leave the centre from 5.50 to 6.40. Between 5.8 and 8.2 at least 257 stars are in motion or have a signal on the way. Known: the first and last tenth of a second of the arrivals are thin (18 and 10 stars instead of about 70); the centre has dimmed to its small size by 6.5 while it still sends until 6.4.

## Feedback, round 11 (Alex, 19 Nov 2026, night)

"Das ist jetzt fast perfekt." The only problem left is order: the broadcast now sweeps through the cloud from the top through the middle to the bottom, and the stars rise in that order. **The broadcast timing should be truly random, and the stars should rise randomly as they are reached.**
He also asked Claude to stop looking at pictures of the result for now and only write the briefs.

### What Claude changes for round 12 (Claude's decisions, to be judged)
- Every star gets a fixed random place, unrelated to where it is. In that order the broadcast reaches it (6.2 to 7.2 s, exactly 60 stars per tenth of a second) and in the same order it rises and reaches the line (7.75 to 8.45).
- Nothing else. The set of line-arrival times is the same as before, so rain and ring keep their timing.

**Round 12 is built and published (19 Nov 2026), not judged yet.** 13.42 s. Not looked at by Claude; numeric checks only. Arrival time against screen position at 6.2 s: correlation with height +0.005, with x +0.043, with distance from the centre +0.018. No star starts before it is hit; each leaves its orbit 0.03 to 0.06 s after. At most 264 stars on the top line at once (before: 269). Rain start and last landing moved by 0.02 s. Known: 70 signals (before 34) leave at exactly 5.50 and travel a little faster, because far stars can now be early; on the ring 9 stars at the tail still overtake by up to 2.7°.

## Feedback, round 12 (Alex, 19 Nov 2026, night)

"Wir sind fast da." Everything from the single star to the cloud is right. What is left is the dialogue between the stars and the centre:
- **The centre must form faster.** After a few packages it should already be large.
- **Giving and answering are still two layers, one after the other.** They should be nested: packages come in, and after the first five or six have arrived the centre already answers with single signals, while more come in and the centre grows and grows. Then no more single signals but "boom, der Broadcast", and everything rises.
- Fewer packages or faster ones; the whole passage faster.
- He offered two or three versions in case Claude is not sure.

### What Claude changes for round 13 (Claude's decisions, to be judged)
Two versions, because how much shorter the passage may get is his call:
- **Version A, same length (13.42 s).** 18 gives instead of 24; broadcast at 5.5 as before.
- **Version B, 0.6 s shorter (12.82 s).** 12 gives; the broadcast and everything after it comes 0.6 s earlier, as one block.
- In both: packages travel 0.5 s instead of 0.7. The centre appears with the first arrival and grows in steps with the first, third and fifth. From the fifth arrival on the centre answers: one signal back to each giver along its own ray, the first five in quick succession, then one shortly after each further arrival. A giver that gets its answer lights up and keeps orbiting; it rises with everyone else when the broadcast reaches it.
- Labels: "Einige geben", "Das Zentrum antwortet", "Dann allen", "Getroffen, aufsteigen".

**Round 13 is built (19 Nov 2026) and was published on 20 Nov in both versions.** Not looked at by Claude; numeric checks only.
- Version A: gives leave 3.30 to 4.75 and arrive 3.80 to 5.25; answers leave 4.31 to 5.37, the last arrives 5.82. Camera and star positions identical to round 12 at every moment.
- Version B: gives leave 3.30 to 4.15 and arrive 3.80 to 4.65; answers leave 4.25 to 4.77, the last arrives 5.22; broadcast from 4.90. Identical to round 12 until 5.55; after that the same picture 0.6 s earlier.
- Centre size a quarter of a second after the first, third and fifth arrival: 40, 65, 83 (A) and 42, 70, 105 (B); Claude had asked for 30, 55, 75, the pulses of the arrivals add to it. Brightness at most 1.19.
- From the fifth arrival to the broadcast there is never a moment without an inbound package, and never more than 0.05 s without an answer under way.
- Known: the last answers are still travelling 0.3 s into the broadcast. Ring and rain as in round 12.

## Feedback, round 13 (Alex, 20 Nov 2026)

Before he had seen round 13: keep the flow and all kinematics, but **the bell curves are overlooked.** Once they stand they should be traced over once and light up briefly: "Nicht übertrieben, immer noch subtil, aber etwas mehr als gerade."

### What Claude changes for round 14 (Claude's decisions, to be judged)
Why they are overlooked: the outline is a hairline that reaches its full strength for one instant and is already fading.
- The outlines stand 0.35 s earlier and stay 0.5 s longer; the baseline leaves with them.
- One pass per bell, left to right, like a pen going over the curve: a small soft light runs along the outline in 0.6 s, the right bell 0.12 s after the left. Behind it the curve glows as a soft band and settles back within about a second.
- No star and no camera move changes.

## Feedback, round 13, second part (Alex, 20 Nov 2026)

- **Version B is discarded.** Only A (same length) goes on.
- **No broadcast to all at once.** Today it is a pulse that hits everyone within a very short interval. Instead the centre shoots single packages outward at random, each along its own small channel, like the ones coming in. It begins earlier, while packages still come in, and gets faster and faster: "Es ist nicht ein Boom, sondern es steigt einfach an."
- Stars that are hit light up. The ones hit at the beginning do not rise yet; once it swells, the ones hit light up briefly and then rise. The rising is spread out more. The total length stays.

### What Claude changes for round 15 (Claude's decisions, to be judged)
- One version, 13.42 s; the switch and the second file go.
- One outbound stream instead of answers plus broadcast: each of the 600 stars gets one package, in random order, the first arriving at 4.76 and the last at 7.20 as before, sparse at first (about 18 by 5.25, 56 by 5.6) and dense at the end (about 55 per tenth of a second). Every package travels 0.45 s. A giver gets its package only after its own gift has arrived.
- Early packages look like the single answers of round 13, late ones like the finer streaks of the broadcast, so the dense end does not turn white.
- A star lights up when hit and stays lit. Hit from 5.6 on, it rises 0.12 s later. The roughly 56 stars hit before 5.6 keep orbiting and start to rise between 5.72 and 6.5, mixed in with the first risers.
- The stars reach the top line at the same moments as before, in the order in which they started; the early ones therefore rise more slowly (about 2 s), the last ones in about 1.1 s. Rain, ring and end stay.
- The centre grows on until 6.5 and dims only after its last package has left (6.75). Camera untouched.

**Rounds 14 and 15 are built and published (20 Nov 2026), not judged yet.** One file, 13.42 s. Not looked at by Claude; numeric checks only.
- Bells: outlines stand from 9.37 and leave between 10.34 and 10.84 together with the baseline. The pass runs 9.37 to 9.97 on the left bell and 9.49 to 10.09 on the right. Against the bare background the traced stretch is 2.3 times (left) and 2.0 times (right) as strong as the old outline at its best moment. It took three rounds: Claude's first measure counted too much dark background, and the glow points were too small at this camera distance (now size 10).
- Stream: packages leave the centre from 4.31 to 6.75 and arrive from 4.76 to 7.20; arrivals per tenth of a second climb from 1 to 53 without ever falling. At most 218 packages in flight (at 6.75). 57 stars are hit before 5.6 and start to rise between 5.73 and 6.50; the other 543 rise 0.12 s after their hit. Rise takes 1.13 to 2.02 s. Order unrelated to position (correlations below 0.05).
- From 5.6 to 8.2 at least 89 stars are rising or have a package on the way; no lull.
- Camera identical to round 13 at every moment; star positions identical until 5.70; the stars reach the line at the same set of moments; rain starts 0.03 s later; ring, wordmark and end unchanged.
- Known: the centre stays large and bright until 6.75 instead of dimming from 5.6, so between 6.0 and 6.9 there is about three times as much pure white around it as before in those moments (at its worst 1.4 times the old peak). Claude left it, because he asked for the centre to keep lighting up; a fix is known (cap its brightness at 1.05 while it holds). The stream ends at its highest rate and then stops; a tail-off is possible. Because the stars now reach the line in another order, different stars stand at the bells and the white there shifted a little.

## Feedback, round 15 (Alex, 20 Nov 2026)

Before a verdict on the stream: **"MEjority" comes too late.** Today it appears only after the shine has gone round the finished ring. It should come in from left to right while the ring is still forming, shortly before it closes, and already be there when the shine runs round.
He also wants the old version with the pulse broadcast kept, not deleted: it is saved as `cloud/archive/round13-a.html`.

### What Claude changes for round 16 (Claude's decisions, to be judged)
- The word is written in from left to right between 10.5 and 11.2 s, in place, with a soft edge. The ring's last star arrives at 11.52; the shine runs 11.2 to 12.2 with the word already standing.
- Nothing else. The end stays at 13.42 s, so the finished picture now rests for 1.2 s; it could end up to 0.7 s earlier.

**Round 16 is built and published (20 Nov 2026), not judged yet.** Not looked at by Claude; numeric checks only. Everything drawn in 3D is identical to round 15 at every moment. The edge of the wipe is at the middle of the word at 10.85; from 11.2 the word stands. No star crosses the word's area between 10.5 and 11.6. When the wipe starts the thread of stars is running round the ring but none has reached its final place (the first does at 10.77); when the word stands, 323 of 600 have. The agent proposed a later wipe (10.8 to 11.4); Claude kept the earlier one, because the word is to stand when the shine starts at 11.2.

## Feedback, round 16 (Alex, 20 Nov 2026)

- **A slow-motion mode for the player**, first of all.
- **The centre should send outward even earlier:** the first packages at 4.2.
- **The rise starts too abruptly.** From 5.8 to 7.3 everyone sets off at once. Single stars could already move at 5.2, a few more at 5.7.
- **"MEjority" at 10.2 already, and shinier:** not just a soft blend from left to right; the fade-in itself should carry one gleam across the word. Fully there around 10.9 to 11.0. Then the ring closes (11.5) and the shine round the ring follows as today.

### What Claude changes for round 17 (Claude's decisions, to be judged)
- Player: a speed button, 1× / 0.5× / 0.25× / 0.1×.
- The stream starts 0.11 s earlier (first package leaves at 4.20) and still ends at 7.20.
- A star rises 0.12 s after its hit if it is hit from 5.08 on, so the first rise at 5.2 and then as many per moment as are hit: a few at first, steadily more. Only the roughly 11 stars hit before that wait, lit, and set off between 5.2 and 6.0.
- The line is reached at the same moments as before, so the earliest risers float up for about 2.5 s. Rain, ring, end unchanged.
- Word: wipe from 10.2 to 10.95; a narrow band of warmer light rides just behind the edge inside the letters, with a faint glow around them; afterwards the word is plain.

**Round 17 is built and published (20 Nov 2026), not judged yet.** 13.42 s. Not looked at by Claude; numeric checks only.
- Speed button next to play: 1× / 0.5× / 0.25× / 0.1×; it only slows playback, the time shown stays film time.
- Packages leave the centre from 4.20 to 6.75. Arrivals per tenth of a second climb from 1 to 50.
- Rise: first star at 5.21; starts per tenth of a second from 5.2 on: 8, 12, 11, 14, 16, 16, 19, 23 … 50 (round 16: 15, 30, 27, 29 … from 5.7). 12 stars are hit before 5.08 and set off between 5.27 and 5.94. Rise takes 1.13 to 2.54 s; an early riser is visibly off its orbit about 0.15 s after it starts.
- From 5.0 on at least 38 stars are rising or have a package on the way, 250 at 6.0.
- Camera identical; the line is reached at the same set of moments; rain, ring, bells, end within 0.02 s of round 16.
- Word: wipe 10.20 to 10.95, band of light 18 % of the word's width just behind the edge, glow strongest at 10.58. The agent added a fade-out of the band over the last fifth of the reveal, otherwise it would have vanished in one step at the right end; Claude accepts that. No star crosses the word.
- Known: when the word starts at 10.2 no star has touched the ring yet; when it stands (10.95), 145 of 600 have. The gleam is tested in Chrome only, not in Safari. White around the centre as in round 15 (peak slightly lower).

## Feedback, round 17 (Alex, 20 Nov 2026)

The rise can start even earlier: a star hit at 5.0 has not moved yet. **Every star should begin to rise as soon as it is hit.** (This takes back his earlier wish that the first ones hit only light up.)

### What Claude changes for round 18 (Claude's decision, to be judged)
- Every star rises 0.12 s after its hit; the waiting group is gone. Line times unchanged, so the earliest float up for about 3 s.

**Round 18 is built and published (20 Nov 2026), not judged yet.** Not looked at by Claude; numeric checks only. First rise at 4.77, the next at 4.91; starts per tenth of a second from 4.7: 1, 0, 2, 4, 5, 7, 8, 11 … 50. Rise takes 1.13 to 2.98 s; even the earliest are visibly off their orbit after 0.14 to 0.19 s and have moved 16 to 32 % of the cloud radius after half a second. They stay inside the frame. Camera identical; rain, ring, bells, word, end unchanged.

## Verdict (Alex, 20 Nov 2026): round 17 stays, the flow is done

Round 18 was "ein Schritt rückwärts", the version before "deutlich besser". **Round 17 is restored and is the final state of this draft.** He will not work on this flow any further for now: "Gute Arbeit. Herausragendes Ergebnis."
What that settles: the first stars hit (before 5.08 s) only light up and wait; rising from 5.2 s as a gentle ramp is right. Round 18 is kept in git only (commit e23782e).
Still open from earlier, not asked for: the final version in other tools, a short 5 to 7 s version, a test on a real iPhone (the word's gleam is checked in Chrome only).

## Round 19: sliders for tuning (Alex, 20 Nov 2026)

One wish after the verdict: the rising stars accelerate slowly and hold a slow speed; they should accelerate faster and to a higher speed (about 50 % more of each). And he wants to tune things himself with sliders, defaults being the current version: how much the centre grows and glows, its halo when packages from outside hit it, acceleration and top speed of the rise, when the rise begins, how many of the centre's rays are visible ("bei vielen Strahlen sieht es einfach too much aus"; all stars still rise), thickness and length of the packages in both directions (the head itself more elongated), strength of the gleam on the bells.

**Built and published (20 Nov 2026).** A foldable panel "Regler" under the player with 14 sliders, a reset per slider and for all, and a line of text with the changed values to copy and send to Claude. With all sliders at default the film is identical to round 17. Not looked at by Claude; numeric checks only.
- Claude's decision for the rise: each star's start and arrival on the line stay fixed, so more acceleration and speed means it gets going sooner and faster and then nestles longer into the line. Nothing waits on the line; the rain is untouched.
- Limits found while building: top speed below today's is not possible with a smooth start and landing (values under 1 do nothing); very high top speed without more acceleration is capped (shown in the label). Lines cannot get thicker in the browser, so "thickness" of outbound packages changes their glint and brightness, and of inbound ones the head and trail but not the hair line. "Aufstieg ab" late (towards 6.5) makes some stars dash up in 0.35 s, because their arrival stays fixed. The elongated head is built from overlapping points; how it reads is unchecked.
- Next: Alex sends his values, Claude makes them the defaults and removes sliders that are settled.
- **Round 20 (21 Nov 2026):** at his wish the panel sits to the right of the film from 820 px window width, so nothing scrolls; on a phone it stays below. A second Opus agent reviewed it on screenshots at six window sizes and found that on short windows the buttons and the values line scrolled out of view; fixed, they now stick to the bottom of the panel.

## Rounds 20b to 22: player tools (20 to 21 Nov)

- Panel on the right from 820 px window width; its footer (buttons, values line, key help) always stays visible.
- Space bar plays and pauses wherever the focus is; arrows step 0.1 s (Shift 1.0 s).
- Marks: Shift+1 to 9 sets a mark at the playhead (again on the same spot removes it), 1 to 9 jumps to it. Marks survive a reload.

## Round 23: arrival and dwell at the top (21 Nov)

Alex's wish: arriving at the top and falling should overlap as one even process; the first may fall before all have arrived; the film may get shorter.

Found in the code: stars never waited for each other. Each fell 0.05 to 0.55 s after its own arrival; the first fell when about 10 % were up. It looked like "all gather, then fall" because all 600 arrive within 0.7 s.

Built (Claude's decision, two sliders instead of one in percent):
- `topSpan` "Ankunft oben über", 0.70 to 1.60 s, default 0.70. The last arrival stays at 8.45 s, the first moves earlier. A rise lasts at least 0.35 s.
- `topDwell` "Verweilen an der Decke", factor 0 to 4, default 1. At 0 a star falls the moment it arrives; at 4 a full bar gathers.
- Everything after the rain (ring, wordmark, gleam, end) shifts by the change of the last landing. Shortest film 12.86 s (dwell 0), longest about 15.0 s (dwell 4). The values line ends with "Ende=".
- The chart lines fade in earlier when the first arrival is earlier; the bells grow only after the lines are drawn.

Limits: `topSpan` was first built up to 2.5 s. The reviewer rejected that: stars lay at the top before the line was drawn and the row was slanted while the camera still tilts (6.2 to 8.2 s). Hence the cap at 1.6 s. At 1.6 the lines still swing in slightly slanted between 6.25 and 7.0 s. More spread would need the camera tilt to move earlier.

## Round 24: sliders in sections (21 Nov)

The 16 sliders are grouped in six sections in film order, each with its film time at default: Pakete nach innen, Zentrum, Strahlen nach außen, Aufstieg, Decke und Regen, Glocken. Known: the times in the headings are fixed and do not follow the sliders.

## Round 25: timetable sliders (21 Nov)

Alex could not set the rhythm with a stretch and a factor: "Die Stellschrauben, die ich bräuchte, gibt es gerade noch nicht." He wants to set when stars fall and how long rising and falling overlap.

Built (Claude's decision): `topSpan` and `topDwell` are gone. A section "Fahrplan: Aufstieg und Regen" holds five sliders in film seconds: `riseFrom` (Aufstieg ab), `topFirst` (Erste oben bei, 6.85 to 8.40), `topLast` (Letzte oben bei, 7.20 to 9.50), `fallFirst` (Erste fallen bei, 6.85 to 10.00), `fallLast` (Letzte fallen bei, 7.20 to 11.00). Defaults are today's exact times (7.75, 8.45, 7.82, 8.96). Each star's arrival and leave are today's times mapped linearly onto the new spans; no star falls before it is up; a rise lasts at least 0.35 s. Below the sliders a timetable picture: three bars (steigen, oben an, fallen), the overlap as a band, a line for the playhead, and a text line with overlap, most stars at the top at once, end of rain, end of film. `riseAcc` and `riseVmax` sit in their own section "Aufstiegskurve": they only shape the curve, the duration comes from the timetable.

## Round 26: coupling, stream and camera in the timetable (21 Nov)

Alex's wish: move several timetable sliders together by the same amount, and more room towards earlier times.

Found by the builder: "Aufstieg ab" (`riseFrom`) only steers the 12 stars that are hit before it. All others rise 0.12 s after their hit, so the stream from the centre decides when the rise begins.

Built (Claude's decisions):
- Every timetable slider has a checkbox; checked sliders move together by the same amount. If one reaches the end of its range the whole group stops, so the gaps stay.
- `streamShift` "Strahlen nach außen ab" (first departure, 4.05 to 4.20, default 4.20): moves the whole stream. Not earlier than 4.05 because the centre is barely visible before.
- `hitLast` "Letzter Treffer bei" (5.50 to 7.50, default 7.20): the stream is spread between the first hit and this time. Earlier means a shorter, denser stream and an earlier rise for everyone. The centre dims and fades with the end of the stream.
- `camStart` "Kamera kippt ab" (4.80 to 6.20, default 6.20): moves the camera tilt and the spin. `topFirst` may go down to 5.45, but not earlier than 0.65 s after the tilt begins.
- Timetable picture: bars for stream and camera added; the text line starts with the duration of the rise (shortest, longest, median).
- Coupling stream start, last hit, rise start, first up and last up and moving them together keeps the rise duration (checked: 1.13 / 1.46 / 2.54 s before and after).

Limits: earlier than this needs act one (star, cloud, giving) to be shortened. With `hitLast` at 5.50 a held giver keeps the effective last hit at 5.80.

## Round 27: the timetable is a chain (21 Nov)

Alex: "Der Beginn von etwas ist ein fester Zeitpunkt. Und der wird dann verschoben." If giving starts 2 s later, everything after it starts 2 s later. The camera move from one star to the turning cloud (0 to 3.3 s) is never changed. He also wants to set how many give, the cadence of single answers, and start, length and reach of the broadcast (rounds 28 and 29).

Built (Claude's decisions):
- Every timetable slider stores its distance to its predecessor and shows the resulting film time, e.g. "4.20 s (+0.90 nach Geben)". Chain: Geben beginnt (new, `giveStart`, up to 3 s later) → Strahlen nach außen ab → (Letzter Treffer, Aufstieg ab, Kamera kippt ab → Erste oben → (Letzte oben, Erste fallen → Letzte fallen)). Ring, wordmark and end follow the rain as before.
- The coupling checkboxes of round 26 are gone; the chain replaces them.
- The pause before giving: an inner clock for camera and depth eases to a halt and eases back in; the cloud's turn keeps running up to full speed on film time (63° in a 2 s pause), twinkle runs on. Step label "Die Wolke kreist".
- The section "Fahrplan" is first in the panel, its picture directly under the heading.

Known: with a long pause 2 to 4 of the 18 givers are outside the frame when they give (to be fixed when the choice of givers becomes dynamic). A short pause (0.5 s) shows a slight hesitation of the camera.

## Round 28: answers and broadcast as two phases (21 Nov)

Built (Claude's decisions): the stream outward has two phases. Answers: single packages from "Antworten beginnen" (`streamShift`) until the broadcast, with a mean rate `ansRate` (1 to 20 per second, default 5) and irregular gaps. Broadcast: starts at `bcStart` "Broadcast beginnt" (default +0.00 after the answers, so by default there is no separate answers phase and the film is as before) and ends at `hitLast`; it reaches all remaining stars with today's swelling curve. Rise and camera tilt now hang on the broadcast. Stars hit by an answer light up and wait until the rise begins.

Reviewer: the single answers are hard to see as single packages; the chart lines appear at a fixed time instead of following the first arrival when everything is later. Both go into round 29.

## Round 29: giving adjustable, answers easier to see (21 Nov)

Built (Claude's decisions):
- `giveCount` "Wie viele geben" (4 to 40, default 18) and `giveSpan` "Geben dauert" (0.5 to 5.0 s, default 1.45). Nothing in the chain hangs on the span, so giving may run on into answers and broadcast. Givers are chosen for their actual give time so that all are in the frame, also after a long pause (15 of 18 stay the same). The centre grows with the share of arrived packages.
- Answer packages are longer and brighter than broadcast packages; the hit star lights up stronger for a quarter second (soft, no white flash); the centre pulses slightly with each answer.
- The chart lines follow the first arrival in both directions.

State of the timetable after rounds 27 to 29, in chain order: Geben beginnt, Wie viele geben, Geben dauert, Antworten beginnen, Antworten pro Sekunde, Broadcast beginnt, Broadcast endet, Aufstieg ab, Kamera kippt ab, Erste oben, Letzte oben, Erste fallen, Letzte fallen. At default everything is the film of round 17, bit for bit.

Known: the panel is 2.3 screens long, the timetable alone is higher than the window. Before 5.2 s the answers get lost among the incoming packages. 40 givers in 0.5 s is a dramatic star burst. The hint "n Geber starten später" is hard to understand.

Next: Alex tunes and sends his values line; Claude makes them the defaults and removes settled sliders.

## Round 30: Alex's model, five staggers (21 Nov)

Trigger: with "Erste fallen" and "Letzte fallen" at the left stop all stars still gathered at the top before the first fell. Three causes, found one after the other: (1) with a steep rise curve a star crept the last percent for up to 1.7 s and only counted as arrived at the end; (2) a star that leaves at once started its fall from rest and hardly moved for 0.2 s; (3) stars did not leave the line in the order they arrived, so early arrivals could lie long. Claude's first two explanations to Alex were wrong.

Alex's model, in his words: a stagger ("Staffelung") is two times, first and last. There are five: rise starts (leaving the cloud), arriving at the line, leaving the line, arriving in the distribution, leaving the distribution. Two limits, the same everywhere: the first cannot leave before the first has arrived; the last cannot leave before the last has arrived. "Arrived" means: you see it there. Before that the story is blocks: the star and the zoom out (never changed), the cloud turning (length adjustable), outside to inside (start, mean cadence, irregular), inside to outside (same), broadcast.

Built:
- Ten sliders as five pairs side by side: `startFirst/startLast`, `topFirst/topLast`, `fallFirst/fallLast`, `landFirst/landLast`, `ringFirst/ringLast`. Each first hangs on the first before it; each last hangs on its own first. `riseFrom` and `camStart` are gone; the camera tilt follows the first arrival at the line.
- Leaving the line follows the order of arrival: if the two pairs are equal, every star leaves the moment it touches the line. A later or longer leaving pair adds lying time.
- Stars without lying time bounce: they hit the line with speed and fall on with a starting speed. Stars that lie behave as before.
- With a steep rise curve the creeping end is cut off. Side effect: above a middle setting "Beschleunigung" and "Höchsttempo" hardly differ any more.
- The wordmark hangs on the start of the ring.
- At default the film is still round 17, bit for bit.

Measured for Alex's case (leaving pair equal to arriving pair): no star lies; at most 198 stars in the top 6 % of the height instead of 429 (default film 548); visible rain 0.15 s after the first arrival instead of 0.38 s.

Known: falls last up to 1.3 s in that case because landing still keeps its old order. Leaving the distribution late lets the heaps stand still. The panel is 2.6 screens long.

Next (round 31): the front part in Alex's model: length of the turning cloud as a duration, cadence for outside to inside.

## Round 31: loop over a range, renaming (21 Nov)

- Loop: I sets the start at the playhead, O the end, L switches the loop off and on (with or without Shift). Two handles on the time axis, a button "Schleife" under the axis. The film keeps looping while sliders are changed. Kept across reloads.
- At Alex's wish "Geben" is now "Von aussen nach innen" and "Antworten" is "Von innen nach aussen" everywhere (in the page with the German sharp s).
- No reviewer for this round, at Alex's wish: small control tasks go without one.

## Round 32: "Letzter startet" had no effect (21 Nov)

Cause: by default the last start lies only 0.12 s after the last hit, so the rule "no start before the own hit" held almost all stars when the slider went earlier. Fix: the stagger leads, the broadcast follows. If the last start is earlier, the broadcast ends earlier automatically (hint under "Broadcast endet"). Towards later the slider already worked.

## Round 33a: the timeline is the main control (22 Nov)

Alex: "Ich würde gerne den Fahrplan tatsächlich auf der Timeline verschieben. Das wäre das Endgame, um diese Animation zu kontrollieren." Setting values and watching the result were too far apart.

Built (Claude's decisions): from 1100 px window width the film stands on the left and a timeline fills the rest. A ruler carries the playhead, the marks and the loop range. Eleven rows, each a bar from first to last: Kamerafahrt (fixed), Wolke dreht sich, Von außen nach innen, Von innen nach außen, Broadcast, Aufstieg startet, Linie: trifft ein, Linie: verlässt, Verteilung: trifft ein, Verteilung: verlässt, Kreis und MEjority (derived). Drag a bar: its start moves and everything later moves with it. Alt + drag: only this bar. Drag an edge: first or last. Double click: default. Film and loop keep running while dragging. If a limit applies, the bar shows what is in effect and a dashed outline shows what was set; the reason stands in a status line.

The old slider list still stands below the timeline (to be replaced in 33b by a detail strip per row). Below 1100 px everything is as before.

Reviewer found and the builder fixed: arrow keys moved a selected row instead of the playhead (the selection is removed); Alt + drag shrank the bar instead of moving it.

- 22 Nov, fix after Alex's screenshot: an edge is now grabbed where it is drawn (the value in effect), not at the hidden set value; towards earlier the limit holds and the status line says why. The last star leaving now lies exactly on the set time.

## Round 34: multi-selection and undo (22 Nov)

- Click an edge to mark that end, click a bar to mark both ends; clicks add up, Esc or a click on empty space clears. Dragging a marked end moves exactly the marked ends by the same amount, everything else stays. If one reaches a limit the whole group stops and the status line names it.
- Cmd+Z undoes, Cmd+Shift+Z redoes, up to 100 steps; each drag and each slider change is one step.
- Arrow keys always move the playhead.

## Round 35: hardening the timeline (22 Nov)

Alex after round 34: sometimes a drag did nothing, sometimes "alles zerspringt", and Cmd+Z did not bring it back. Round 34 had gone out without a reviewer; that was Claude's mistake.

Causes reproduced by the builder: (1) a lost release (leaving the frame, window blur) left a drag hanging, and the next mouse move without a button kept dragging; (2) the 250 ms click delay swallowed quick clicks and fired a marking into the following drag; (3) a forgotten marking turned a normal drag into a group move; (4) changes made outside a drag were not in the undo history; (5) aligning to the value in effect moved ends that should stay.

Fixed: every drag is computed from its start state and ends on release, cancel, blur or a move without a button; the undo history takes the state at the start of a drag and records every change; every press takes the keyboard focus; an orange bar shows when ends are marked; a body drag is a group move only if both ends are marked; marking is instant; a safety net discards a step that would move a fixed end. Random test of 300 actions: 4 violations before, 0 after.

Not reproducible with a real mouse: the lost release (only with synthetic events). Cmd+Z cannot reach the page while the focus is in the surrounding app; it works from the first click into the page.

- Round 35b (22 Nov), found by the reviewer: the new orange marking bar pushed all rows down by 37 px when it appeared, so click-then-drag grabbed the wrong bar. The bar now has a fixed reserved place; rule for the timeline: nothing the user does may move a row. Cmd+Z during a drag is ignored; Esc aborts a drag. Lesson: interaction features go to the reviewer, who tries to break them with a real mouse.

## Round 36: below only what the timeline cannot set (22 Nov)

At Alex's wish the list under the timeline holds only the 15 sliders that are not times, in five groups named like the timeline rows: outside to inside (how many, package thickness and length), centre (size, brightness, pulse, halo, halo size), inside to outside and broadcast (per second, visible share, package thickness and length), rise (acceleration, top speed), bells (gloss). No scrolling from 1280x800 up. Below 1100 px the full list stays, because there is no timeline there.

## Round 37: broadcast may be narrower (22 Nov)

At Alex's wish the broadcast can be dragged down to 0.2 s (was 1.6 s). What adapts: stars whose own package is still on its way in are hit later, so the last hit in effect stays around 5.80 at default (15 stars); the bar shows that dashed. Measured brightness peak of the picture against the default film: 2.19 times at 0.2 to 0.5 s, 1.90 at 1.0 s, 1.49 at 1.4 s, 1.39 at 1.6 s. Nothing was dimmed.

## Round 38: top speed that works, ranges per slider (22 Nov)

Alex: "Das Höchsttempo ist mir immer noch viel zu niedrig", and he wants to set lower and upper bound of sliders himself, with a gear at each slider.

- Finding: in his saved setting the slider stood at 2.5 but the peak was only 1.48 times the average speed; the old curve capped early.
- `riseVmax` now means peak speed relative to the average speed of the flight. The default film equals 1.5 (was labelled 1). It works up to 6, with a widened range up to about 12 (less if the peak lies very early). Values saved before this round are multiplied by 1.5 when loaded. `riseAcc` sets how early the peak lies.
- The average speed itself comes from the timeline: the distance between "Aufstieg startet" and "Linie: trifft ein".
- Each of the 15 sliders below the timeline has a gear: a small popover with lower bound, upper bound, "Bestätigen". Ranges are kept; hard limits per slider remain.
- Under the timeline: "Aufstieg: Spitze x-mal Durchschnitt, mittlere Flugzeit …".

Reviewer: in Alex's setting the flights last only 0.35 to 0.70 s, so the difference in top speed is hardly visible there; at ratio 6 a star covers about a quarter of the height in one frame.

## Round 39: the rise is accelerate, fly, brake (22 Nov)

Alex with top speed 6: stars shot up near the cloud and crawled from half way on, "physikalisch totaler Schwachsinn". He was right: start and arrival come from the timeline, so distance and flight time are fixed, and a peak far above the average forces a crawl afterwards. Round 38's "peak relative to average" was the wrong model (Claude's).

New model: a star accelerates, flies at top speed, brakes before the line. Two sliders replace `riseAcc` and `riseVmax`: `riseIn` "Beschleunigen (Anteil des Flugs, %)" and `riseOut` "Abbremsen vor der Linie (Anteil des Flugs, %)", both 0 to 100, default 50 / 50, which is exactly the film of round 17. Between the two phases the speed is constant. Top speed results from them and is at most 1.5 times the average. The absolute speed is set in the timeline: the closer "Linie: trifft ein" is to "Aufstieg startet", the faster. Stars that bounce do not brake.

- Round 40 (22 Nov): at Alex's wish the list under the timeline has no scroll area of its own; the right column grows and the whole page scrolls, the film stays sticky on the left.

## Round 41: the rise starts with the hit (22 Nov)

Alex: "Könnten wir nicht sagen, dass der Aufstieg bei einer Kugel startet, wenn sie einen Strahl erhalten hat? Einen Aufstiegsstart brauche ich gar nicht setzen." Yes: that is how the film worked originally.

- `startFirst` and `startLast` are gone. A star starts `riseDelay` after its hit ("Start nach dem Treffer", default 0.12 s, 0 to 2 s). Start and end of the broadcast decide the stagger of the rise. The rule of round 32 (last start squeezes the broadcast) is gone too.
- Stars hit before the broadcast is 0.43 s old, including all stars hit by single packages, start gently staggered then, as before.
- The row "Aufstieg startet" stays in the timeline as a derived row (grey, display only). "Linie: trifft ein" hangs on the earliest start.
- So four staggers remain adjustable: arriving at the line, leaving the line, arriving in the distribution, leaving the distribution.

Effect on Alex's saved setting of 22 Nov: his broadcast is no longer squeezed (ends 8.60 instead of 8.19 in effect), starts run 6.86 to 8.72, and since his line lies almost on the starts, 580 stars arrive later than set (a flight takes at least 0.35 s); the last arrives at 9.07 instead of 8.71.

## Round 42: how long the first ones wait (22 Nov)

Alex disliked that the rise starts about 1 s after the broadcast begins: packages fly, nothing happens, then the stars move slowly. The offset is 0.45 s flight of the package + 0.43 s gentle onset (stars hit at the very beginning wait, his wish of round 15) + 0.12 s delay after the hit. New slider `riseWait` "Die ersten warten (s)", default 0.43, 0 to 1.5. At 0 every star starts `riseDelay` after its hit; with both at 0 the rise begins with the first hit, 0.45 s after the broadcast bar begins.

- Round 43 (22 Nov): the left edge of the row "Aufstieg startet" can be dragged; it sets how long stars wait after the hit (first `riseWait` down to 0, then `riseDelay`). A mark in the broadcast bar shows the first hit, a dashed connector shows the wait ("wartet 0,56 s"). Lesson: a control belongs where the user sees the effect, here in the timeline, not in the list below.

## Round 44: no separate rise event (22 Nov)

Alex's rule, in his words: "Der Aufstieg für einen Stern beginnt, wenn er vom Broadcast erreicht wurde. Und jeder Stern erhält einen Broadcast. Sichtbar sind halt nur so viele, wie ich einstelle. Jeder Stern wird getroffen, dann leuchtet er für sich eine Weile und dann steigt er auf."

- Start of a star = its broadcast hit + `riseDelay`, now labelled "Leuchten vor dem Aufstieg (s)", default 0.12 s. `riseWait` and the gentle onset of the first ones are gone.
- The row "Aufstieg startet" is removed from the timeline (10 rows). A faint hatching in the broadcast bar shows when the hits lie.
- Every one of the 600 stars gets a broadcast package. Single packages "von innen nach außen" are extra: the star lights up, but rises only after its broadcast hit. `raysOut` only decides which packages are visible.
- **The default film changes** (with Alex's knowledge): the 12 stars hit first no longer wait; they start 0.12 s after their hit and fly up to 3.1 s. From the first arrival at the line (7.75 s) everything is as in round 17. The old state is in git (commit be0dff8 and before); Alex declined a separate archive copy.

## Round 45: start of the film adjustable, glow on the hit as sliders (23 Nov)

Alex: "Leuchten soll sofort passieren, wenn sie getroffen werden. Und dann steigen sie auf." and "Man müsste einstellen können, wie lange man still den Stern sieht, dann wie lange es dauert zum Rauszoomen." He also said the old rule "few questions" no longer fits here: for anything that changes how the film behaves, I list my assumptions first and build after his answer.

- Two film times at the start: `camHold` "Stern steht" (default 1.15 s, 0 to 5) and `camDur` "Kamerafahrt" (default 2.15 s, 1 to 10). Two rows in the timeline (11 rows), right edge draggable, everything later follows. An inner camera clock stretches path, zoom, 2D-to-3D transition, fade-in of the neighbours and the spin-up of the cloud; twinkle stays on film time. A speed ramp of ±0.5 s at the end of the move avoids a kink when `camDur` differs from the default.
- Group "Stern beim Treffer und Aufstieg": `glowIn` (default 0.05 s, was a fixed 0.3 s), `glowBright`, `glowSize` (factors on the gain of +35 % brightness and +20 % size), `riseDelay` (now counted from full brightness), `glowFade` (gain fades during the flight, default 0), `riseIn`, `riseOut`.
- Start of a star = broadcast hit + glowIn + riseDelay. The default film is 0.05 s longer (T_END 13.46726).
- Lesson: the round-44 complaint ("rises, then lights up") came from two silent assumptions of mine (0.3 s glow kept, 0.12 s delay from the hit).

### Round 45c (23 Nov): reviewer rejected round 45

- Severe, found by the reviewer: two default films. A fresh load never rebuilt from the parameters and kept the snapshot film without `glowIn` (end 13.42, "!" in four rows); after "Alle zurücksetzen" the new one ran (end 13.47). Fixed: the page always builds from the parameters on load; one source for "is default". Lesson: the builder's tests always clicked "Alle zurücksetzen" first and never saw the fresh state; acceptance must include a fresh load with empty storage.
- The first star's fade-in runs on film time (not stretched by `camHold`).
- Below 1100 px the panel no longer scrolls on its own; the whole page scrolls.
- Marks and loop stay film times when the camera move changes (unchanged decision; Alex informed).

### Round 46 (23 Nov): mark 0

Shift+0 sets mark 0 like 1 to 9; key 0 jumps to it, and to the start of the film when no mark 0 is set.

### Round 47 (23 Nov): undo hardened

Alex: "Command Z geht nicht. Jetzt hat sich wieder voll viel verändert." Most likely cause (builder's reading, not confirmed by Alex): the undo history was lost on every reload, and a newly published version is a reload. Now the history lives in localStorage (`cloud.hist.v1`, at most 100 steps); Cmd+Z also works with the gear popover open; the status line names what was undone. Known: a stored state from before round 45 runs 0.05 s later from the first start on, because `glowIn` is new.

### Round 47b (23 Nov)

Reviewer findings on undo fixed: Cmd+Z ignored during a slider drag (one drag = one step), a damaged stored history is discarded on load, the status line uses the names of the UI, "Werte kopieren" has a fallback when the clipboard is blocked in an embedded frame.

### Round 48 (23 Nov): Cmd+Z on a German keyboard

Real cause of "Command Z geht nicht": undo was detected by key position (`e.code === 'KeyZ'`). On a German QWERTZ keyboard the key printed Z reports `KeyY`, so Cmd+Z never arrived. Builder and reviewer always tested with US key codes. Now letters (Z, Y, I, O, L) follow the printed key (`e.key`); digits stay on `e.code`. Lesson: test shortcuts with a German layout (key z, code KeyY); my earlier explanation (history lost on reload) was a guess and wrong for his case.

### Round 49 (23 Nov): Shift+click marks a whole row

Alex: "Wenn ich mit Shift auf Zeilen drücke, dann soll die ganze Zeile mit Anfang und Ende markiert werden." Shift+click anywhere in a row marks all draggable ends, again clears them; Shift never starts a drag. Group move keeps its meaning: marked ends move together, unmarked ends keep their film time (the drag stops at a limit and names the reason). A marked end that already follows another marked end is not moved twice.

### Round 49c (23 Nov)

Status line texts after the reviewer: a normal drag while something is marked says so; stops read "kann nicht früher/später", "ist schon X s lang", "zwischen A und B bleiben mindestens 0,30 s"; ends that are the same moment are both shown as marked and count once (marking is now kept per moment, not per row).

### Round 50 (23 Nov): no tight upper limits for times

Alex could not push rows further back ("Warum sind da solche Limitierungen?"). Cause: every gap of the chain had a fixed maximum (6 s, some 3 to 10 s), chosen by me for a 13 s film. Now every time of the timeline may go up to 60 s, the film up to 120 s; only the limits the model needs remain (order, minimum flight 0.35, minimum fall 0.30, nothing before 0). The timeline always shows the whole film; the scale stays fixed during a drag and adapts on release.

### Round 50b (23 Nov): reviewer rejected round 50

Found by the reviewer: the 120 s limit could be exceeded through the camera edges (132.7 s); a loop behind the end of a shortened film trapped playback in the last 0.2 s. Fixed: one central 120 s check for every path; a loop behind the end switches off and keeps its times; marks behind the end are hidden and come back. Ruler: 1 s up to 20 s, 2 s up to 30 s, 5 s up to 100 s, then 10 s. Open, Alex to decide: during long pauses the line is almost still (twinkle runs at ±12 % but is hardly visible on near-white stars).

## Round 51: clip flags and embed mode (27 Nov)

Alex wants only a part of the film on the start screen of the app prototype (e.g. just the turning cloud), set in the editor with a start and an end flag "in der Spur", not typed. Agreed with the session that built the start screen (lib/splash.js, lib/intro-cloud/build.mjs): the clip travels in the values line, no video export for now.

- Editor: button "Ausschnitt", two green flags "Start" / "Ende" on the ruler (draggable; Shift+I / Shift+O set them at the playhead), switch "wiederholen", button "Ausschnitt ansehen". "Werte kopieren" appends `von=…; bis=…` and `schleife=1`. The loop (I/O/L) stays separate.
- Embed mode (`window.INTRO_EMBED = true` before load, `window.INTRO_VALS` = values line): no controls, no localStorage, stage fills the frame, 0.3 s fade-in from #0B1120 when the clip does not start at 0, messages to the parent `{cloudIntro:'start', end}`, `'end'`, `'fail'`; reduced motion shows the last frame. The prototype's build can drop its four string patches and read this file directly.
- For the other session: splash.js treats `end: null` as finite (isFinite(null) is true) and would fade out after 3 s with `schleife=1`.

### Round 51b (27 Nov): reviewer rejected round 51

Found by the reviewer: the sentence explaining "Ausschnitt" was cut off; a flag covered the knob of the playhead. Fixed: the sentence is the first, green sentence under the timeline; flags have their own strip at the top of the ruler and only the pennant can be grabbed; pennants flip outwards when start and end are close; the button stops a running preview; nonsense values (swapped, outside the film, not numbers) are swapped, clamped, or fall back to the whole film.

### Round 51c (27 Nov)

The knob of the playhead is now grabbable itself (13 px hit area below the 14 px flag strip, above the flags); pennants that sit beside their line get a short connecting stroke.
