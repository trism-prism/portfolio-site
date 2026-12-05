# Tripwire: world events on a map, a spiking country flagged

**Kind:** a product UI, a dashboard. **Copied from:** `mcp/BedrockVariant`, keeping its feed panel, hub and result panel; its three lanes become the map. **Scene:** `scenes/SpikeMapScene.tsx`. Story approved in round 71, from the repository alone.

## What it does

The README: "It loads the GDELT feed every 15 minutes, keeps conflict and unrest events that have a usable location, groups them into mission categories, flags unusual spikes by country, and shows everything on a map."

From the code:

- Categories come from `tripwire/gdelt/categories.py`. Cooperation events are "never kept at ingest".
- Spikes come from `tripwire/spikes.py`, which compares a country's distinct-article count with its own 28-day baseline.
- The map and the alerts are in `app/Home.py`.

| Part     | What it is                                                                                    |
| -------- | --------------------------------------------------------------------------------------------- |
| GDELT    | the feed: a 15-minute batch of event rows                                                     |
| (filter) | the hub: conflict and unrest events with a location are kept                                  |
| MAP      | eight country tiles with the events already on them, marked by category in shades of the tint |
| SPIKE    | the label on the country whose events pile up past its usual level                            |
| ALERTS   | the dashboard's alert list, where the flagged country lands                                   |

**Story (K-18):**

1. A batch arrives from GDELT and passes the filter.
2. Each event lands on the map in its country, in its category's shade.
3. One country's events pile up well past its usual level. It washes, SPIKE shows, and it lands in the alerts.

The contrast, something the product does: a cooperation event is never kept, and stops at the filter in grey.

**Forms per hop (K-23):** each event is a packet that splits off at the hub to its country, as Bedrock's requests do, and pops in where it lands. The pile is a group of dots that arrives at once, and the country activates with a tint wash and outline. The alert row lands 4 units, and its pip pops. The dropped event is a grey packet that stops at the filter's mouth and fades.

**Status colour:** an alert isn't a pass or a deny, so its pip is the tint, not green.

**Labels (4):** `GDELT`, `MAP`, `SPIKE` (tint `cc`, on its beat), `ALERTS`. **Packets (4):** three events, the dropped one. **Animated nodes (12):** three events, three landed dots, the pile, the wash, SPIKE, the alert row, the alert pip, the dropped event.

## Storyboard (6 s loop)

| Beat    | Loop fraction | What happens                                                  |
| ------- | ------------- | ------------------------------------------------------------- |
| Rest    | 0             | the feed, the filter, the map with its events, the alert list |
| Events  | 0.05–0.36     | three events pass the filter and land in their countries      |
| Pile    | 0.38–0.5      | one country's events pile up past its usual level             |
| Flag    | 0.52–0.56     | it washes; SPIKE shows                                        |
| Alert   | 0.6–0.67      | its row lands in the alerts; the pip pops                     |
| Dropped | 0.72–0.82     | a cooperation event stops at the filter and fades             |
| Hold    | to 0.9, 0.94  | everything holds, then fades together                         |
