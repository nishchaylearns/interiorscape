# /public/video

Drop the founder's message here as **`founder-message.mp4`**.

Until that file exists the studio page shows the portrait, the full transcript
and a short "the film is being cut" note instead — nothing breaks, and no
video bytes are requested (the source is only attached when someone presses
play).

---

## The one thing that makes this easy to shoot

**Only four shots need him speaking on camera. Everything else is voiceover.**

Shots A, B, C and I are him talking to the lens. Shots D through H are
pictures with his voice over the top — and that audio can be recorded
separately, sitting down, in a quiet room, with as many takes as he wants.
No camera, no crew, no pressure to get the sentence and the face right at
the same time.

That is roughly 25 seconds of on-camera speaking out of 95. Record the
voiceover first, then shoot the pictures to fit it.

### Direction for him

- One sentence, then breathe. The script is written in short sentences on
  purpose — the full stops do the work, so he does not have to "perform"
  them.
- Slower than feels natural. Nerves speed everyone up.
- He is talking to **one person** who has just walked in, not to an
  audience. If it helps, put someone behind the camera and let him talk to
  them for the voiceover.
- Don't chase a perfect take of the whole thing. Every line is its own
  sentence, so the edit can be assembled line by line.

---

## Shot list

Timings match the `t` values in `src/lib/content/founder-message.ts`.

| # | Time | Shot | Lines |
|---|------|------|-------|
| **A** | 0:00–0:20 | **Static, him to camera.** Medium shot, showroom softly out of focus behind him. He doesn't move. | "I started this studio with a dream." → "And without paying too much for it." |
| **B** | 0:20–0:25 | **Same framing**, or a very slow push in. | "Hi. My name is Ankur Taneja." |
| **C** | 0:25–0:30 | **He takes his first step forward; the camera pulls back with him**, opening out to reveal the showroom behind. The move is the reveal — start tight, end wide. | "Welcome to InteriorScape." |
| **D** | 0:30–0:41 | **Walking with clients** (voiceover). Not seated at a table — moving through the showroom, stopping briefly at a panel, handing someone a sample as they walk. Shoot it loose and follow them. | "We are a small studio in Al Quoz…" |
| **E** | 0:41–0:47 | **Workshop** (voiceover). Joiners at work, hands, a panel being edged, sawdust in the light. Close and tactile. | "The workshop is ours. The joiners are ours." |
| **F** | 0:47–0:58 | **Dolly forward along the sample wall** (voiceover). Camera glides forward down the racks with the tile and veneer collection filling one side of frame, samples racking past the lens. Keep it slow and steady — gimbal or a slider, walking pace at most. This is the money shot. | "So you pay for the work, not for the middlemen." → "That is how a luxury home can cost less." |
| **G** | 0:58–1:08 | **On site** (voiceover). Him on an unfinished project — tape measure, pointing at a run of joinery, talking to the foreman. | "We take only a few homes every year." → "So I can visit every site, every week." |
| **H** | 1:08–1:24 | **Showroom details** (voiceover). A hand flat on stone. A drawer opening slowly. A brushed sample turned next to a polished one under a raking light so the difference actually reads. | "Please come and see our showroom." → "Feel the difference between brushed and polished." |
| **I** | 1:24–1:36 | **Back to him**, warmer setup — at a table, tea in shot. To camera. | "Bring your floor plan, or bring nothing at all." → "…tell us your idea." |

Shot F pairs with the money line deliberately: the audience is looking at the
depth of the material library at the exact moment he explains why the price
is fair. The picture is the evidence for the claim.

---

## Encoding

H.264 + AAC in an MP4 is the only combination every browser plays. Aim for
1080p and keep it under ~25 MB so it starts fast on hotel wifi:

```bash
ffmpeg -i source.mov -vf "scale=-2:1080" -c:v libx264 -crf 23 -preset slow -c:a aac -b:a 128k -movflags +faststart founder-message.mp4
```

`-movflags +faststart` matters — without it the browser must download the
whole file before the first frame appears.

## Re-timing the transcript

The spoken lines live in `src/lib/content/founder-message.ts`. Play the
finished cut, note the second each sentence begins, and update the `t`
values. The transcript, the click-to-seek chapters and the gold progress
rule all read from that one array.
