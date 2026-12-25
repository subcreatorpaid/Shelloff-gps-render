# How GPS Finds Your Location - Animation, Colour and Asset Specification

Shell Off 3D (youtube.com/@shelloff3D). Document version 1.0, 21 Dec 2026. All values are taken from the project's own scene code (`proj/*.js`, `day.js`, `day_street.js`, `story_tab.js`, `so.js`) and the measured voiceover. Anything not confirmed is marked **[TBD - confirm with source]**.

## 1. Project Overview

| Item | Value |
| --- | --- |
| Working title | How GPS Finds Your Location (upload title suggestion: "How GPS Actually Finds You, in 3D") |
| Aspect ratio | 16:9 |
| Delivery resolution | 3840 x 2160 (4K UHD) |
| Frame rate | 30 fps (constant) |
| Duration | 26:04.44 = 26 s cold open + 6 s logo + 32 chapters + 7 s end hold (v2.6) |
| Chapters | 32 (one per script paragraph) + cold open, joined with hard cuts |
| Shots | 396 chapter shots (one per spoken sentence, split so no shot is longer than about 4.3 s) + 6 cold-open shots |
| Voiceover | Creator-recorded, 24 kHz mono, about 180 wpm, mastered to -14 LUFS integrated / -1 dBTP |
| Music | 5 original synthesised cues (A to E), -28 to -32 LUFS under narration, about -22 LUFS in the open moments of the cold open and in the tail (v2.6: section 8) |
| Target delivery | MP4, H.264 High, yuv420p, 4K30; AAC-LC 320 kb/s stereo 48 kHz; faststart |
| Renderer | three.js r170 WebGL2 in Chrome via the GetUpInside Studio kit; ACES Filmic tone mapping; 8 samples per frame |
| Core visual concept | Follow the blue dot backward: from a phone on a real daylight street, up through the atmosphere, to the GPS satellites and back. Near-real 3D places (no empty voids, no people), daylight outdoors, dark navy space and interiors, white pill labels and house number cards. |

## 2. Scene and Shot Breakdown

**v2.6: add 8 s to every chapter timecode below (cold open now 26 s, plus the 6 s logo).** Timecodes are film time (MM:SS.ss) assuming the 24 s cold open; they come from the voiceover sentence timings and may move by a few frames after final word alignment. Every chapter shot uses the **drift** move: the camera eases from position A to a point 5% closer to its look-at target over the shot (k = 0.55*linear + 0.45*smoothstep), so no cut lands on a still camera. Repeated shots in one sentence rotate the camera by +/-0.28 rad per repeat around the look-at and move 14% closer.

### 2.1 Sets

| Set | Shots | Subject / geometry |
| --- | --- | --- |
| orbit | 112 | Premium Earth (Realistic Earth 8K) with night lights on the dark side, cloud layer, fresnel atmosphere, real star field, GPS constellation |
| street | 74 | Daylight city intersection: 4 corner blocks + 2 back rows + 70-box distant ring, subway stairs, rooftop galvanised telecom tower, cafe table with phone, blue dot |
| board | 28 | Phone logic board: GPS antenna, receiver chip, signal sparks |
| park | 28 | Daylight city park: fountain, bandstand, friend with phone, distance rings |
| satclose | 24 | GPS satellite close-up: gold-foil bus, solar wings, atomic clock cutaway |
| highway | 17 | Highway service lane, cars as 3D models (Doppler / speed) |
| canyon | 16 | Glass-tower urban canyon: multipath bounce off curtain walls |
| survey | 16 | Survey site: tripod GNSS antenna on a known point (RTK) |
| atmos | 15 | Atmosphere slice: ionosphere / troposphere layers, signal path bending |
| die | 15 | Receiver chip die close-up: correlators, code patterns |
| line | 14 | Straight 1 km test path with two transmitters (worked example) |
| rural | 12 | Rural road, phone in car, open sky |
| house | 10 | Suburban house, Wi-Fi / cell assistance |
| timing | 9 | Timing site: GPS-disciplined clock (cell tower / grid) |
| station | 3 | Ground control station: radome, uplink dish |
| control | 3 | Master control room: orbit uploads |

### 2.2 Cold open (26 s, v2.7, voice recorded)

| Shot | Time | Picture | Camera | Voice (recorded) | Music |
| --- | --- | --- | --- | --- | --- |
| CO1 | 0.00 to 3.70 | Street corner and subway stairs from above; the blue dot's circle is too wide | crane down, p(-20,28,4) to p(-15,6.5,6), fov 40 | Somewhere above you, an atomic clock is ticking. | Cue A fades in |
| CO2 | 3.70 to 8.93 | Earth and the GPS satellites, signal links pulsing in cyan | pull back, travel 0.55 | It's twenty thousand kilometers away, and it has no idea you exist. | Cue A, dips under the line |
| CO3 | 8.93 to 12.77 | One satellite opens, showing its atomic clocks; orange cut edge | orbit 28 degrees | All it does is broadcast the time, and where it is. | Cue A, dips under the line |
| CO4 | 12.77 to 16.00 | Dive between glass towers; one orange ray bounces to the street | one take, p(-70,150,4) to p(-46,30,3), fov 46 to 54 | In the city, that signal can bounce off the glass. | Cue A, dips under the line |
| CO5 | 16.00 to 19.07 | Open country road, one car, new grass right up to the lens | rise from blade height, p(-52,1.15,9.5) to p(-44,4.2,10.5), fov 46 | Out here, it just falls from an open sky. | Cue A, dips under the line |
| CO6 | 19.07 to 26.00 | Up the subway stairs, along the street, down to the phone with its blue dot | one take: stairs, street, phone; fov 54, 48, phone | And your phone turns that whisper into one blue dot. / This is how GPS works. | Cue A, +2 dB swell just after the title line |

### 2.3 Chapter shots

