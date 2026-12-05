# Architecture spec (round 5, 2026-12-02)

Approved through three mood-board rounds (`moodboard.html` here). The architecture is authoritative
over the old layout; Facet's places, poses and animations follow it, not the other way round.

## Story
A descent down the city's towers, top of the page to the street:
- Crown (hero): the framing towers' crowns, open sky, the far city.
- Bridges (About, Experience): sections carried on viaducts.
- Shafts (Education, Skills, Projects, Achievements): sections are bays of a tower wall.
- Foundations (Focus areas, Stats, News): sections carried on iron.
- Street (Contact, footer): ground level, the bench in its alcove.

## Planes
- Far (0.08x): packed skyline; common roofs (gable, mansard, stepped gable, nave, plain spire, ogee,
  bell, dome) with one-off crowns (belfry, clock stage, open lantern stage, helm, tiered); twin
  spires and twin turrets rare. Two depths in fog; lit windows single pixels.
- Midground (0.3x): the two framing towers at the page's sides, crowns in the first screen, storeys
  down the page, buttress feet and rusticated bases at the foot. Centre open onto the far city.
  No banners, no vault, no flanks.
- Page (1x): every section is a structure (`src/components/world/arch/`).
- No foreground plane.

## Sections (page layer)
- Each section spans the full width, past the screen edges, so no end hangs in the air.
- Viaduct: coping, iron balustrade, pedestals with lamp standards above; arches below, open
  onto the city. Bay: cornice with iron cresting above; stringcourse and corbel table below.
  Iron: plate girder above, lattice truss below, no wall.
- The heading sits in an inscription tablet (stone) or a riveted nameplate (iron).
- Cards are recessed panels: flat dark inset (text contrast unchanged), moulded stone frame or
  riveted iron frame (9-slice border images).
- The wall: articulated ashlar and lit lancet bays in the margins; behind the content column the
  wall is quiet (joints at low contrast), faded sideways only, so no edge ever shows.
- Gaps between sections show the city, so the parallax and the descent still read.

## Light
- Every light hangs (chain from an arch, girder or bridge) or is mounted (wall bracket, post).
- Lamp standard: stone post, three-sided glass house on an iron collar, bell-cast iron cap with a
  plain ball (L1). Lantern art unchanged. Lit rain round lights stays.
- Every window lit.

## Colour
- No new hues. Depth by value and fog. Light: cyan, violet, peach. Iron: the lantern's iron.

## Hero platform
- A thin crystal deck in faceted segments, both ends cut, a shallow faceted keel, motes below:
  held up by Facet's spell, so it goes wherever Facet starts (no pier, no wall fixing; Tristan,
  2026-12-02). Spell palette; no cracks or spikes.

## Bench
- Keeps its art. Set in a shallow arched alcove built for it, shadow on the wet slabs, lit by
  a lamp standard on the alcove's pier.

## Coherence (Tristan, 2026-12-02; authoritative)
The architecture tells one story down the page; nothing starts or stops without a reason.
- Every support goes down until something carries it or covers it; a pillar never ends in the air.
- If what covers it ends, the support carries on below unless the structure gives it a footing.
- Pick where supports are used; the street is not a forest of footings.
- The story as built (`world/arch/sections.ts`, "how the structures hold together"):
  - Bridges: About is the upper tier of a two-tier viaduct; its arcade's piers stand on
    Experience's deck. Experience spans tower to tower on one great arch.
  - Shafts: one building between the towers, roof cornice at Education, storeys joined by
    loggias whose piers stand on the cornice below; it rests on a great arch.
  - Foundations: iron girders, each spanning tower to tower.
  - Street: Contact is the ground floor; its wall runs on down into the footer's arcade.
- Benches, posts and pinnacles are part of their walkway: the walkway opens or widens for them.
