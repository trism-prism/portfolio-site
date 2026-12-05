# References and ideas: how to submit them

This file is the intake for the direction work. Fill in what you can, in any order, here or by pasting into chat. A half-filled form with five sharp entries beats a full one with vague ones.

Put images and screen recordings in `docs/redesign/references/` (git-ignored, so other people's work never gets committed) and name them after the entry, e.g. `R-03.png`, `R-03.mp4`.

## Why this format

Last time, the direction came from a concept, and the art rules were invented while building. That's why it drifted. A reference only helps when it says **which exact quality** to take from it and **what to ignore**, because every great site, game or film mixes ten qualities and only one or two are what you love. Each entry below pins down one quality, so I can turn it into a rule we can enforce: a colour value, a stroke weight, a timing curve, a shape rule.

**Rules of thumb**

- **One quality per entry.** If you love two things about one site, write two entries that point at the same link.
- **Specific beats many.** "The way the ears lag behind the head on a turn (0:14)" is worth more than "the character is cute".
- **Motion needs a timestamp** or a short screen recording (Win+Alt+R records a window). Words lose most of motion.
- **Anti-references count as much as references.** What you dislike rules out whole regions fast.
- **Go beyond websites.** Games, animation, film, illustration, print, packaging, toys, architecture, fashion, objects you own. At least three entries should not be websites.
- **Mark "love" sparingly**, five at most. A love is a must-have, and too many must-haves contradict each other.
- **Contradictions are fine.** Tension between two references is often where the original direction is. I'll surface them, not hide them.

---

## 1. Calibration (2 minutes)

**Three words a visitor should feel in the first 10 seconds:**
`professional · polished · creative`

**Three words they must never feel:**
`AI-slop · inconvenient · low-effort`

**The one moment people should remember or show a friend:**
Two answers. Standing feature: the projects section, kept like Sagar's (animated thumbnails that are polished, consistent in style and accurate; cards showing what each was drawn/built with, a status such as featured or community, then details, source and live demo where applicable). The single memorable moment: a smooth, polished, thoughtfully crafted and styled intro animation or landing page that makes someone remember "Tristan's Portfolio".

**Dials**: put an X where the site should sit.

|                | 1       | 2       | 3   | 4   | 5   |                    |
| -------------- | ------- | ------- | --- | --- | --- | ------------------ |
| Quiet          |         |         | X   |     |     | Loud               |
| Serious        |         | X (2.5) |     |     |     | Playful            |
| Dark           | X (1.5) |         |     |     |     | Light              |
| Calm motion    |         |         | X   |     |     | Lively motion      |
| Digital, crisp |         | X       |     |     |     | Handmade, textured |
| Minimal        |         |         |     | X   |     | Detailed, rich     |
| Engineer first |         | X       |     |     |     | Artist first       |

Set as "same as Sagar's site" on every dial except Serious/Playful (2.5) and Dark/Light (1.5). Baseline = Sagar's live site as read in this interview: Quiet 3, Serious 3, Dark 1.5, Motion 3, Digital 2, Detail 4, Engineer 2. Half-points are valid answers. Note: "Dark 1.5" was Tristan's pick; the Dark row was first marked 2 before the half-step option was known.

## 2. The six directions

Your reaction to each one on the [directions page](https://claude.ai/artifact/6RoAgCdebeHHzVDJXDSTDt). Use **keep** (could be the direction), **steal** (one part only, so name it) or **kill** (rule it out), with one line on why.

| #   | Direction                  | Keep / steal / kill        | Why, or what to steal                                                                                                                                    |
| --- | -------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Keys & Inbetweens (Naka)   | kill                       | Too illustrated, too precious, too loud (see below).                                                                                                     |
| 2   | Shadow Theatre (Hinge)     | kill                       | Same.                                                                                                                                                    |
| 3   | Fig. 1 (Tick)              | kill                       | Same.                                                                                                                                                    |
| 4   | Two-Ink Burrow (Chuck)     | kill                       | Same.                                                                                                                                                    |
| 5   | Pixel Valley (Cobble)      | kill (this execution only) | Same, plus its palette and general theme were off. Pixel art as a medium is still viable to consider; this style, scheme and these motifs are ruled out. |
| 6   | Minimal Realism (cardinal) | kill                       | Same.                                                                                                                                                    |

**Shared reason (Tristan's words, condensed):** all six were too illustrated, too precious and too loud. The theme dominated the site, so it felt like an art portfolio, not an engineer's portfolio. Art style and motifs should be a backdrop to the site, not its main draw. Sagar's site does this well, but he picked a theme that was already techy, so he had less dissonance to bridge. Open design problem: how to bridge a personal, non-techy art style to an engineering identity without the art becoming the headline.

## 3. References

Aim for 8–15 entries. Copy this block for each one.

```
### R-01 · [short name you'll recognise]
- Source:    [URL, or file in references/, or "game: Hollow Knight, City of Tears", or "film: Spider-Verse 1:02:10"]
- Layer:     [avatar | covers | motion | colour | type | layout | texture | footer scene | interaction | sound | whole mood]
- Take:      [the exact quality, e.g. "ears lag 2–3 frames behind the head on turns"]
- Not this:  [what to ignore in it, e.g. "the pastel palette, the baby proportions"]
- Feeling:   [2–3 words about what it does to you]
- Strength:  [love | like | curious]
```

**Anti-references** use the same block with `Strength: never`, and `Take` names what is wrong with it.

Short version for chat, one line each:
`R: <source> | <layer> | take: … | not: … | love/like/curious/never`

<!-- Entries go below this line -->

### R-01 · Sagar's animated project covers

- Source: https://sagargupta.online/portfolio-react/#projects (card covers; detail view `?project=sagemaker-image-classification-mlops`)
- Layer: covers | motion
- Take: Each cover is a short looping scene that shows what that project actually does (its real flow or mechanism), drawn in one consistent style so the whole grid reads as one family. Tristan wants the same design philosophy: per-project flows and structures, shown briefly. Functional note from Tristan: they run on a shared scene clock, so they must be built carefully (not only designed carefully).
- Not this: Diagram-only subject matter (cloud architecture). The covers must talk about Tristan's projects, with motifs matched to the rest of this site.
- Feeling: polished, consistent, informative
- Strength: love

### R-02 · Sagar's "Things I've built" section, whole structure

- Source: https://sagargupta.online/portfolio-react/#projects
- Layer: layout | interaction
- Take: The whole section, nearly verbatim in structure: numbered section header, filter pills with counts (All / Featured / Community / Collab / Others, where Others catches whatever fits none), search by title or technology, a spotlight card, then card metadata (date, status such as Complete or Active, version number, live/active indicator, category chip, copy-link). The detail view opens as a modal with the cover, a short summary at the same level of detail, key features, source link and live demo link where one exists.
- Not this: His motifs (swap them for this site's). Wording is a level-of-detail reference only; none of his copy is reused.
- Feeling: thorough, credible, easy to browse
- Strength: love

### R-03 · Category colour coding on the cards

- Source: https://sagargupta.online/portfolio-react/#projects (blue = featured, green = community, sky = collab, amber = others, per the analysis report)
- Layer: colour
- Take: Each cover's colour matches its category's colour, so category reads at a glance from the thumbnail alone.
- Not this: His exact blue/green/sky/amber values.
- Feeling: organised, scannable
- Strength: like

### R-04 · Sagar's intro: a short animation that melts into the page

- Source: https://sagargupta.online/portfolio-react/ (first 5 s: a hand-lettered signature draws on near-black, then the hero loads)
- Layer: motion | whole mood (intro)
- Take: Structure: a short intro animation that melts into the actual landing page, with no separate gate. Tristan's own intro should work this way.
- Not this: His signature, his name, his mascot and hero copy. (Upstream identity rule, not Tristan's own words.)
- Feeling: polish, professional
- Strength: like

### R-05 · Destiny 1 and 2 title screen

- Source: game: Destiny (2014) and Destiny 2 (2017), title screen (D1's title music is "Guardian"; D2 later reused it)
- Layer: sound | whole mood (intro)
- Take: The music swell, with the logo and title fading in and drawing themselves, the strokes eventually meeting to form one complete shape. No timestamp given; described from memory. If the site uses sound, it should be timed to the reveal. Tristan chose a short intro that melts into the landing page (structure from R-04), not a hard gate.
- Not this: Forcing a music swell or an orchestral track.
- Feeling: mysterious, melancholic, majestic
- Strength: curious

### R-06 · GRIS title screen and opening

- Source: game: GRIS (Nomada Studio, 2018), opening cutscene; music by Berlinist. Clip Tristan pointed at: https://www.youtube.com/watch?v=2g9_d713gJo, 1:00 to 1:07.
- Layer: motion | sound
- Take: The moment at 1:00 to 1:07: the statue's hand crumbles and she begins to fall, and the music changes to fit the scene. The quality is a visual event (something breaking apart) with the sound changing in step with it. Separately, Tristan endorsed the GRIS-style idea of an evolving hero state (the hero adapts to context, such as a live status or time of day); that idea came from a pasted, unverified summary, not from inspecting the game.
- Not this: Building the design around falling.
- Feeling: decline, shatter, crumble
- Strength: curious

### R-07 · A single entity that follows the scroll

- Source: https://squidwardcodes.web.app/ (a ringed planet that stays on screen and changes pose as you scroll)
- Layer: interaction | motion
- Take: One persistent object, avatar or entity (or several) that follows the visitor down the page and responds to scroll. How it's built (read from the page's script): one fixed WebGL canvas (Three.js r128), the planet made procedurally with no model file, and ONE master GSAP ScrollTrigger timeline that scrubs the object's rotation and position per section, plus a slow idle spin (slower on mobile) and a separate mobile branch.
- Not this: Everything else about the site: the space theme, the planet itself, the purple accent, the type, the layout.
- Feeling: cohesive, intricate, polished
- Strength: like

### R-08 · Hollow Knight and Silksong: silhouette on dark

- Source: game: Hollow Knight and Hollow Knight: Silksong (Team Cherry), cutscenes especially. Named example: the ending cutscene after the fifth Pantheon of Hallownest, where, in Tristan's words, the Shade Lord consumes the Radiance and destroys Godhome. (Sources I found disagree on exactly what that cutscene shows; Tristan's description is recorded as he gave it.) Tristan says practically any scene from either game works.
- Layer: avatar | covers | texture
- Take: The linework, specifically forms that read cleanly as silhouettes against dark. Applies to both the avatar and the backdrop, with more flexibility on the avatar. [Tristan: no timestamp yet; a clip would help.]
- Not this: Nothing to exclude: weight nothing for or against (characters, tone, palette and drama are all neutral).
- Feeling: mystery, fading, adventure
- Strength: love

### R-09 · Destiny 2 Dreaming City: architecture and shape language

- Source: game: Destiny 2, the Dreaming City destination (first time entering it). A Bungie artist interview says the team pushed the Awoken palette toward an Art Nouveau look, with cloud-bank shores and a geode-carved foundation. I found no making-of for its geometry or lighting.
- Layer: whole mood | layout | texture
- Take: The shape language of its architecture is what staged the atmosphere for Tristan; it is one of his favourite game environments, alongside the worlds of Elden Ring and Dark Souls.
- Not this: The sci-fi scale and the pastel-gold fantasy look. The cursed mood is neutral: weight it neither for nor against.
- Feeling: awe
- Strength: like

### R-10 · Elden Ring: first entry into Liurnia of the Lakes

- Source: game: Elden Ring, the first time entering Liurnia of the Lakes. No developer source on its design found; critics describe a lake region with constant fog and blue ambient light.
- Layer: whole mood
- Take: The reveal of scale, translated by Tristan to the feeling "there's so much more to this than I expected", as a good thing. This is about discovery and depth in the site's content, not a literal view of a huge space.
- Not this: Forcing fog, or trying to portray vast distances on the web page.
- Feeling: there's more here than I expected
- Strength: curious

### R-11 · ANTI: glow, neon and "AI palette"

- Source: https://impeccable.style/slop/ (Colour and contrast, plus Visual details). Detector rules named there: AI colour palette (purple gradients, bright cyan on dark), gradient text, cream/beige by reflex.
- Layer: colour | texture
- Take: What is wrong: these are defaults reached for without a reason, so they read as AI-made and make unrelated sites look the same. Palette and glow must be chosen for this site's identity, never by default.
- Not this: n/a (this is the thing to avoid)
- Feeling: generic, templated
- Strength: never

### R-12 · ANTI: template card and layout tells

- Source: https://impeccable.style/slop/ (Layout, Visual details). Rules named: side-tab accent border on cards, border accent on a rounded card, nested cards, identical card grids, icon tile stacked above a heading, hero metric layout (huge number, small label), hairline border plus wide soft shadow, hard offset (neobrutalist) shadow, extreme border radius, repeating-gradient stripes, glassmorphism, rough or placeholder-style SVG illustrations.
- Layer: layout | texture
- Take: What is wrong: every card gets the same weight and the same decoration, so the page looks like a template and the content has less room. Group related ideas, vary layout to fit content, and let spacing and type do the work that decoration does here.
- Not this: n/a
- Feeling: templated, decorated, cramped
- Strength: never

### R-13 · ANTI: typography tells

- Source: https://impeccable.style/slop/ (Typography). Rules named: small label above a heading, overused fonts (Inter, Geist), oversized hero headline, flat type hierarchy, crushed letter spacing, all-caps body text, tiny interface text.
- Layer: type
- Take: What is wrong: borrowed editorial shortcuts and default fonts that make unrelated products look alike. Type should have a voice chosen for this site and keep a clear size and weight hierarchy.
- Not this: n/a
- Feeling: borrowed, interchangeable
- Strength: never

### R-14 · ANTI: attention-seeking motion

- Source: https://impeccable.style/slop/ (Motion). Rules named: pulsing status dot when nothing changes, decorative blinking cursor on static text, auto-scrolling marquee, bounce or elastic easing on routine actions.
- Layer: motion
- Take: What is wrong: motion that asks for attention without meaning anything. Motion should signal real activity or state change, and routine actions should settle quickly.
- Not this: n/a
- Feeling: fussy, noisy
- Strength: never

### R-15 · ANTI: AI-sounding copy

- Source: https://impeccable.style/slop/ (Copy). Rules named: em-dash overuse, generic marketing claims ("supercharge", "world-class"), forced contrast ("Not a feature. A platform."), calling things "theater", the same text repeated in one container.
- Layer: whole mood (copy)
- Take: What is wrong: slogan rhythm and empty superlatives that replace saying what the thing does. Say what people can do and what improves.
- Not this: n/a
- Feeling: hollow
- Strength: never

### R-16 · ANTI: engineering-portfolio traps (Tristan's list)

- Source: Tristan's own list, pasted into chat. Not independently verified against specific sites.
- Layer: interaction | layout | whole mood
- Take: Five traps. (1) Scroll-jacking and forced 3D intros that lock the reader out of project details for seconds. (2) Mystery-meat navigation: custom cursors, unlabeled icons, abstract kinetic type. Keep navigation explicit: Projects, Architecture, GitHub, Resume. (3) Vibe-first, spec-last project cards: a pretty mockup with no stack, problem or measurable result. (4) Fake proficiency meters ("C++ 85%"): list concrete proof instead. (5) Form over readability: low contrast, tiny monospace, heavy WebGL that lags a work laptop; save heavy compute for real live demos.
- Not this: n/a
- Feeling: art installation, not a tool
- Strength: never

## 4. Avatar seeds

The avatar is the most personal part. It shouldn't be a likeness of you, but it should be _of_ you, the way Sagar's wave mark comes from his name meaning "ocean". Brain-dump anything that could seed it. It's fine if most of it is useless.

- **Creatures, objects or characters you've always liked, or been compared to:** Has been called a robot (socially awkward but gets a lot done quickly, well); it was teasing, possibly mean, and he doesn't mind it, but doesn't want to lean fully into "robot". Always likes spellblades: characters who use both magic and enchanted weapons, with a rogue aesthetic. His GitHub README already uses a mascot he made, the "prism spellblade" (needs a real name): a hooded, cloaked figure with a crystal prism pauldron and a glowing blade, shown in pixel art in a rainy stone town with a lantern (https://github.com/trism-prism). He would use it as the site's mascot as long as it looks good. Provenance: Tristan designed the concept and iterated on it at length with Codex (AI generation); he says drawing it himself would probably have been faster. What he likes: the obscured, shadowed face; the chunky but not cartoonish pixel-art direction; the detailed features (sword design, clothing patterns, flowing scarf). Wants a prism- or refraction-based name that keeps a rogue feel (name still open). Name candidates are interviewer brainstorm only, none chosen. Decision: the avatar is "Facet" internally (never named on the site). Tristan liked "Facet" and asked for less obvious ideas than synonyms; second round offered: Snell (Snell's law of refraction, reads like a surname), Kerf (the slit a blade cuts), Offcut (the leftover piece of a cut stone), Eighth Hue (the colour a prism does not show), Fraunhofer (the dark lines in a light spectrum).
- **Things you collect, keep on your desk, or would put on a shelf:** A mug (lots of coffee, sometimes tea), a keyboard (only has a laptop right now), a lamp.
- **Names, nicknames, handles and where they came from** (e.g. why `trism-prism`): `trism-prism` comes from his full name: (tris)tan (m)orton, "tris m", pronounced like "prism". "Prism" is just a word that rhymes and made a good username. It references the object that splits light into colours, but that should not be forced. His old handle was SirLemonThe1st (and variants); he has moved away from it. Day to day he is just called Tristan.
- **Inside jokes that could be public:** SirLemonThe1st, only as a subtle easter egg that longtime friends would recognise. Not built in as a feature.
- **Off-limits** (anything the avatar must not be or reference): No visible or unobscured face, especially no human face. A helmet or a shadowed face is fine; avoid facial features where possible. "T" (his parents' nickname for him) stays out of the professional-facing portfolio. SirLemonThe1st must not be built in beyond the easter egg.

## 5. Personal threads

What the site can reveal about you, at about the level Sagar's does about himself. Tick what's okay to show publicly, and add what's missing.

- [x] Virginia (state-level only, no town)
- [x] JMU / college
- [x] Anime and manga (GengaRate)
- [x] Games and modding (Lucid Blocks)
- [x] College football
- [x] Light, geometry and graphics (the visibility engine)
- [ ] Other: none named

All six are fine to show publicly, as content (for example a project). None of them may shape or be built into the design philosophy. This is why anime appears here as showable but is also in the hard nos for design (section 6).

## 6. Constraints

- **Method rule (Tristan):** for every reference, inspect everything available about how it was made, and implement that methodology faithfully. If no build log or source exists, reverse-engineer a methodology from what can be observed. Knowing how something is built is worth more than working backwards from the finished look, which is what failed last time. (For R-01 to R-03 the source and changelog exist at `C:\Studio\_inbox\sagar-site-analysis`.)
- **Must-haves** (e.g. a recruiter finds the résumé in 10 seconds, works great on phones, a dark mode):
   - A recruiter can find and open the résumé within about 10 seconds.
   - Dark mode as the default (matches the Dark dial at 1.5).
   - Keyboard and screen-reader basics: usable by keyboard, labelled controls, readable contrast.
   - A command palette (Ctrl/Cmd+K to jump around), like Sagar's.
   - Everything designed and built works on mobile as well as desktop, not as an afterthought.
   - The intro has a skip button so repeat visits aren't annoying.
   - Sound: UI sounds only (subtle, tactile feedback, with a toggle). No intro soundtrack, and no forced music swell or orchestral track (R-05). Tension to keep: Tristan says the sound is a big part of why Destiny and GRIS stick with him (R-05, R-06), yet chose UI-only sound for his own site.
   - The hero can evolve with context (live status, time of day, or similar), a GRIS-style idea.
   - Not yet decided: whether reduced-motion handling, a fast first-load target and "never block scroll" are rules (Tristan did not tick them when asked; skip button and mobile support stand).
   - Cover animations are built with performance in mind (Sagar's Projects section idles near 150% of a CPU core even with a shared scene clock, so cost per cover matters).
- **Deferred until the design and main site are built:** how often the intro plays (every refresh vs. first visit only).
- **Hard nos** (e.g. no sound, no 3D, no pixel fonts):
   - No anime in the portfolio's design. (A project such as GengaRate may still be shown as content; see section 5.)
   - The avatar is called "Facet" internally only. The name and the character's name must not appear anywhere on the site.
   - Tristan's projects must not guide the design direction. Last time the lighting engine did, and that was a mistake. The projects are independent from the design stage; they appear on the site as content only.
   - No forced fog and no attempt to portray vast distances on the page (R-10).
   - No custom cursor.
   - No sign-up and no tracking (no analytics or third-party trackers).
   - Not ticked as hard nos when offered, so open: no 3D/WebGL, no auto-playing sound (sound is UI-only already, see above).
- **Anything from Sagar's site you already know you want kept or dropped:**
   - Keep for now: his visual details as they are, including the numbered section labels, any pill above the headline, accent words, the dotted grid in covers and the ambient glow. None of these is recorded as an anti-reference. Revisit in the post-implementation cleanup pass.
   - Accent words are fine, but Tristan would prefer to use them differently than Sagar does.
   - Keep, nearly verbatim: the whole projects section (R-02), and the animated covers' approach (R-01).

**Contradictions noticed (interviewer notes; recorded, not resolved):**

- "Creative" and a memorable intro, versus art as a quiet backdrop to an engineer's site (section 2).
- Sound is a big part of why R-05 and R-06 stick, yet sound on the site is UI-only. R-05 takes the music swell as its quality but also rules out forcing a swell or orchestral track.
- R-09 rules out sci-fi scale, while R-10 takes the reveal of scale as its quality. Tristan resolved the visible part: R-10 is the feeling of discovering more than expected, not literal scale or distance.
- Clarification, not a contradiction: "AI-slop" (section 1) means the common AI design conventions listed in R-11 to R-16, not AI-generated assets. Tristan is using an LLM to help design the site and does not object to the mascot's AI provenance. What he needs is that the site's design philosophy and style be crafted and polished with the same rigor that went into the character.
- R-07 is a persistent WebGL entity, while R-16 lists heavy WebGL and form over readability as traps and cover performance is a must-have.

---

## What happens next

1. **Extract.** I turn every entry into attributes: values, rules, timings and shapes. Each attribute is tagged by layer and strength, and I flag the contradictions.
2. **Converge.** I cluster the attributes into 2–3 candidate directions. Each gets a board: its avatar sketch, one cover drawn the same way as on the directions page, a motion sample, and the type and colour, each checked against your calibration.
3. **Choose.** You pick one, or a hybrid with stated rules.
4. **Specify.** I write the style spec in the record format we borrowed from Astryx. Rules are numbered MUST/SHOULD, exact values are recorded as decisions with what was rejected, and reference images each name the decision they show.
5. **Prove.** The avatar rig and three reference covers are built from the spec, along with the drift check (a token lint plus judging against the reference covers) and the motion checks.
6. **Spike.** The same two screens, the hero and the projects grid with one cover and the detail modal, are built twice in the chosen style: once on the fork, once on Astryx with a custom theme. The evidence picks the base.