| Shot # | Timecode | Dur (s) | Set / camera | Narration (sentence) | Overlays | Colour / lighting |
| --- | --- | --- | --- | --- | --- | --- |
| ch01_01 | 00:24.00 | 3.47 | street / stairs | You come up the stairs from a subway station and open your map. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch01_02 | 00:27.47 | 2.51 | street / phone | The blue dot puts you across the street. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch01_03 | 00:29.98 | 3.28 | street / aerial | Then it puts you halfway inside a building. | pill: Blue dot | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch01_04 | 00:33.26 | 3.08 | street / top | You take a few steps toward the intersection, and suddenly the dot lands on the corner where you're standing. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch01_05 | 00:36.34 | 3.09 | street / corner | You take a few steps toward the intersection, and suddenly the dot lands on the corner where you're standing. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch01_06 | 00:39.43 | 2.67 | street / phone | The phone can now tell you which way to walk. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch01_07 | 00:42.10 | 4.90 | street / over | But for a few seconds there, it seemed to think you could walk through walls. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch02_01 | 00:46.54 | 2.44 | street / corner | What changed between the stairs and the corner? | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch02_02 | 00:48.98 | 4.39 | street / phone | To answer that, we need to follow the blue dot backward. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch02_03 | 00:53.37 | 3.25 | board / ant | Past the map, past the phone's antenna, all the way to a set of clocks orbiting about twenty thousand kilometers above Earth. | pill: GPS antenna | Dark navy interior |
| ch02_04 | 00:56.62 | 3.25 | satclose / clocks | Past the map, past the phone's antenna, all the way to a set of clocks orbiting about twenty thousand kilometers above Earth. | pill: Atomic clocks; card: 20,200 km / GPS ORBIT ALTITUDE | Space navy, exp 1.5 |
| ch02_05 | 00:59.87 | 1.50 | orbit / wide | The satellites never look for you. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch02_06 | 01:01.37 | 3.37 | satclose / hero | They don't need to know you're there. | - | Space navy, exp 1.5 |
| ch02_07 | 01:04.74 | 2.93 | street / sky | Your phone works out where it is by listening to signals that were being sent long before you opened the app. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch02_08 | 01:07.67 | 2.93 | orbit / home | Your phone works out where it is by listening to signals that were being sent long before you opened the app. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch02_09 | 01:10.60 | 3.57 | orbit / close | And the key thing it measures is how late they arrive. | pill: Arrival time | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch03_01 | 01:13.70 | 3.52 | park / aerial | Let's start with a version you can picture without a satellite. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch03_02 | 01:17.22 | 3.35 | park / fountain | Imagine a friend is trying to meet you in a big park. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch03_03 | 01:20.57 | 4.38 | park / friend | They send you a message saying, “I'm three hundred meters from the fountain.” | card: 300 m / FROM THE FOUNTAIN | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch03_04 | 01:24.95 | 2.60 | park / aerial | That's useful, but it doesn't tell you where to go. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch03_05 | 01:27.55 | 3.83 | park / over | Three hundred meters north of the fountain works. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch03_06 | 01:31.38 | 1.93 | park / over | So does three hundred meters south. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch03_07 | 01:33.31 | 5.03 | park / aerial | Draw a circle around the fountain, and every point on the circle fits what your friend told you. | pill: Fountain | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch03_08 | 01:38.34 | 4.02 | park / band | Now they add that they're four hundred meters from the bandstand. | card: 400 m / FROM THE BANDSTAND | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch03_09 | 01:42.36 | 1.08 | park / aerial | Draw a second circle. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch03_10 | 01:43.44 | 5.20 | park / over | If the two circles cross in two places, you've got two possible meeting spots. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch03_11 | 01:48.64 | 3.03 | park / statue | One more distance, from a third landmark in a useful spot, can tell you which of those two places they're standing. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch03_12 | 01:51.67 | 3.02 | park / aerial | One more distance, from a third landmark in a useful spot, can tell you which of those two places they're standing. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch03_13 | 01:54.69 | 5.48 | park / aerial | At no point did your friend have to say which direction they were from the fountain. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch03_14 | 02:00.17 | 2.80 | park / low | The directions came out of the distances. | pill: Your friend | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch04_01 | 02:02.51 | 2.71 | park / over | That's the idea behind trilateration. | pill: Trilateration | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch04_02 | 02:05.22 | 3.70 | park / fountain | You might hear people call it triangulation, but triangulation uses angles. | pill: Angles | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch04_03 | 02:08.92 | 2.05 | park / low | Here, the measurements are distances. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch04_04 | 02:10.97 | 5.37 | orbit / home | And because a GPS receiver is working in three dimensions, the circles in the park become spheres. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch04_05 | 02:16.34 | 3.66 | orbit / high | If you're a certain distance from one satellite, you could be anywhere on the surface of a sphere centered on that satellite. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch04_06 | 02:20.00 | 3.66 | orbit / wide | If you're a certain distance from one satellite, you could be anywhere on the surface of a sphere centered on that satellite. | pill: Every point is the same distance | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch04_07 | 02:23.66 | 3.58 | orbit / high | A second sphere cuts the possibilities down to a ring. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch04_08 | 02:27.24 | 2.90 | orbit / wide | A third can narrow that ring down to two points. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch04_09 | 02:30.14 | 3.89 | orbit / wide | In the clean textbook picture, you can often rule out one of them because it isn't anywhere near where a receiver on Earth would be. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch04_10 | 02:34.03 | 3.89 | orbit / close | In the clean textbook picture, you can often rule out one of them because it isn't anywhere near where a receiver on Earth would be. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch04_11 | 02:37.92 | 2.81 | orbit / home | That's a helpful picture of the geometry. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch04_12 | 02:40.73 | 5.23 | orbit / close | There's just one thing it gives you for free: it assumes you already know the distances. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch04_13 | 02:45.96 | 5.38 | board / tcxo | Your phone has to make those measurements with a clock that isn't quite right. | pill: Phone's clock | Dark navy interior |
| ch05_01 | 02:50.89 | 3.93 | street / sky | So how do you measure the distance to something high overhead? | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch05_02 | 02:54.82 | 5.48 | satclose / hero | You could imagine a satellite sending a flash of light stamped with the exact time it left. | pill: Departure time | Space navy, exp 1.5 |
| ch05_03 | 03:00.30 | 6.27 | orbit / home | If you know when you see the flash, you can subtract the departure time from the arrival time. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch05_04 | 03:06.57 | 2.50 | orbit / close | That gives you the travel time. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch05_05 | 03:09.07 | 4.66 | atmos / slice | Multiply by the speed of light, and you have the distance, assuming the light took a direct path and you can account for anything that slowed it down. | - | Navy set, exp 2.2 |
| ch05_06 | 03:13.73 | 4.66 | atmos / ground | Multiply by the speed of light, and you have the distance, assuming the light took a direct path and you can account for anything that slowed it down. | - | Navy set, exp 2.2 |
| ch05_07 | 03:18.39 | 2.91 | satclose / earthward | GPS uses radio waves instead of visible flashes. | - | Space navy, exp 1.5 |
| ch05_08 | 03:21.30 | 3.36 | satclose / wide | Both travel at the speed of light in a vacuum. | - | Space navy, exp 1.5 |
| ch05_09 | 03:24.66 | 5.10 | orbit / side | From a GPS satellite directly overhead, the trip takes roughly sixty-seven milliseconds. | card: ~67 ms / STRAIGHT OVERHEAD | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch05_10 | 03:29.76 | 5.88 | orbit / low | A satellite low in the sky is farther away from you, so its signal takes longer to arrive. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch05_11 | 03:35.64 | 3.08 | orbit / home | The same stopwatch idea works for both. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch06_01 | 03:38.27 | 0.84 | board / tcxo | Here's the catch. | - | Dark navy interior |
| ch06_02 | 03:39.11 | 3.70 | atmos / slice | The speed of light is about three hundred million meters per second. | card: 300,000 km / PER SECOND | Navy set, exp 2.2 |
| ch06_03 | 03:42.81 | 4.45 | line / side | In one microsecond, a millionth of a second, light goes about three hundred meters. | card: 1 µs / ≈ 300 M OF LIGHT | Daylight |
| ch06_04 | 03:47.26 | 6.22 | board / tcxo | If your clock is ten microseconds fast when the signal comes in, the trip looks ten microseconds longer than it was. | - | Dark navy interior |
| ch06_05 | 03:53.48 | 3.63 | orbit / home | You've just added about three kilometers to your distance. | card: +3 km / FROM 10 MICROSECONDS | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch06_06 | 03:57.11 | 3.43 | street / corner | You could be standing on the right sidewalk and measuring a distance that makes the satellite look three kilometers farther away. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch06_07 | 04:00.54 | 3.42 | orbit / close | You could be standing on the right sidewalk and measuring a distance that makes the satellite look three kilometers farther away. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch06_08 | 04:03.96 | 6.42 | street / phone | And this is a clock error you could never spot by checking whether the minute on your lock screen looks right. | pill: Minutes, not microseconds | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch06_09 | 04:10.38 | 3.55 | street / phone | Even if it changes at exactly the moment you expect, you haven't checked it anywhere near finely enough for GPS. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch06_10 | 04:13.93 | 3.54 | street / phone (repeat 1) | Even if it changes at exactly the moment you expect, you haven't checked it anywhere near finely enough for GPS. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch07_01 | 04:17.01 | 5.71 | satclose / clocks | The satellites have atomic clocks, which use an incredibly steady frequency tied to the behavior of atoms. | pill: Atomic clocks | Space navy, exp 1.5 |
| ch07_02 | 04:22.72 | 3.69 | board / hero | Your phone gets to benefit from those clocks without carrying one. | - | Dark navy interior |
| ch07_03 | 04:26.41 | 3.00 | orbit / home | Imagine it listens to four satellites at once. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch07_04 | 04:29.41 | 4.42 | orbit / home | If the receiver's clock is ten microseconds fast, that one mistake adds roughly three kilometers to all four apparent distances measured at that moment. | card: +3 km / ON ALL FOUR | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch07_05 | 04:33.83 | 4.41 | orbit / home (repeat 1) | If the receiver's clock is ten microseconds fast, that one mistake adds roughly three kilometers to all four apparent distances measured at that moment. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch07_06 | 04:38.24 | 4.23 | orbit / wide | It doesn't matter that the satellites are in different parts of the sky or that their signals spent different amounts of time getting here. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch07_07 | 04:42.47 | 4.23 | orbit / low | It doesn't matter that the satellites are in different parts of the sky or that their signals spent different amounts of time getting here. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch07_08 | 04:46.70 | 3.67 | board / tcxo | You're using the same fast clock to mark their arrivals. | - | Dark navy interior |
| ch07_09 | 04:50.37 | 3.10 | orbit / high | Any one of those measurements on its own is ambiguous. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch07_10 | 04:53.47 | 4.43 | orbit / close | Was the satellite farther away, or did your clock make the trip look longer? | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch07_11 | 04:57.90 | 6.24 | orbit / home | With several measurements, the receiver can look for one clock error that makes sense across all of them. | pill: One clock error | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch08_01 | 05:03.68 | 2.87 | line / side | You can work out a tiny version of this in your head. | - | Daylight |
| ch08_02 | 05:06.55 | 4.69 | line / top | Picture a straight path that's exactly a kilometer long, with a transmitter at each end. | card: 1 km / BETWEEN TWO TRANSMITTERS | Daylight |
| ch08_03 | 05:11.24 | 3.17 | line / rx | You know you're somewhere on the path. | - | Daylight |
| ch08_04 | 05:14.41 | 5.97 | line / side | Your receiver says you're four hundred and fifty meters from the first end and seven hundred and fifty from the other. | - | Daylight |
| ch08_05 | 05:20.38 | 2.83 | line / side | Add those up and you get twelve hundred meters. | card: 1,200 m / MEASURED TOTAL | Daylight |
| ch08_06 | 05:23.21 | 4.06 | line / top | That can't be right: the two true distances have to add up to a thousand. | - | Daylight |
| ch08_07 | 05:27.27 | 3.36 | line / side | If the only thing wrong is that the same clock error inflated both readings, how much do you take off each one? | - | Daylight |
| ch08_08 | 05:30.63 | 3.37 | line / side (repeat 1) | If the only thing wrong is that the same clock error inflated both readings, how much do you take off each one? | - | Daylight |
| ch08_09 | 05:34.00 | 1.20 | line / a | A hundred meters. | card: −100 m / FROM EACH READING | Daylight |
| ch08_10 | 05:35.20 | 5.40 | line / side | Now you're three hundred and fifty meters from one end and six hundred and fifty from the other. | - | Daylight |
| ch08_11 | 05:40.60 | 5.56 | line / rx | You've pinned down your position and worked out the clock error from the same two measurements. | - | Daylight |
| ch08_12 | 05:46.16 | 6.35 | orbit / home | The shortcut only works because we put you on a line, but the principle carries over into space. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch09_01 | 05:52.04 | 1.73 | orbit / high | Picture those spheres again. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch09_02 | 05:53.77 | 4.94 | orbit / home | If every radius is too large, they generally won't all meet at the place you're standing. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch09_03 | 05:58.71 | 4.76 | orbit / wide | But we know something about the error: the same amount was added to each radius. | pill: Same extra on each | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch09_04 | 06:03.47 | 4.92 | orbit / high | So imagine a single dial that shrinks all the spheres by the same amount. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch09_05 | 06:08.39 | 5.87 | orbit / home | Turn it one way or the other until you find the adjustment that brings the spheres together at a plausible spot. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch09_06 | 06:14.26 | 2.88 | board / gnss | In the real calculation the phone solves for the spot and the clock error together. | - | Dark navy interior |
| ch09_07 | 06:17.14 | 2.88 | board / soc | In the real calculation the phone solves for the spot and the clock error together. | - | Dark navy interior |
| ch09_08 | 06:20.02 | 3.62 | orbit / home | It has four unknowns: three coordinates for where it is in space, and one offset for how far its own clock is from GPS time. | card: 4 / UNKNOWNS: X, Y, Z, TIME | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch09_09 | 06:23.64 | 3.61 | orbit / home (repeat 1) | It has four unknowns: three coordinates for where it is in space, and one offset for how far its own clock is from GPS time. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch09_10 | 06:27.25 | 3.81 | orbit / close | Each satellite gives it one measurement to work with. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch09_11 | 06:31.06 | 5.66 | orbit / wide | That's why the basic GPS solution needs signals from at least four suitably placed satellites. | card: 4+ / SATELLITES NEEDED | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch09_12 | 06:36.72 | 4.45 | orbit / low | The fourth isn't there to give you altitude after the others have found you. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch09_13 | 06:41.17 | 4.74 | orbit / home | You need all four measurements to solve for position and time together. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch10_01 | 06:45.43 | 3.71 | street / corner | You can see how the receiver separates those two things if you imagine taking a step toward one satellite and away from another. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch10_02 | 06:49.14 | 3.71 | orbit / home | You can see how the receiver separates those two things if you imagine taking a step toward one satellite and away from another. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch10_03 | 06:52.85 | 3.42 | orbit / close | The true distance to the first gets a little shorter, and the distance to the second gets a little longer. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch10_04 | 06:56.27 | 3.42 | orbit / close (repeat 1) | The true distance to the first gets a little shorter, and the distance to the second gets a little longer. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch10_05 | 06:59.69 | 2.08 | board / tcxo | A fast clock can't do that. | - | Dark navy interior |
| ch10_06 | 07:01.77 | 3.07 | orbit / home | It pushes both measurements in the same direction. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch10_07 | 07:04.84 | 4.53 | orbit / wide | Satellites spread across the sky give the receiver different views of the same movement, so it can distinguish a change in position from a change in the clock. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch10_08 | 07:09.37 | 4.53 | orbit / wide (repeat 1) | Satellites spread across the sky give the receiver different views of the same movement, so it can distinguish a change in position from a change in the clock. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch10_09 | 07:13.90 | 3.72 | orbit / close | The apparent distance the receiver starts with is called a pseudorange. | pill: Pseudorange | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch10_10 | 07:17.62 | 5.35 | street / phone | That's a useful name to have in your head, even if you forget it after this video. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch10_11 | 07:22.97 | 4.01 | orbit / home | It means the measurement is in units of distance, but some of it is still time error and other stuff the signal picked up on the way. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch10_12 | 07:26.98 | 4.02 | orbit / home (repeat 1) | It means the measurement is in units of distance, but some of it is still time error and other stuff the signal picked up on the way. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch11_01 | 07:30.52 | 3.55 | board / ant | What does the phone listen for when it makes that measurement? | - | Dark navy interior |
| ch11_02 | 07:34.07 | 3.34 | board / gnss | There's no audible beep to start the stopwatch. | - | Dark navy interior |
| ch11_03 | 07:37.41 | 4.88 | satclose / earthward | Instead, a satellite puts a known repeating pattern on its radio signal. | pill: Repeating code | Space navy, exp 1.5 |
| ch11_04 | 07:42.29 | 5.78 | die / top | Think about two copies of a strip of paper with the same irregular pattern of black and white marks. | - | Dark navy interior |
| ch11_05 | 07:48.07 | 3.81 | die / lane | Lay one strip over the other and slide it back and forth. | - | Dark navy interior |
| ch11_06 | 07:51.88 | 2.18 | die / lane | Most of the time the marks don't agree. | - | Dark navy interior |
| ch11_07 | 07:54.06 | 3.43 | die / lane | When they're properly lined up, you get a very clear match. | - | Dark navy interior |
| ch11_08 | 07:57.49 | 4.24 | die / hall | A GPS receiver makes its own copy of the satellite's pattern and shifts that copy in time until it matches the pattern coming in from space. | - | Dark navy interior |
| ch11_09 | 08:01.73 | 4.23 | die / meter | A GPS receiver makes its own copy of the satellite's pattern and shifts that copy in time until it matches the pattern coming in from space. | - | Dark navy interior |
| ch11_10 | 08:05.96 | 4.83 | die / screen | By tracking that alignment and using the timing information in the broadcast, it can tell when the received bit of the pattern was sent according to the satellite's clock. | - | Dark navy interior |
| ch11_11 | 08:10.79 | 4.83 | satclose / clocks | By tracking that alignment and using the timing information in the broadcast, it can tell when the received bit of the pattern was sent according to the satellite's clock. | - | Space navy, exp 1.5 |
| ch11_12 | 08:15.62 | 4.50 | board / gnss | Comparing that with its own arrival time gives it the raw measurement. | pill: Arrival time | Dark navy interior |
| ch12_01 | 08:19.66 | 3.94 | die / hall | Different satellites use different patterns, so the receiver can pick out individual signals even when they're sharing a radio frequency. | - | Dark navy interior |
| ch12_02 | 08:23.60 | 3.94 | orbit / wide | Different satellites use different patterns, so the receiver can pick out individual signals even when they're sharing a radio frequency. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch12_03 | 08:27.54 | 4.17 | die / top | Imagine a room full of people tapping different rhythms at once. | - | Dark navy interior |
| ch12_04 | 08:31.71 | 5.44 | die / lane | If you know the rhythm you're looking for, you can listen for that one in the mix. | - | Dark navy interior |
| ch12_05 | 08:37.15 | 3.77 | die / meter | The receiver does the electronic version of that pattern matching. | - | Dark navy interior |
| ch12_06 | 08:40.92 | 4.53 | die / screen | And because it already knows what pattern to look for, it can build up evidence across many marks, instead of relying on any single one being loud and clear. | - | Dark navy interior |
| ch12_07 | 08:45.45 | 4.53 | die / screen | And because it already knows what pattern to look for, it can build up evidence across many marks, instead of relying on any single one being loud and clear. | - | Dark navy interior |
| ch12_08 | 08:49.98 | 1.61 | board / gnss | That's important. | - | Dark navy interior |
| ch12_09 | 08:51.59 | 5.57 | atmos / slice | A satellite signal has spread out over an enormous distance by the time it reaches you. | - | Navy set, exp 2.2 |
| ch12_10 | 08:57.16 | 3.65 | board / ant | The part your little phone antenna picks up is incredibly weak. | card: ~10⁻¹⁶ W / SIGNAL AT THE ANTENNA | Dark navy interior |
| ch12_11 | 09:00.81 | 4.48 | die / screen | The chip can do the work because it knows what a match looks like. | - | Dark navy interior |
| ch13_01 | 09:04.74 | 3.25 | orbit / high | Timing gives you the size of each sphere. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch13_02 | 09:07.99 | 4.56 | orbit / wide | To draw one, you also need to know exactly where to put its center. | pill: Center? | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch13_03 | 09:12.55 | 4.44 | park / fountain | In the park that was easy: the fountain wasn't going anywhere. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch13_04 | 09:16.99 | 4.47 | orbit / side | GPS satellites circle Earth roughly twice a day, so their locations keep changing. | card: ~2 / ORBITS PER DAY | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch13_05 | 09:21.46 | 6.04 | satclose / hero | The broadcast includes a description of the satellite's orbit, called its ephemeris. | pill: Ephemeris | Space navy, exp 1.5 |
| ch13_06 | 09:27.50 | 3.60 | orbit / close | Think of it as a set of instructions for calculating where the satellite was at a given time, rather than a pin that stays in one place. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch13_07 | 09:31.10 | 3.61 | orbit / wide | Think of it as a set of instructions for calculating where the satellite was at a given time, rather than a pin that stays in one place. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch13_08 | 09:34.71 | 4.59 | station / wide | A network of monitoring stations on the ground tracks the satellites. | - | Daylight |
| ch13_09 | 09:39.30 | 3.64 | station / dish | The GPS control system uses those observations to update the orbit information and the clock corrections, then uploads that information for the satellites to broadcast. | - | Daylight |
| ch13_10 | 09:42.94 | 3.65 | control / room | The GPS control system uses those observations to update the orbit information and the clock corrections, then uploads that information for the satellites to broadcast. | - | Dark navy interior |
| ch13_11 | 09:46.59 | 3.65 | station / up | The GPS control system uses those observations to update the orbit information and the clock corrections, then uploads that information for the satellites to broadcast. | - | Daylight |
| ch13_12 | 09:50.24 | 4.60 | park / aerial | The ground stations are keeping track of the landmarks in our park analogy. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch13_13 | 09:54.84 | 6.03 | street / corner | Your receiver does the part where it figures out where it is relative to those landmarks. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch14_01 | 10:00.31 | 3.02 | orbit / close | There's a detail here that's easy to miss. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch14_02 | 10:03.33 | 4.41 | satclose / wide | The position you need is where the satellite was when it sent the signal. | - | Space navy, exp 1.5 |
| ch14_03 | 10:07.74 | 4.05 | orbit / side | By the time the signal arrives, the satellite has already moved on. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch14_04 | 10:11.79 | 4.36 | orbit / wide | Even Earth rotates a little during that short trip. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch14_05 | 10:16.15 | 4.77 | orbit / high | For a useful answer on a map attached to Earth, the receiver accounts for that rotation when it puts the satellite positions into a common set of coordinates. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch14_06 | 10:20.92 | 4.77 | orbit / home | For a useful answer on a map attached to Earth, the receiver accounts for that rotation when it puts the satellite positions into a common set of coordinates. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch14_07 | 10:25.69 | 3.62 | satclose / hero | This is why the time on the broadcast matters twice. | pill: Time sent | Space navy, exp 1.5 |
| ch14_08 | 10:29.31 | 3.23 | orbit / close | It helps tell you how far the signal traveled, and it tells you which position along the satellite's orbit to use. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch14_09 | 10:32.54 | 3.24 | orbit / close (repeat 1) | It helps tell you how far the signal traveled, and it tells you which position along the satellite's orbit to use. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch14_10 | 10:35.78 | 4.65 | orbit / high | Find the wrong point on the orbit and you've put the center of your sphere in the wrong spot, even if you somehow got the radius exactly right. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch14_11 | 10:40.43 | 4.65 | orbit / wide | Find the wrong point on the orbit and you've put the center of your sphere in the wrong spot, even if you somehow got the radius exactly right. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch15_01 | 10:44.51 | 3.27 | board / soc | On a real phone, the next step looks less like neatly intersecting spheres and more like checking a guess. | - | Dark navy interior |
| ch15_02 | 10:47.78 | 3.27 | board / soc (repeat 1) | On a real phone, the next step looks less like neatly intersecting spheres and more like checking a guess. | - | Dark navy interior |
| ch15_03 | 10:51.05 | 4.56 | street / over | A common approach is to start with an approximate position and clock offset, then calculate what each satellite measurement should look like from there. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch15_04 | 10:55.61 | 4.55 | orbit / home | A common approach is to start with an approximate position and clock offset, then calculate what each satellite measurement should look like from there. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch15_05 | 11:00.16 | 3.05 | street / over | Compare those predictions with what actually came in. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch15_06 | 11:03.21 | 4.98 | street / over | If the predictions are off, adjust the position and the clock together and check again. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch15_07 | 11:08.19 | 6.34 | orbit / wide | Receivers can often use more than four satellites, which gives them extra measurements to compare. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch15_08 | 11:14.53 | 6.35 | orbit / home | With real noise and imperfect corrections, those measurements usually won't all agree down to the last centimeter. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch15_09 | 11:20.88 | 6.02 | street / corner | So the receiver looks for a position and a clock offset that fit the measurements well together. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch15_10 | 11:26.90 | 5.15 | orbit / close | It can give cleaner signals more weight and handle an unreliable signal with more caution. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch15_11 | 11:32.05 | 3.63 | orbit / wide | More measurements help most when they give you good evidence from genuinely different directions. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch15_12 | 11:35.68 | 3.63 | orbit / wide (repeat 1) | More measurements help most when they give you good evidence from genuinely different directions. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch16_01 | 11:38.74 | 4.90 | street / sky | That last part matters even on a day when the sky is perfectly clear. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch16_02 | 11:43.64 | 4.13 | park / path | Imagine you're on a path and the only landmarks you're using are three lampposts far ahead of you, all along the same side of the path. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch16_03 | 11:47.77 | 4.14 | park / pathTop | Imagine you're on a path and the only landmarks you're using are three lampposts far ahead of you, all along the same side of the path. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch16_04 | 11:51.91 | 1.59 | park / path | Take a few steps sideways. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch16_05 | 11:53.50 | 3.28 | park / pathTop | Your distances to all three might barely change. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch16_06 | 11:56.78 | 5.50 | park / path | With small errors in those distances, it could be hard to tell which side of the path you're on. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch16_07 | 12:02.28 | 3.95 | park / pathTop | Now put one landmark well off to your left and another off to your right. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch16_08 | 12:06.23 | 3.71 | park / path | The same sideways step shows up much more clearly. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch16_09 | 12:09.94 | 2.50 | orbit / home | GPS has its own version of this. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch16_10 | 12:12.44 | 3.50 | orbit / home | Four satellites clumped in one patch of sky may give you a shakier result than four spread out in different directions. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch16_11 | 12:15.94 | 3.49 | orbit / wide | Four satellites clumped in one patch of sky may give you a shakier result than four spread out in different directions. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch16_12 | 12:19.43 | 3.61 | orbit / close | The measurements could have the same quality in both cases. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch16_13 | 12:23.04 | 3.63 | orbit / home | What changes is how much room that little bit of measurement error leaves for your position to move around. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch16_14 | 12:26.67 | 3.64 | orbit / home (repeat 1) | What changes is how much room that little bit of measurement error leaves for your position to move around. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch17_01 | 12:29.72 | 2.94 | street / aerial | The geometry also helps explain why height is often harder to get right than your position from side to side. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch17_02 | 12:32.66 | 2.93 | orbit / side | The geometry also helps explain why height is often harder to get right than your position from side to side. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch17_03 | 12:35.59 | 4.33 | orbit / home | Satellites can be on your left and right, but the Earth is in the way of a satellite that would be directly under your feet. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch17_04 | 12:39.92 | 4.32 | orbit / low | Satellites can be on your left and right, but the Earth is in the way of a satellite that would be directly under your feet. | pill: Earth blocks the view below | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch17_05 | 12:44.24 | 4.05 | street / sky | All the available signals come from above your local horizon. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch17_06 | 12:48.29 | 4.97 | orbit / home | If the satellites you're using are all at similar heights in the sky, moving your estimated position upward can change the distances in a similar way across several signals. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch17_07 | 12:53.26 | 4.96 | orbit / close | If the satellites you're using are all at similar heights in the sky, moving your estimated position upward can change the distances in a similar way across several signals. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch17_08 | 12:58.22 | 4.41 | board / tcxo | That makes it harder to separate a height error from a clock error. | - | Dark navy interior |
| ch17_09 | 13:02.63 | 3.72 | orbit / side | And even a good satellite height has a little translation problem: the raw height is relative to a smooth mathematical model of Earth, which isn't the same thing as height above sea level. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch17_10 | 13:06.35 | 3.71 | orbit / home | And even a good satellite height has a little translation problem: the raw height is relative to a smooth mathematical model of Earth, which isn't the same thing as height above sea level. | pill: Ellipsoid height ≠ sea level | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch17_11 | 13:10.06 | 3.72 | orbit / wide | And even a good satellite height has a little translation problem: the raw height is relative to a smooth mathematical model of Earth, which isn't the same thing as height above sea level. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch17_12 | 13:13.78 | 3.24 | board / soc | A device can convert between them using a model. | - | Dark navy interior |
| ch17_13 | 13:17.02 | 3.35 | street / phone | For a map showing where you are on a street, the horizontal estimate is usually what you notice first. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch17_14 | 13:20.37 | 3.35 | street / phone (repeat 1) | For a map showing where you are on a street, the horizontal estimate is usually what you notice first. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch18_01 | 13:23.14 | 4.12 | highway / wide | A receiver can also tell how fast you're moving, and it has a way to do that without simply subtracting one blue dot from the next. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch18_02 | 13:27.26 | 4.12 | highway / over | A receiver can also tell how fast you're moving, and it has a way to do that without simply subtracting one blue dot from the next. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch18_03 | 13:31.38 | 3.20 | highway / side | Think of the pitch of a siren as it passes you. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch18_04 | 13:34.58 | 5.21 | highway / car | When the siren and you are getting closer, the sound wave crests reach you more frequently. | pill: Closer: crests bunch up | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch18_05 | 13:39.79 | 3.08 | highway / car | As the siren moves away, they arrive less frequently. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch18_06 | 13:42.87 | 3.90 | orbit / close | A similar shift happens with the radio waves from a satellite. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch18_07 | 13:46.77 | 2.26 | orbit / side | That's the Doppler effect. | pill: Doppler shift | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch18_08 | 13:49.03 | 5.44 | orbit / wide | The receiver knows the satellites are moving too, so it has to account for their motion. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch18_09 | 13:54.47 | 3.26 | orbit / home | Each shift gives it a clue about how quickly the distance along that particular line of sight is changing. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch18_10 | 13:57.73 | 3.25 | orbit / close | Each shift gives it a clue about how quickly the distance along that particular line of sight is changing. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch18_11 | 14:00.98 | 5.91 | orbit / home | Put together enough of those clues from different directions and it can estimate your velocity. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch18_12 | 14:06.89 | 4.16 | highway / exit | So the same signal can give you a distance from the timing of its pattern and a change in distance from the shift in its frequency. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch18_13 | 14:11.05 | 4.16 | highway / wide | So the same signal can give you a distance from the timing of its pattern and a change in distance from the shift in its frequency. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch19_01 | 14:15.37 | 2.01 | satclose / clocks | Now, remember those atomic clocks? | - | Space navy, exp 1.5 |
| ch19_02 | 14:17.38 | 4.34 | satclose / inside | Having one makes the satellite's time stable, but a stable clock still won't tick at the rate you want if you change where it is and how fast it's moving. | - | Space navy, exp 1.5 |
| ch19_03 | 14:21.72 | 4.34 | satclose / hero | Having one makes the satellite's time stable, but a stable clock still won't tick at the rate you want if you change where it is and how fast it's moving. | - | Space navy, exp 1.5 |
| ch19_04 | 14:26.06 | 1.98 | orbit / side | GPS has to account for both. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch19_05 | 14:28.04 | 3.86 | satclose / wide | Special relativity says that, compared with a clock on the ground, the satellite's motion makes its clock run slower. | card: −7 µs / PER DAY FROM SPEED | Space navy, exp 1.5 |
| ch19_06 | 14:31.90 | 3.87 | satclose / wide (repeat 1) | Special relativity says that, compared with a clock on the ground, the satellite's motion makes its clock run slower. | - | Space navy, exp 1.5 |
| ch19_07 | 14:35.77 | 4.11 | orbit / wide | General relativity gives you an effect in the other direction: higher up, farther from Earth in weaker gravity, the clock runs faster. | card: +45 µs / PER DAY FROM WEAKER GRAVITY | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch19_08 | 14:39.88 | 4.12 | orbit / wide (repeat 1) | General relativity gives you an effect in the other direction: higher up, farther from Earth in weaker gravity, the clock runs faster. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch19_09 | 14:44.00 | 2.46 | satclose / under | For a GPS satellite, the gravity effect wins. | - | Space navy, exp 1.5 |
| ch19_10 | 14:46.46 | 5.19 | satclose / clocks | The net difference is about thirty-eight microseconds per day for the nominal orbit. | card: 38 µs / FASTER PER DAY | Space navy, exp 1.5 |
| ch19_11 | 14:51.65 | 1.59 | street / corner | To a person that's nothing. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch19_12 | 14:53.24 | 4.68 | atmos / slice | To a system that turns time into distance at the speed of light, it's enormous. | - | Navy set, exp 2.2 |
| ch19_13 | 14:57.92 | 3.24 | line / side | Thirty-eight microseconds corresponds to more than eleven kilometers of signal travel. | card: 11.4 km / OF LIGHT TRAVEL | Daylight |
| ch19_14 | 15:01.16 | 3.24 | line / side (repeat 1) | Thirty-eight microseconds corresponds to more than eleven kilometers of signal travel. | - | Daylight |
| ch19_15 | 15:04.40 | 4.22 | street / phone | That number gives you the scale of the timing problem; it isn't a prediction that your blue dot will move eleven kilometers every day. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch19_16 | 15:08.62 | 4.22 | street / phone (repeat 1) | That number gives you the scale of the timing problem; it isn't a prediction that your blue dot will move eleven kilometers every day. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch20_01 | 15:12.36 | 4.94 | satclose / clocks | GPS adjusts the rate of the satellite clocks to account for the main effect. | pill: Rate set slow before launch | Space navy, exp 1.5 |
| ch20_02 | 15:17.30 | 4.76 | orbit / side | There are also smaller changes as an orbit takes a satellite a little closer to Earth and then a little farther away; the receiver can account for those too. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch20_03 | 15:22.06 | 4.77 | orbit / high | There are also smaller changes as an orbit takes a satellite a little closer to Earth and then a little farther away; the receiver can account for those too. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch20_04 | 15:26.83 | 4.14 | control / wall | And the broadcast provides clock correction information so the receiver can account for the remaining differences between a satellite's clock and GPS time. | - | Dark navy interior |
| ch20_05 | 15:30.97 | 4.14 | satclose / earthward | And the broadcast provides clock correction information so the receiver can account for the remaining differences between a satellite's clock and GPS time. | - | Space navy, exp 1.5 |
| ch20_06 | 15:35.11 | 5.56 | board / tcxo | That's separate from solving for the offset of the clock inside your phone. | - | Dark navy interior |
| ch20_07 | 15:40.67 | 3.64 | satclose / clocks | Think of it as straightening up the clocks that provide the references before using them to work out how far off your own clock is. | - | Space navy, exp 1.5 |
| ch20_08 | 15:44.31 | 3.65 | board / gnss | Think of it as straightening up the clocks that provide the references before using them to work out how far off your own clock is. | - | Dark navy interior |
| ch20_09 | 15:47.96 | 3.42 | street / phone | There doesn't have to be a menu item for any of this. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch20_10 | 15:51.38 | 3.82 | street / corner | You open a map because you'd like to find a bakery, and the system has already made allowances for time running at different rates in different parts of Earth's gravity field. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch20_11 | 15:55.20 | 3.83 | street / phone | You open a map because you'd like to find a bakery, and the system has already made allowances for time running at different rates in different parts of Earth's gravity field. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch20_12 | 15:59.03 | 3.83 | orbit / wide | You open a map because you'd like to find a bakery, and the system has already made allowances for time running at different rates in different parts of Earth's gravity field. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch21_01 | 16:02.30 | 3.25 | atmos / slice | There are also delays much closer to home. | - | Navy set, exp 2.2 |
| ch21_02 | 16:05.55 | 3.71 | atmos / iono | On its way down, the signal crosses the ionosphere, a region of the upper atmosphere with charged particles that affect the radio signal. | pill: Ionosphere | Navy set, exp 2.2 |
| ch21_03 | 16:09.26 | 3.72 | atmos / sat | On its way down, the signal crosses the ionosphere, a region of the upper atmosphere with charged particles that affect the radio signal. | - | Navy set, exp 2.2 |
| ch21_04 | 16:12.98 | 3.75 | atmos / low | It also travels through the lower atmosphere, where things like pressure and water vapor affect how long the trip takes. | pill: Lower atmosphere: pressure, water vapor | Navy set, exp 2.2 |
| ch21_05 | 16:16.73 | 3.75 | atmos / ground | It also travels through the lower atmosphere, where things like pressure and water vapor affect how long the trip takes. | - | Navy set, exp 2.2 |
| ch21_06 | 16:20.48 | 3.90 | atmos / slice | A delay makes a signal arrive late, and a late signal looks like it traveled farther unless the receiver accounts for the delay. | - | Navy set, exp 2.2 |
| ch21_07 | 16:24.38 | 3.90 | street / phone | A delay makes a signal arrive late, and a late signal looks like it traveled farther unless the receiver accounts for the delay. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch21_08 | 16:28.28 | 4.54 | satclose / earthward | One useful trick is to listen to the same satellite on two frequencies. | card: L1 + L5 / TWO FREQUENCIES | Space navy, exp 1.5 |
| ch21_09 | 16:32.82 | 5.31 | atmos / iono | The ionosphere delays the ranging pattern by different amounts at different frequencies. | - | Navy set, exp 2.2 |
| ch21_10 | 16:38.13 | 4.08 | atmos / slice | The real distance to the satellite is the same for both, so comparing the two measurements helps estimate that part of the delay. | - | Navy set, exp 2.2 |
| ch21_11 | 16:42.21 | 4.08 | board / gnss | The real distance to the satellite is the same for both, so comparing the two measurements helps estimate that part of the delay. | - | Dark navy interior |
| ch21_12 | 16:46.29 | 3.38 | atmos / ground | It won't solve every problem in the atmosphere, and it won't tell you whether a building has bounced a signal your way. | - | Navy set, exp 2.2 |
| ch21_13 | 16:49.67 | 3.38 | canyon / street | It won't solve every problem in the atmosphere, and it won't tell you whether a building has bounced a signal your way. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch21_14 | 16:53.05 | 6.02 | atmos / slice | But it gives the receiver another way to separate distance from delay. | - | Navy set, exp 2.2 |
| ch22_01 | 16:58.51 | 3.21 | street / stairs | Which brings us back to the subway stairs. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch22_02 | 17:01.72 | 2.97 | street / stairs | Down there, a lot of the sky was blocked. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch22_03 | 17:04.69 | 4.67 | canyon / street | As you emerged between buildings, some of the signals might still have been blocked, and others might have reached the phone only after bouncing off a wall. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch22_04 | 17:09.36 | 4.66 | canyon / up | As you emerged between buildings, some of the signals might still have been blocked, and others might have reached the phone only after bouncing off a wall. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch22_05 | 17:14.02 | 2.74 | canyon / high | Imagine someone shouts to you across a courtyard and you hear the echo off the far wall. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch22_06 | 17:16.76 | 2.74 | canyon / wide | Imagine someone shouts to you across a courtyard and you hear the echo off the far wall. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch22_07 | 17:19.50 | 3.71 | canyon / rx | The echo took a longer route than the direct sound. | pill: Longer path | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch22_08 | 17:23.21 | 3.13 | canyon / up | A reflected GPS signal does the radio version of that. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch22_09 | 17:26.34 | 3.58 | canyon / high | If the receiver uses that reflection as though it came straight from the satellite, the extra travel looks like extra distance. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch22_10 | 17:29.92 | 3.57 | canyon / rx | If the receiver uses that reflection as though it came straight from the satellite, the extra travel looks like extra distance. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch22_11 | 17:33.49 | 3.84 | canyon / wide | Sometimes it gets both the direct signal and a reflection, and the two interfere with that pattern match we talked about. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch22_12 | 17:37.33 | 3.85 | die / screen | Sometimes it gets both the direct signal and a reflection, and the two interfere with that pattern match we talked about. | - | Dark navy interior |
| ch22_13 | 17:41.18 | 4.31 | canyon / high | Several such errors can pull the position over to the wrong sidewalk, even though each satellite sent exactly what it was supposed to send. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch22_14 | 17:45.49 | 4.32 | street / over | Several such errors can pull the position over to the wrong sidewalk, even though each satellite sent exactly what it was supposed to send. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch23_01 | 17:50.03 | 4.09 | street / corner | Walk out toward the intersection and you may open up more of the sky. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch23_02 | 17:54.12 | 4.70 | street / sky | The receiver might gain a couple of clear signals, get a better spread of satellites, or pick up a direct path where it had mostly been getting a reflection. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch23_03 | 17:58.82 | 4.69 | orbit / home | The receiver might gain a couple of clear signals, get a better spread of satellites, or pick up a direct path where it had mostly been getting a reflection. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch23_04 | 18:03.51 | 3.43 | street / aerial | That changes the evidence going into the next estimate. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch23_05 | 18:06.94 | 4.10 | street / top | And because the phone keeps updating that estimate, it can go from wrong to pretty good without you doing anything besides walking a few steps. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch23_06 | 18:11.04 | 4.09 | street / corner | And because the phone keeps updating that estimate, it can go from wrong to pretty good without you doing anything besides walking a few steps. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch23_07 | 18:15.13 | 3.31 | street / aerial | Under open sky, GPS.gov gives about five meters as a typical accuracy radius for a GPS-enabled smartphone. | card: ~5 m / TYPICAL PHONE ACCURACY, OPEN SKY | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch23_08 | 18:18.44 | 3.30 | street / aerial (repeat 1) | Under open sky, GPS.gov gives about five meters as a typical accuracy radius for a GPS-enabled smartphone. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch23_09 | 18:21.74 | 4.87 | street / phone | That's a useful ballpark, not a guarantee for your phone on your street. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch23_10 | 18:26.61 | 3.34 | park / aerial | Five meters can put you easily inside the right park and still leave you unsure which side of a narrow road you're on. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch23_11 | 18:29.95 | 3.34 | street / over | Five meters can put you easily inside the right park and still leave you unsure which side of a narrow road you're on. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch23_12 | 18:33.29 | 5.03 | street / phone | The blue circle some apps draw around the dot is a way of showing uncertainty. | pill: Uncertainty circle | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch23_13 | 18:38.32 | 3.72 | street / corner | A bright dot with a sharp edge can make a location look exact even when the phone has good reason to be unsure. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch23_14 | 18:42.04 | 3.72 | street / corner (repeat 1) | A bright dot with a sharp edge can make a location look exact even when the phone has good reason to be unsure. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch24_01 | 18:45.21 | 3.96 | park / fountain | If you want to see that uncertainty for yourself, open your map while you're standing still somewhere with a good view of the sky. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch24_02 | 18:49.17 | 3.96 | street / phone | If you want to see that uncertainty for yourself, open your map while you're standing still somewhere with a good view of the sky. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch24_03 | 18:53.13 | 3.42 | street / phone | Zoom in far enough that a few meters would show up. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch24_04 | 18:56.55 | 4.89 | street / phone | You might notice the dot move a little even though your feet haven't. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch24_05 | 19:01.44 | 3.78 | house / front | Now try the same thing under a roof or beside a tall building. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch24_06 | 19:05.22 | 2.99 | house / front | Depending on what your phone can pick up, the dot might drift, the circle might get bigger, or the app might hold on to the last location it trusted. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch24_07 | 19:08.21 | 3.00 | house / inside | Depending on what your phone can pick up, the dot might drift, the circle might get bigger, or the app might hold on to the last location it trusted. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch24_08 | 19:11.21 | 3.00 | house / phone | Depending on what your phone can pick up, the dot might drift, the circle might get bigger, or the app might hold on to the last location it trusted. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch24_09 | 19:14.21 | 2.91 | house / high | You won't necessarily see all three, and this isn't a clean test of the satellite receiver alone. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch24_10 | 19:17.12 | 2.92 | street / phone | You won't necessarily see all three, and this isn't a clean test of the satellite receiver alone. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch24_11 | 19:20.04 | 2.22 | street / phone | The app can smooth what it shows you. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch24_12 | 19:22.26 | 5.13 | street / corner | In fact, that's part of what makes the experiment interesting: even standing still, you're watching the phone decide how much to believe each new piece of evidence. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch24_13 | 19:27.39 | 5.12 | street / phone | In fact, that's part of what makes the experiment interesting: even standing still, you're watching the phone decide how much to believe each new piece of evidence. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch25_01 | 19:31.95 | 3.94 | house / front | The dot can get help from sources much closer than space. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch25_02 | 19:35.89 | 5.04 | house / inside | Depending on the phone, its settings, and the app, the position estimate can use nearby Wi-Fi networks with known locations, or information about cell towers. | pill: Wi-Fi with a known location | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch25_03 | 19:40.93 | 5.04 | house / tower | Depending on the phone, its settings, and the app, the position estimate can use nearby Wi-Fi networks with known locations, or information about cell towers. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch25_04 | 19:45.97 | 3.04 | house / high | That's one reason you might get a rough position indoors even when satellite reception is poor. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch25_05 | 19:49.01 | 3.05 | house / phone | That's one reason you might get a rough position indoors even when satellite reception is poor. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch25_06 | 19:52.06 | 4.24 | board / sensors | Motion sensors can help track a short movement between good location updates. | pill: Motion sensors | Dark navy interior |
| ch25_07 | 19:56.30 | 4.31 | street / aerial | They can't replace a fresh position indefinitely: little errors build up as the phone tries to follow a movement from its last known spot. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch25_08 | 20:00.61 | 4.30 | street / aerial | They can't replace a fresh position indefinitely: little errors build up as the phone tries to follow a movement from its last known spot. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch25_09 | 20:04.91 | 3.09 | street / phone | And the direction the dot points is a separate issue. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch25_10 | 20:08.00 | 4.13 | street / corner | Turn in place and your location hasn't changed, but your phone can use its compass and other sensors to tell which way it's facing. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch25_11 | 20:12.13 | 4.13 | board / sensors | Turn in place and your location hasn't changed, but your phone can use its compass and other sensors to tell which way it's facing. | pill: Compass | Dark navy interior |
| ch25_12 | 20:16.26 | 4.80 | street / phone | If the dot is in the right place and the little beam is pointing the wrong way, the problem may be the heading rather than the satellite fix. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch25_13 | 20:21.06 | 4.79 | street / phone | If the dot is in the right place and the little beam is pointing the wrong way, the problem may be the heading rather than the satellite fix. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch26_01 | 20:25.30 | 5.23 | highway / over | It also helps to separate the measured location from where the app chooses to draw it. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch26_02 | 20:30.53 | 4.92 | highway / wide | Imagine you're driving on a road with a parallel service lane a few meters away. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch26_03 | 20:35.45 | 3.67 | highway / over | A slightly noisy position lands between the two. | pill: Noisy fix | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch26_04 | 20:39.12 | 3.21 | highway / car | The navigation app might use your recent path and the road map to put the dot on the road it thinks you're following. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch26_05 | 20:42.33 | 3.20 | highway / wide | The navigation app might use your recent path and the road map to put the dot on the road it thinks you're following. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch26_06 | 20:45.53 | 2.12 | highway / side | That's useful when it's right. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch26_07 | 20:47.65 | 3.88 | street / over | Without it, a drive down a perfectly straight street could look like a series of little turns in and out of the buildings. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch26_08 | 20:51.53 | 3.88 | street / over | Without it, a drive down a perfectly straight street could look like a series of little turns in and out of the buildings. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch26_09 | 20:55.41 | 3.98 | highway / exit | But if the app picks the wrong road, it can keep you on that service lane on the screen even while you're driving past the correct exit. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch26_10 | 20:59.39 | 3.98 | highway / over | But if the app picks the wrong road, it can keep you on that service lane on the screen even while you're driving past the correct exit. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch26_11 | 21:03.37 | 3.45 | highway / lot | And if the map has the wrong entrance for an address, your location can be right while the directions are wrong. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch26_12 | 21:06.82 | 3.45 | street / phone | And if the map has the wrong entrance for an address, your location can be right while the directions are wrong. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch26_13 | 21:10.27 | 3.21 | orbit / wide | The satellites provide the raw material for an estimate. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch26_14 | 21:13.48 | 4.92 | highway / lot | They do not tell the app where the entrance to the parking lot is. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch27_01 | 21:17.85 | 5.35 | rural / wide | This distinction is also why a phone can find its position without cell service. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch27_02 | 21:23.20 | 5.34 | rural / sky | Receiving a satellite signal doesn't require an internet connection or a reply to the satellite. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch27_03 | 21:28.54 | 4.25 | rural / road | If you're heading somewhere without coverage and you've downloaded the area in advance, a compatible map app can put your position on a map it already has. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch27_04 | 21:32.79 | 4.24 | rural / phone | If you're heading somewhere without coverage and you've downloaded the area in advance, a compatible map app can put your position on a map it already has. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch27_05 | 21:37.03 | 3.56 | rural / car | Depending on the app, things like live traffic, searches, or some kinds of directions may still be unavailable. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch27_06 | 21:40.59 | 3.56 | rural / phone | Depending on the app, things like live traffic, searches, or some kinds of directions may still be unavailable. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch27_07 | 21:44.15 | 4.85 | rural / high | And the first position may take longer without a connection. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch27_08 | 21:49.00 | 4.30 | rural / phone | With a network, a phone can get assistance such as satellite orbit data so it doesn't have to wait to gather all that information from the broadcasts themselves. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch27_09 | 21:53.30 | 4.29 | control / wall | With a network, a phone can get assistance such as satellite orbit data so it doesn't have to wait to gather all that information from the broadcasts themselves. | - | Dark navy interior |
| ch27_10 | 21:57.59 | 3.85 | orbit / close | That's a shortcut to a fix, rather than a requirement for one. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch27_11 | 22:01.44 | 4.71 | rural / phone | If you see a dot on a blank screen, the receiver may have done its job. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch27_12 | 22:06.15 | 3.73 | rural / wide | The map behind it is a different piece of the puzzle. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch28_01 | 22:09.43 | 4.10 | orbit / wide | The one-way broadcast also explains how a million people can use GPS at once without the satellites having to take turns serving them. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch28_02 | 22:13.53 | 4.10 | orbit / side | The one-way broadcast also explains how a million people can use GPS at once without the satellites having to take turns serving them. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch28_03 | 22:17.63 | 2.93 | satclose / earthward | It's like a radio station: one more listener doesn't require anybody to send out one more signal. | - | Space navy, exp 1.5 |
| ch28_04 | 22:20.56 | 2.92 | orbit / high | It's like a radio station: one more listener doesn't require anybody to send out one more signal. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch28_05 | 22:23.48 | 3.56 | street / phone | If you share your location with a friend, your phone can send that estimate over a network, but that's a separate step. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch28_06 | 22:27.04 | 3.56 | timing / tower | If you share your location with a friend, your phone can send that estimate over a network, but that's a separate step. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch28_07 | 22:30.60 | 2.57 | rural / high | You can get the position in the middle of nowhere and still have no way to send it to anybody. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch28_08 | 22:33.17 | 2.57 | rural / phone | You can get the position in the middle of nowhere and still have no way to send it to anybody. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch28_09 | 22:35.74 | 4.85 | survey / flags | For the same reason, a GPS tag that reports where something is needs a way to communicate as well as a way to work out its position. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch28_10 | 22:40.59 | 4.84 | board / wide | For the same reason, a GPS tag that reports where something is needs a way to communicate as well as a way to work out its position. | - | Dark navy interior |
| ch29_01 | 22:44.16 | 4.74 | orbit / wide | We've been saying GPS because that's what most of us call the whole thing. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch29_02 | 22:48.90 | 3.87 | orbit / side | Strictly speaking, GPS is the United States system. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch29_03 | 22:52.77 | 2.25 | orbit / high | The European Union has Galileo, China has BeiDou, and Russia has GLONASS. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch29_04 | 22:55.02 | 2.25 | orbit / wide | The European Union has Galileo, China has BeiDou, and Russia has GLONASS. | card: 4 / GLOBAL SYSTEMS | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch29_05 | 22:57.27 | 3.59 | orbit / side | The umbrella term is global navigation satellite systems. | pill: GNSS | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch29_06 | 23:00.86 | 3.08 | board / gnss | Many phones can listen to signals from more than one of those systems and use them to help find a position. | - | Dark navy interior |
| ch29_07 | 23:03.94 | 3.08 | board / ant | Many phones can listen to signals from more than one of those systems and use them to help find a position. | - | Dark navy interior |
| ch29_08 | 23:07.02 | 3.28 | canyon / street | The benefit is easy to picture back on that city street. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch29_09 | 23:10.30 | 4.32 | canyon / up | If one building leaves you with only a narrow slice of visible sky, it helps to have more satellites that might be passing through that slice. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch29_10 | 23:14.62 | 4.31 | canyon / high | If one building leaves you with only a narrow slice of visible sky, it helps to have more satellites that might be passing through that slice. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch29_11 | 23:18.93 | 3.08 | canyon / up | More satellites don't make the walls disappear. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch29_12 | 23:22.01 | 3.77 | canyon / rx | But having more usable signals to choose from can give the receiver a better chance of finding a set that works. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch29_13 | 23:25.78 | 3.78 | orbit / home | But having more usable signals to choose from can give the receiver a better chance of finding a set that works. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch30_01 | 23:28.99 | 3.72 | survey / wide | And if a few meters sounds nowhere near good enough for, say, a surveyor marking a boundary, there are ways to do better. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch30_02 | 23:32.71 | 3.72 | survey / flags | And if a few meters sounds nowhere near good enough for, say, a surveyor marking a boundary, there are ways to do better. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch30_03 | 23:36.43 | 3.04 | survey / base | One uses a reference receiver set up over a point whose position is already known very precisely. | pill: Known point | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch30_04 | 23:39.47 | 3.04 | survey / wide | One uses a reference receiver set up over a point whose position is already known very precisely. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch30_05 | 23:42.51 | 3.24 | survey / rover | A nearby survey receiver can use information from that reference to help cancel errors that both receivers see. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch30_06 | 23:45.75 | 3.24 | survey / wide | A nearby survey receiver can use information from that reference to help cancel errors that both receivers see. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch30_07 | 23:48.99 | 3.45 | survey / wave | The survey gear can also track the wave carrying the pattern, measuring where it is within a cycle of that wave. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch30_08 | 23:52.44 | 3.45 | survey / rover | The survey gear can also track the wave carrying the pattern, measuring where it is within a cycle of that wave. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch30_09 | 23:55.89 | 4.31 | survey / ruler | Think of it as being able to read a tiny fraction of a ruler marking very clearly, without immediately knowing which numbered mark you're at. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch30_10 | 24:00.20 | 4.30 | survey / ruler | Think of it as being able to read a tiny fraction of a ruler marking very clearly, without immediately knowing which numbered mark you're at. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch30_11 | 24:04.50 | 3.17 | survey / ruler | The fine reading is useful once the receiver resolves how many whole cycles belong in the measurement. | pill: Whole cycles? | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch30_12 | 24:07.67 | 3.16 | survey / wave | The fine reading is useful once the receiver resolves how many whole cycles belong in the measurement. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch30_13 | 24:10.83 | 3.97 | survey / rover | With suitable equipment, a good view of the sky, and the right corrections, techniques like this can get down to a few centimeters. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch30_14 | 24:14.80 | 3.97 | survey / wide | With suitable equipment, a good view of the sky, and the right corrections, techniques like this can get down to a few centimeters. | card: ~2 cm / WITH RTK CORRECTIONS | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch30_15 | 24:18.77 | 4.24 | survey / flags | That's the same basic idea of measuring signals from known locations, with finer measurements and more information about the errors. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch30_16 | 24:23.01 | 4.25 | orbit / home | That's the same basic idea of measuring signals from known locations, with finer measurements and more information about the errors. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch31_01 | 24:26.70 | 3.96 | timing / wide | There's one last use of GPS that makes the whole thing click. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch31_02 | 24:30.66 | 4.66 | timing / puck | Imagine the receiver is bolted in place and you already know its coordinates. | pill: Fixed, known position | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch31_03 | 24:35.32 | 2.40 | orbit / home | You can turn the original problem around. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch31_04 | 24:37.72 | 4.28 | orbit / close | Since you know where the receiver is and can work out where the satellites are, you know how far the signals ought to travel. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch31_05 | 24:42.00 | 4.28 | timing / puck | Since you know where the receiver is and can work out where the satellites are, you know how far the signals ought to travel. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch31_06 | 24:46.28 | 3.03 | timing / inside | Now the arrival times can tell you how far off your clock is. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch31_07 | 24:49.31 | 4.11 | timing / tower | That's why a system with “positioning” in the name also helps synchronize things like communications networks and power grids. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch31_08 | 24:53.42 | 4.11 | timing / sub | That's why a system with “positioning” in the name also helps synchronize things like communications networks and power grids. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch31_09 | 24:57.53 | 4.25 | timing / wide | A receiver can be useful for years without going anywhere at all. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch31_10 | 25:01.78 | 3.69 | street / phone | In your phone, you use time to figure out where you are. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch31_11 | 25:05.47 | 6.26 | timing / inside | With a timing receiver at a known location, you use where you are to figure out the time. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch32_01 | 25:11.17 | 2.92 | street / corner | So think about that moment on the corner again. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch32_02 | 25:14.09 | 3.78 | street / over | The satellites were doing the same thing when the dot was in the wrong building as when it landed beside your feet. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch32_03 | 25:17.87 | 3.78 | street / corner | The satellites were doing the same thing when the dot was in the wrong building as when it landed beside your feet. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch32_04 | 25:21.65 | 2.18 | orbit / wide | They were broadcasting their patterns, times, and orbit information. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch32_05 | 25:23.83 | 2.17 | satclose / hero | They were broadcasting their patterns, times, and orbit information. | - | Space navy, exp 1.5 |
| ch32_06 | 25:26.00 | 2.46 | board / ant | What improved was what reached your phone. | - | Dark navy interior |
| ch32_07 | 25:28.46 | 4.06 | orbit / home | With clearer signals from enough different directions, it could make the travel times agree on a position and on how far off its own clock was. | - | Space: sun #FFF4E6 4.2, hemi 0.12, exp 1.1 |
| ch32_08 | 25:32.52 | 4.06 | board / gnss | With clearer signals from enough different directions, it could make the travel times agree on a position and on how far off its own clock was. | - | Dark navy interior |
| ch32_09 | 25:36.58 | 2.62 | street / phone | The map could then put that answer on the corner and show you which way to walk. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch32_10 | 25:39.20 | 2.62 | street / aerial | The map could then put that answer on the corner and show you which way to walk. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch32_11 | 25:41.82 | 4.39 | street / sky | It feels like something up in space finally spotted you. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |
| ch32_12 | 25:46.21 | 3.69 | street / street | But the whole time, your phone was the one doing the finding. | - | Daylight: sun #FFF1DE 3.2, HDRI sky, fog #C4D2E0 |

### 2.4 End tail

| Shot | Timecode | Subject | Motion | Notes |
| --- | --- | --- | --- | --- |
| END | 25:49.44 | Last frame of ch32 held 6 s | Still | Music cue E rings out to the final frame |

## 3. Colour and Material System

All colours are authored as sRGB hex; three.js converts them to linear for lighting (ColorManagement on). Output: ACES Filmic tone mapping, sRGB transfer. Linear values below are per channel (0 to 1).

### 3.1 Brand palette

| Name | HEX | sRGB (0-255) | Linear RGB | Use |
| --- | --- | --- | --- | --- |
| Shell Navy | `#0E1A30` | 14, 26, 48 | 0.004, 0.010, 0.030 | Backgrounds, label text |
| Panel Navy | `#18243C` | 24, 36, 60 | 0.009, 0.018, 0.045 | Panels, plates |
| Shell Cyan | `#30C0D0` | 48, 192, 208 | 0.030, 0.527, 0.631 | Signals, data, timers |
| Deep Teal | `#205060` | 32, 80, 96 | 0.014, 0.080, 0.117 | Secondary data |
| Shell Orange | `#FF7030` | 255, 112, 48 | 1.000, 0.162, 0.030 | Cutaway faces, accents, plate bars |
| Shell White | `#F2F2F0` | 242, 242, 240 | 0.888, 0.888, 0.871 | Text |
| Output Yellow | `#F5C518` | 245, 197, 24 | 0.913, 0.558, 0.009 | Sparingly, outputs |
| Card panel | `#0F1825` | 15, 24, 37 | 0.005, 0.009, 0.019 | Number card background at 95% |
| Card accent | `#5BB4D6` | 91, 180, 214 | 0.105, 0.456, 0.672 | Card left bar (10 px) and subline |
| Blue dot core | `#2A9AD8` | 42, 154, 216 | 0.023, 0.323, 0.687 | Map dot (emissive #1A8AD0 at 0.9) |
| Blue dot rim | `#F0F2F4` | 240, 242, 244 | 0.871, 0.888, 0.905 | Dot ring |
| Signal beam | `#6AD8F0` | 106, 216, 240 | 0.144, 0.687, 0.871 | Satellite beams |
| Signal beam bright | `#8FE8FF` | 143, 232, 255 | 0.275, 0.807, 1.000 | Beam core / pulses |

### 3.2 Lighting rigs

| Rig | Key (sun) | Fill | Rim / env | Background / fog | Exposure | Colour temperature |
| --- | --- | --- | --- | --- | --- | --- |
| Daylight outdoor (street, park, highway, rural, survey, house, timing, station, canyon, line) | Directional #FFF1DE, 3.2, direction (-0.55, 0.85, 0.42), 4096 px shadow map | Hemisphere sky #CFE0FF / ground #5A5048, 0.35 | HDRI kloofendal_48d_partly_cloudy_puresky (Poly Haven), env intensity 1.0, rotated 1.2 rad; point/spot lights x0.25 | bg #9FB4CC, fog #C4D2E0 260-1400 m (street) | 1.0 | Sun about 5500-5800 K [TBD - confirm with source, estimated from #FFF1DE] |
| Space (orbit) | Directional #FFF4E6, 4.2, SUN_DIR = normalize(120, 40, 90) | Hemisphere #5A7AB8 / #0E1830, 0.12 | Fresnel atmosphere shell; star points; env 0.05 | bg #03060D, no fog | 1.15 (orbit set) | about 5800-6000 K [TBD - confirm with source] |
| Satellite close-up | Kit default directional [TBD - confirm with source] | Hemisphere | env 0.2 | bg #03060D | 1.5 | [TBD - confirm with source] |
| Navy interiors (board, die, control, atmos) | Kit look rig: hemisphere + directional (values per set) [TBD - confirm with source] | Soft fill, no crushed blacks | env 0.25 to 0.34 | bg #070D1A to #101A2C, fog #0C1424 to #1A2840 | 1.9 to 2.2 | Cool navy with cyan signal accents |

Post: bloom 0.16 (threshold 0.95), vignette 0.30, grain 0.018, chromatic aberration 0.0002, light depth-of-field (blur 0.0007), highlights clamped (no white hotspots). GTAO ambient occlusion is OFF (it blacked out large glass faces).

### 3.3 PBR materials

| Material | Base colour | Metalness | Roughness | Emission | Other |
| --- | --- | --- | --- | --- | --- |
| Window glass | #7D93A6 | 0.9 | 0.07 | #222E3A at 0.5 | Env 1.0; highlight clamp off |
| Curtain wall (glass towers) | #8AA0B4 | 0.9 | 0.06 | #2C3C4E at 0.55 | Mullions + spandrel bands |
| Spandrel panels | #353A40 | 0.25 | 0.6 | - | - |
| Window frames | #2A2D31 | 0.7 | 0.35 | - | - |
| Shop glass | #2A3A44 | 0.6 | 0.05 | - | Opacity 0.85, env 1.4 |
| Day glass (replaces lit windows) | #7D93A6 | 0.9 | 0.07 | #222E3A at 0.5 | - |
| Road paint | #D8D6CC | 0 | 0.75 | - | Worn off-white |
| Centre line | #C8A030 | 0 | 0.75 | - | Double yellow |
| Stair rail | #8A9098 | 0.9 | 0.3 | - | - |
| Earth surface | Day map (8K) | 0 | Map: oceans 0.5, land 0.92 | Night-lights map #FFC890 at 1.6, dark side only | Shader masks by SUN_DIR |
| Earth clouds | #F4F6F8 | 0 | 0.9 | - | Alpha map, no depth write |
| Cut faces (cutaways) | Texture | 0.75 | 0.38 | Edge glow at 1.6 (thin orange border) | - |
| PBR textures (Poly Haven, 1k) | Diffuse map | 0 (map) | Roughness map | - | Normal + AO maps; world-metre UVs; anti-tiling blend on large grounds |

Subsurface scattering is not used in any material. Texture tints (multiplied in linear): wood_planks_grey #9AACB8, grey_roof_tiles #9A9A9A, gravel_floor #9C968C, aerial_grass_rock #A4BC94, square_concrete_pavers #B4B4B0.

## 4. 3D Graphics and Asset Specs

This film has **no 3D-print deliverable**. All geometry is real-time render geometry, so multi-colour or filament mapping is **N/A**. Scale is 1 scene unit = 1 m = 1000 mm.

### 4.1 Hierarchy

```
scene
  set groups (one visible per shot): street, park, line, highway, rural, survey, timing, house, station, canyon, orbit, satclose, atmos, board, die, control
    lights (sun + hemisphere), HDRI environment (daylight sets)
    ground plane (extended x12 to the horizon), PBR street furniture, buildings (instanced windows/frames)
    hero objects: blue dot, phone, satellites, telecom tower, tripod antenna
    overlays: beams, spheres/rings, pins, sparks
  HTML overlay: pill labels, number cards, @shelloff3D handle
```

### 4.2 Key dimensions

| Asset | Size (m) | Size (mm) | Notes |
| --- | --- | --- | --- |
| Street carriageway | 12.1 wide (curb to curb) | 12,100 | 4 lanes, curbs at +/-6.05 |
| Sidewalk slabs | 0.18 thick | 180 | Split around the subway opening |
| Crosswalk stripe | 0.6 x 3.2 | 600 x 3,200 | 11 stripes at 1.15 m pitch |
| Corner buildings | 14-22 wide x 18 deep, 4-12 floors | 14,000-22,000 x 18,000 | Instanced recessed windows |
| Distant city ring | 18-38 wide, 25-95 tall, at 170-240 m | - | 70 boxes, no shadows |
| Rooftop telecom tower | 20 tall | 20,000 | 3-leg galvanised lattice, sector antennas, dishes, red beacon |
| Blue dot | 0.84 diameter, 0.08 thick | 840 x 80 | Emissive core + white torus rim |
| Subway opening | 7.2 x 2.6 | 7,200 x 2,600 | Stairs to y = -3.3 m |
| Phone | Model scaled to about 0.15 long [TBD - confirm with source] | about 150 | Smartphone Highpoly (OrbArts) |
| Earth | Model radius [TBD - confirm with source] | - | Not to scale with orbits (stated in description) |

### 4.3 Mesh, UV and texture notes

- Meshes are not checked for watertight (manifold) geometry, since nothing is printed. Status: [TBD - confirm with source] if a print or game export is ever needed.
- Procedural boxes use world-metre UVs (`wbox`/`wplane`), so textures keep real-world scale. Poly Haven textures come at 1k resolution with diffuse, normal, roughness and AO maps. Large grounds use an anti-tiling shader (a second rotated, larger sample plus slow brightness drift).
- Earth: day map, night-lights emissive map, generated roughness map (`ph/earth_rough.jpg`), cloud alpha map.
- Credited models: Realistic Earth 8K (Shady Tex), Generic Sedan Car (MMC Works), Compact Hatchback (RCC Design), Semi Truck (Neo), Smartphone Highpoly (OrbArts), Street Lamp (bez_glaza), A14 air conditioners (PVE-visp), Petiolate oak tree (Georgeous), Oak tree (massive-graphisme), Office Desk (AleixoAlonso), Office Chair (crow.bite), Data Center Server Rack (EntropyNine): all CC BY 4.0. Poly Haven HDRI, textures and models: CC0. The final used-in-cut list is [TBD - confirm with source].

### 4.4 Cameras per set

| Set | Camera | Position (m) | Look-at (m) | FOV (deg) |
| --- | --- | --- | --- | --- |
| park | aerial | 70,80,95 | 14,0,6 | 42 |
| park | over | 12,150,10 | 12,0,8 | 40 |
| park | fountain | -14,4.5,16 | 0,3,0 | 44 |
| park | band | 28,5,10 | 42,4,-8 | 44 |
| park | friend | 26,3,34 | 18,1.5,24 | 44 |
| park | low | -6,2.2,36 | 14,1,10 | 50 |
| park | path | 10,1.7,-60 | 70,2,-62 | 46 |
| park | pathTop | 40,60,-20 | 48,0,-60 | 42 |
| park | statue | -8,5,52 | -22,3,40 | 44 |
| line | side | 0,9,58 | 0,5.5,0 | 58 |
| line | a | -62,6,18 | -30,3,0 | 46 |
| line | b | 62,6,18 | 30,4,0 | 46 |
| line | rx | RX+8,3,10 | RX,2.5,0 | 44 |
| line | top | 0,34,66 | 0,3,0 | 58 |
| highway | wide | -40,22,40 | 10,0,4 | 44 |
| highway | over | 0,60,6 | 0,0,5 | 40 |
| highway | exit | -10,9,-16 | 40,2,10 | 44 |
| highway | car | -20,4,-6 | -6,1,5.6 | 40 |
| highway | side | -6,3,-18 | -6,1.5,4 | 44 |
| highway | lot | 90,16,0 | 120,2,28 | 44 |
| rural | wide | -40,9,30 | 10,2,0 | 46 |
| rural | road | -60,2.2,-2.5 | 40,1.5,1 | 44 |
| rural | car | 4,2.6,7 | 0,1.1,1.6 | 42 |
| rural | sky | 6,2,8 | 0,60,-20 | 60 |
| rural | high | -30,50,60 | 0,0,0 | 46 |
| survey | wide | 4,6,24 | 0,1.4,0 | 46 |
| survey | base | -3.4,1.9,3.2 | -6,1.6,0 | 40 |
| survey | rover | 11.5,2.4,7 | 9,1.8,4 | 40 |
| survey | wave | 16,6,14 | 6,8,0 | 46 |
| survey | ruler | 2,3.6,9 | 2,3.5,4 | 40 |
| survey | flags | -24,1.6,9 | 10,0.8,6 | 46 |
| timing | wide | -10,12,40 | 8,8,-6 | 46 |
| timing | puck | 10.5,4.6,0.8 | 8.6,3.85,-1.6 | 36 |
| timing | inside | 8.5,3.8,5.5 | 6.5,1.4,-1.2 | 46 |
| timing | tower | 12,5,24 | -8,16,-4 | 54 |
| timing | sub | 18,6,16 | 36,4,-18 | 46 |
| house | front | -10,4,26 | 1,3.5,0 | 44 |
| house | high | -14,20,18 | -1,2,-0.5 | 44 |
| house | inside | -6.5,8.5,6.5 | -2,0.9,-1 | 42 |
| house | router | -1.3,1.5,0.4 | -2.4,1.0,-1.1 | 40 |
| house | phone | -1.4,1.35,-0.75 | -1.5,0.95,-0.9 | 38 |
| house | tower | -44,14,30 | -60,18,-80 | 40 |
| station | wide | -20,10,40 | 2,5,-2 | 46 |
| station | dish | 20,4,14 | 10,7,-2 | 46 |
| station | dome | -18,3,10 | -8,4,-4 | 44 |
| station | up | 16,2,10 | -20,50,-60 | 56 |
| satclose | hero | 3.6,1.2,4.2 | 0,-0.2,0 | 40 |
| satclose | under | 1.2,-3.2,2.4 | 0,-0.3,0 | 46 |
| satclose | wide | 9,3,11 | 0,-1.5,0 | 40 |
| satclose | inside | 1.9,0.35,0.9 | 0.15,0.05,0 | 38 |
| satclose | clocks | 1.15,0.3,0.55 | 0.15,0.1,-0.05 | 36 |
| satclose | earthward | 0.8,1.8,1.4 | -0.2,-8,-1 | 52 |
| atmos | slice | 40,14,44 | -5,10,0 | 40 |
| atmos | iono | 14,15,34 | -8,13,0 | 36 |
| atmos | low | 16,4,30 | -2,3,0 | 40 |
| atmos | ground | 5,1.2,10 | -10,12,-2 | 55 |
| atmos | sat | -14,30,18 | -24,22,-2 | 42 |
| board | hero | 52,62,28 | 10,0,-30 | 38 |
| board | wide | 70,140,110 | 0,0,-5 | 40 |
| board | gnss | 36,22,-6 | 18,2,-24 | 34 |
| board | ant | 10,22,-40 | 28,4,-68 | 38 |
| board | soc | 14,30,-26 | -6,2,-46 | 36 |
| board | sensors | -2,22,-6 | -22,2,-27 | 34 |
| board | tcxo | 38,18,2 | 23,1.5,-15 | 34 |
| board | low | 40,9,-4 | 16,3,-28 | 40 |
| die | hall | -40,9,0 | 10,1,0 | 50 |
| die | lane | -8,4,6 | 4,0.2,-3 | 40 |
| die | meter | 28,6,9 | 34,1.5,0 | 44 |
| die | screen | 0,6,10 | 0,6.5,-15 | 50 |
| die | top | 0,40,14 | 0,0,0 | 50 |
| canyon | street | -40,2,2 | 20,14,0 | 56 |
| canyon | up | 8,1.8,6 | -6,60,-10 | 66 |
| canyon | high | -70,175,4 | 14,0,4 | 46 |
| canyon | rx | 10,3.5,3 | 4,1.4,9.2 | 40 |
| canyon | wide | 70,24,4 | -10,30,-2 | 52 |
| control | room | 12,3.4,10 | -2,2,-8 | 50 |
| control | wall | 0,2.6,2 | 0,3.2,-12 | 52 |
| control | desk | -6,1.6,0.6 | -8,1.1,-4.5 | 44 |
| street (day) | stairs | SX+3.4,-1.3,SZ | SX-6,3.2,SZ | 56 |
| street (day) | corner | -17,1.65,-3.8 | -8,0.6,-8.4 | 42 |
| street (day) | street | -60,2.0,3.5 | 0,4,-2 | 38 |
| street (day) | crane | -34,22,16 | -8,0,-8 | 40 |
| street (day) | over | -3,150,-2 | -8,0,-8.6 | 16 |
| street (day) | sky | -9,1.5,-6 | -30,40,-60 | 60 |
| street (day) | top | SX-6.5,1.7,SZ+0.4 | SX+1.5,-1.2,SZ | 50 |
| street (day) | aerial | -62,42,1 | -8,0,-8 | 40 |
| orbit | wide, home, close, ... | computed around the home point from SUN_DIR | home point | [TBD - confirm with source] |

## 5. Animation and Timing Notes

- **Cutting:** about 70% hard cuts between ~4 s shots, one shot per spoken sentence. Sentences longer than 4.3 s split into equal shots. Chapters join with hard cuts.
- **Camera easing:** drift = 0.55 x linear + 0.45 x smoothstep(k); one-take moves (`take`) use full smoothstep k^2(3 - 2k); `hold` is static.
- **Pill labels:** white rgba(242,242,240,0.96), text Shell Navy, Inter 700 24 px, 22 px corner radius, leader line to the object. They appear 0.25 s after the shot starts and leave 0.10 s before it ends, fading over 3 frames, leading their noun by 6 to 12 frames.
- **Number cards:** flush left at y = 72 px (1080 reference, scaled x2 for 4K), square corners, panel rgba(15,24,37,0.95), 10 px #5BB4D6 left bar, number Inter 800 72 px #F7F7F5, subline Inter 700 22 px #5BB4D6 uppercase with 2.4 px tracking. They slide in from the left on the number word and leave 0.15 s before the shot ends. 23 cards in the film, at most 3 per chapter.
- **Handle:** @shelloff3D, bottom centre, 24 px from the bottom, Inter 600 24 px at 55% white.
- **Story moments:** blue dot accuracy circle shrinks or grows with the narration, satellite broadcast pulses (cyan), sphere/ring intersections, signal flow sparks on the phone antenna, beam bounces in the canyon.
- **Audio sync:** word timings were estimated from the script and audio (no speech recognition) [TBD - confirm with source: forced alignment would tighten label and card timing]. Music cue changes: A (cold open to ch04), B (ch05-12), C (ch13-21), D (ch22-28), E (ch29-32 + tail), each with a 5 s equal-power crossfade. Music is ducked 2:1 by the voice (30 ms attack, 400 ms release). No whooshes; only real recorded sound effects.

### 5.1 Number cards

| Shot | Card |
| --- | --- |
| ch02_04 | 20,200 km / GPS ORBIT ALTITUDE |
| ch03_03 | 300 m / FROM THE FOUNTAIN |
| ch03_08 | 400 m / FROM THE BANDSTAND |
| ch05_09 | ~67 ms / STRAIGHT OVERHEAD |
| ch06_02 | 300,000 km / PER SECOND |
| ch06_03 | 1 µs / ≈ 300 M OF LIGHT |
| ch06_05 | +3 km / FROM 10 MICROSECONDS |
| ch07_04 | +3 km / ON ALL FOUR |
| ch08_02 | 1 km / BETWEEN TWO TRANSMITTERS |
| ch08_05 | 1,200 m / MEASURED TOTAL |
| ch08_09 | −100 m / FROM EACH READING |
| ch09_08 | 4 / UNKNOWNS: X, Y, Z, TIME |
| ch09_11 | 4+ / SATELLITES NEEDED |
| ch12_10 | ~10⁻¹⁶ W / SIGNAL AT THE ANTENNA |
| ch13_04 | ~2 / ORBITS PER DAY |
| ch19_05 | −7 µs / PER DAY FROM SPEED |
| ch19_07 | +45 µs / PER DAY FROM WEAKER GRAVITY |
| ch19_10 | 38 µs / FASTER PER DAY |
| ch19_13 | 11.4 km / OF LIGHT TRAVEL |
| ch21_08 | L1 + L5 / TWO FREQUENCIES |
| ch23_07 | ~5 m / TYPICAL PHONE ACCURACY, OPEN SKY |
| ch29_04 | 4 / GLOBAL SYSTEMS |
| ch30_14 | ~2 cm / WITH RTK CORRECTIONS |

## 6. Render, Export and QA Checklist

- [ ] Each chapter at 3840 x 2160, 30 fps, 8 samples, `&day` look, workers 1 (laptop NVIDIA T500, one chapter at a time).
- [ ] Chapter masters: H.264 High yuv420p with chapter audio; blank-frame and loudness checks pass per chapter.
- [ ] Alpha: none (opaque frames). No alpha channel needed for delivery.
- [ ] Cold open (6 x 4 s) and 6 s end tail re-encoded to match the chapter stream (libx264 crf 14, same profile and timebase), then stream-copied together with the chapters.
- [ ] Audio: voice to -14 LUFS, music bed under it, two-pass loudnorm to -14 LUFS integrated / -1 dBTP; AAC 320 kb/s 48 kHz stereo.
- [ ] Watch the full film once: no black frames, no label overlapping a card, cards readable on a phone, frame brightness readable (target luma about 30 to 40 inside, natural daylight outside).
- [ ] Description: real chapter timestamps from `chapter-starts.txt`, sources, simplifications, model credits for models actually in the cut.
- [ ] Upload only when the creator says so.
- Print/export checks: N/A (no 3D-print or asset export deliverable).

**Open questions and dependencies**

- Final word alignment for label and card timing [TBD - confirm with source].
- Satellite close-up lighting and the rural phone shot are the two weakest scenes (known).
- Exact Earth model radius and orbit camera FOVs [TBD - confirm with source].
- Render finish estimated around 1:30 AM 22 Dec UK; the join runs after that on the laptop.

---

## 7. v2.2 additions (21 Dec 2026): visual upgrades, location re-skins, one-camera takes

Everything above stays locked: 4K30, 8 samples, ACES Filmic, no GTAO, no people, palette, overlays and the v2.1 maths. No new chapters, sets or shot rows were added. Shot slots are re-dressed in place.

### 7.1 Visual upgrades
| Upgrade | Set / chapters | Exact values |
|---|---|---|
| Street map readability | `street`, ch01 + ch23 | 3 point fills #CFE0FF, intensity 6, range 11 m, at y 3.0 under the corner awnings (no shadows). Hero phone held at (-16.83, 1.53, -3.64), screen to lens, roll -0.2, tilt -0.12; cam `hero` (-17.3, 1.62, -3.45) → (-12.5, 0.9, -6.6), fov 40, push 0.12. Pill "Blue dot" on the phone's dot. Card "~5 m / TYPICAL PHONE ACCURACY, OPEN SKY" on ch01_05 (source: gps.gov, about 4.9 m under open sky). Blue dot core #2A9AD8, rim #F0F2F4 (was #2AA8DC). |
| Satellite close-up | `satclose`, every chapter that uses it | MLI bus #C9A04A, bump (crinkle) 1.4, roughness 0.32, metalness 0.85. Clocks #9AA3AD brushed (metal 0.85, rough 0.35), cyan #30C0D0 status rings. Peel panel with 4 thin #FF7030 edge bars. Key #FFF4E6 4.2, hemi 0.25, rim #6AD8F0 0.6. Earth limb in the lower ~35% of frame, one shared 8K texture set with `orbit`. |
| Clock-bias dial | `orbit`, ch04, 07, 09, 10, 15 | 260×300 px panel at x 1510, y 330 (1080p space), #0F1825 95% with a 6 px #5BB4D6 top bar, #205060 track, #30C0D0 arc, white needle, "CLOCK BIAS" #5BB4D6 caps. The needle and the sphere radii share one smoothstep over 15–85% of the shot: 10 µs = +1.2 units = +3 km. On the "4 / UNKNOWNS: X, Y, Z, TIME" shot it runs 10 → 0 µs while the four spheres close in. |
| Rural dashboard | `rural`, ch27–28 | Car turned to run along the road. Phone in a dash mount 36% back from the bonnet, screen to the driver. Cams `dash` (fov 36, fixed) and `pass` (fov 50, fixed). Interior bounce #CFE0FF (6 + 3, range 3 m). Beams #6AD8F0, opacity 0.35. Screen: blank grid when offline, "No service", "NO CELL SIGNAL / SATELLITE FIX ONLY". |

### 7.2 Beat swaps (same shot count)
- ch02: the "follow the dot" street shot is a take from the corner into the phone. The orbit shot is a take close → home → wide.
- ch06: the ruler keeps the script's numbers: 1 µs ≈ 300 m, then 10 µs = +3 km. "1 µs = 3 km" would be wrong.
- ch09: the clock-bias dial shrinks the spheres (10 → 5 → 0 µs).
- ch11: strip 3 slides across in one held shot and lights when it lands on the match (sweep 4.5 → -2.5, then 2.2 → 0).
- ch17: horizon dome over the corner: a 16 m hemisphere, #6AD8F0 at 7%, an #8FE8FF wire at 22%, a #30C0D0 horizon ring, pill "Your horizon".
- ch22: direct path cyan and the echo orange, drawn together on the high, wide and rx shots.
- ch26: grey raw-fix ghost between the lanes, with the blue dot snapped onto the road. Pills "Raw fix" and "Drawn on the road".
- ch27: the dot on a blank map (no tiles) with the no-signal banner.

### 7.3 Location re-skins (existing sets, shared materials and instanced pools)
- **Grid yard** (`timing`, ch31_01 and ch31_09): aluminium busbars on post insulators, a gravel yard and a chain-link line. Cams `yard` (16, 2.4, 9) → (32, 4.5, -16), fov 48, crane 0.3; `yard2` (46, 10, 8) → (34, 3, -18), fov 46, orbit 22°.
- **Harbour + bridge pylon** (`survey`, ch30_01 and ch30_15): water east of the site, a quay edge, and a 72 m pylon with a deck at 26 m and stay cables. Cams `harbor` (crane 0.25) and `quay` (track 0.2). Open sky over the water against the shadowing structure.
- **Rail tunnel portal** (`highway`, ch25 "little errors build up"): ballast, 120 instanced sleepers, two rails, a grass embankment and a concrete portal at x 69.5. The dot runs into the mouth and its circle grows (dead reckoning). Cams `rail` (track 0.25) and `portal` (push 0.12), pill "Estimate drifting".
- **Warehouse / loading bay** (`house`, ch25 only): the house's own meshes swap to corrugated steel (1K canvas), a standing-seam roof and dark glazing. The porch is removed and a loading dock, two roller doors and four #F5C518 dock bumpers are added. Same footprint and cameras; ch24 keeps the house.

### 7.4 One-camera takes (centripetal Catmull-Rom, alpha 0.5, easeIO5 speed, per-key FOV)
CO6, ch01_01, ch02 (street + orbit), ch05 (side → home → close), ch14 (close → side → wide), ch18 (low pass beside the car, approach then recede), ch22 (high → wide → street → rx → up), ch23 (stairs → top → corner, card shot stays on push), ch27 (road → cab → passenger → dash), ch31 (yard → puck → inside → oscillator). Rows split into pieces keep one unbroken take (seg). No take sits on a number-card shot, and every take stays inside one set. Pills hide while their anchor is off screen.

## 8. v2.7 additions (25 Dec 2026): music, logo, subscribe, grass, roads, cars

This section replaces any older line about cue times, the end tail, grass, roads or cars.

### 8.1 Music, whole film

Five original cues, already made. The voice pushes the music down 2:1 (30 ms down, 400 ms back). Acts change over 5 seconds.

| Cue | From | To | What happens | Level |
| --- | --- | --- | --- | --- |
| M1 (A) | 0:00.00 | 0:26.00 | Cold open. Fades in over 0.6 s, full level in the gaps, ducks under each line; +2 dB swell at 25.10 under the title line | -22 LUFS open, about -28 to -32 under voice |
| M1b (A) | 0:26.00 | 0:27.20 | Rings out under the closed logo capsule | fade to silence, 1.2 s |
| logo (logo's own sound) | 0:26.00 | 0:32.00 | Latch at the opening, chord on the finished logo. No film music on top | -18.7 LUFS |
| M2 (A) | 0:32.00 | 2:58.89 | Chapters 1 to 4. Picks up cue A exactly where the cold open left it, 2 s fade-in | -28 to -32 under voice |
| M3 (B) | 2:58.89 | 9:12.75 | Chapters 5 to 12, act change with a +2.5 dB swell | -28 to -32 under voice |
| M4 (C) | 9:12.75 | 17:06.51 | Chapters 13 to 21, act change with a +2.5 dB swell | -28 to -32 under voice |
| M5 (D) | 17:06.51 | 22:52.16 | Chapters 22 to 28, act change with a +2.5 dB swell | -28 to -32 under voice |
| M6 (E) | 22:52.16 | 25:57.44 | Chapters 29 to 32, act change with a +2.5 dB swell | -28 to -32 under voice |
| M7 (E) | 25:57.44 | 26:04.44 | End tail. +2 dB lift, last note ends on the last frame | -22 LUFS |

### 8.2 Logo

- **Time:** 0:26.00 to 0:32.00, 6.0 s, between the cold open and chapter 1.
- **Position and scale:** full screen and centred. The ring is about 1520 px wide, the name about 2030 px wide, on a 3840 x 2160 frame.
- **In:** hard cut on the closed capsule while the cold open music rings out for 1.2 s. **Finished logo and chord:** 0:29.75. **Out:** hard cut to chapter 1.
- It is your approved logo animation, unchanged.

### 8.3 Subscribe button

| | First | Second |
| --- | --- | --- |
| Time | 9:06.30 to 9:12.70 | 25:57.74 to 26:04.14 |
| Where | End of chapter 12, right after the weak-signal payoff, 35% in | End hold, after your last line |

- **Position and size:** bottom left, 1578 x 476 px at x 0, y 1568 on a 3840 x 2160 frame. Clear of the number cards (top left), the MATCH screen and the @shelloff3D handle.
- **Motion:** slides in from the left, button click at 1.2 s, bell at 2.5 s, slides out from 5.75 s. 6.4 s in all.
- **Sound:** real recorded click and small bell, quieter at the end of the film.
- **Why not in the intro:** the first minute has the hook, the logo and the first problem. Asking before the film has shown anything tends to feel early, so the first ask follows the first big payoff.

### 8.4 Grass: Drone film chosen over Maglev

| | Maglev (in the film until now) | Drone "green pasture" (chosen) |
| --- | --- | --- |
| Near the camera | Scattered dark clumps on a flat ground picture | Even cover of 3D blades that thins out with distance |
| Middle distance | Dark ripples, ground reads as a stretched picture | Soft natural colour changes, blades and ground share one colour |
| Overhead shots | Visible repeating texture | No repeat, but clearly blotchy light and dark areas |
| Light | Baked for a lower sun | Built for the same sky picture the GPS film uses |

**Why:** the GPS film sees grass mostly from 1 to 10 m, in bright midday light. There the Drone grass blends into the ground, and the Maglev grass does not. The Drone film has 12 grounds. I took the green one, because the dry prairie from its opening looked like desert in the GPS scenes.

**Exact setup** (Drone film numbers, copied from its own file):

- Ground: forrest_ground_01, tiled at 2.4 m and 6.48 m in two rotated layers, base colours (0.112, 0.162, 0.046) and (0.165, 0.185, 0.066) linear, shine cut to 15%.
- Blades: 10.5 cm tall, density 1.35, 10% left bare, lean 0.95, tips (0.225, 0.325, 0.085) and (0.36, 0.36, 0.13), roots darkened to 34%, slight wind.
- Three rings around the camera: 0 to 8.5 m, 7.5 to 22 m, 19 to 46 m, at most 16,000, 20,000 and 24,000 clumps.
- **One difference:** brightness x 0.62, because the GPS daylight is brighter. The GPS trees already use the same factor.
- Trees and bushes stay minimal, as you asked on 22 Dec.

**Where it is used:** the cold open country shot, and ch3 (park), ch4 (park), ch6 (power line), ch8 (power line), ch13 (park, ground station), ch16 (park), ch18 (highway), ch19 (power line), ch23 (park), ch24 (house), ch25 (house, highway, rail portal), ch26 (highway), ch27 (country road), ch28 (timing yard, country road, survey field), ch30 (survey field, harbour), ch31 (timing yard, grid yard).

### 8.5 Roads

One road surface for the whole film: Poly Haven asphalt_02 (CC0) at real size, darkened, with wheel tracks, patches, sealed cracks and grit along the edge. Lane paint is worn close up.

- **City corner:** four lanes, double yellow line, ladder crosswalks, stop lines, concrete gutters.
- **Glass tower street:** four lanes, kerbs, sidewalk pavers at real size (they were stretched into streaks).
- **Highway:** four lanes, service road, curved exit ramp, steel guardrail with reflectors, gravel edges. The tunnel hill no longer covers two lanes.
- **Country road:** two lanes, white edge lines, gravel edges that fade into the grass.
- **House:** street with kerbs and a poured concrete drive.

### 8.6 Cars

The Drone film's own car kit, unchanged: sedan, SUV and van with real wheel arches, treaded tyres, glass with seats behind it, lamps and mirrors. No brands. Colours: navy, slate, silver, white, teal, graphite. Every car now drives along its lane on the right. The siren car is the navy sedan.

The country road car also has a finished inside for the dashboard shots: soft dash, driver display, vents, mirror and a clear windscreen. The old inside was almost black.

### 8.7 Shadows

Outdoor sun shadows were being drawn at twice their size in the wrong place, so cars and posts seemed to float. Fixed in every outdoor scene except the city corner, which was always right.

### 8.8 Render

30 of 33 parts change. Only chapters 7, 9 and 14 are reused. The finished film stays untouched in its own folder.
