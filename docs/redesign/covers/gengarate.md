# GengaRate: refresh-token rotation and reuse detection

**Kind:** memory, a store that's written and read. **Copied from:** `mcp/MemoryVariant` (two clients on the left, a hub in the middle, a table on the right whose new row slides in and pushes the others down). **Scene:** `scenes/TokenRotationScene.tsx`. Round 43 rebuild, on K-17 to K-24.

## Mechanism

From the repository (`anime-rating-platform`, `api/Services/SessionService.cs`, `api/Models/Session.cs`):

- A session row holds two token hashes, `CurrentTokenHash` and `PreviousTokenHash` ("its refresh token rotates, so the session is also the token family"). Only hashes are stored (SHA-256).
- `POST /api/auth/refresh` hashes the cookie's token and finds the session whose current or previous hash matches.
- Current matches: the hashes rotate (current becomes previous, the new token's hash becomes current), `ExpiresAt` slides forward (30 days, never past 90 from sign-in), and the new token goes back in the cookie.
- Previous matches: "an old token coming back means a copy was stolen: end the session". `RevokedAt` is set; the session and every token in it stop working.

Round 42 drew a growing chain of tokens; the code keeps two slots, so this cover draws the two slots.

| Part        | What it is                                                                        |
| ----------- | --------------------------------------------------------------------------------- |
| CLIENT      | the browser, its cookie holding the refresh token                                 |
| STOLEN COPY | a copy of that token taken before the refresh (dashed: not a real client)         |
| REFRESH     | the endpoint, a hub with the SHA-256 mark                                         |
| SESSION     | the session row: current hash, previous hash, expiry, user agent and IP stand-ins |

**Story (K-18):**

1. The client sends its token; REFRESH hashes it, and it matches the current slot.
2. The hashes rotate: the new hash slides into current and pushes the old one down to previous; the expiry slides forward; the new token rides back to the client's cookie.
3. The contrasting case: the stolen copy sends the old token. It matches previous, so the session is revoked: the slot lights amber, the session dims and the link to the client goes out.

**Forms per hop (K-23):** the call is a packet with its comet, and the route stays lit behind it as the live session link. It holds at REFRESH while it's hashed (the hub ring answers). Arrival rotates the slots: the new row slides in, the rest push down, and the oldest leaves the table through its edge. The expiry is a bar that extends. The reply is a different packet, a 4 px token, and the cookie's token pops in fresh. The copy's call is a packet with its comet. Revocation is the rest dimming, one amber slot, and the lit link going out.

**State changes (K-24):** the new hash slides in 8 units; the slots push down 20; the cookie token pops from 0.4 with an overshoot; the expiry grows from its end; the revoke dims the session.

**Labels (4):** `CLIENT`, `STOLEN COPY`, `REFRESH` (tint `b3`), `SESSION` (tint `cc`). **Packets (3):** the call, the reply, the copy. **Animated nodes (12):** call, its comet, its lit route, the hub ring, the new row, the push-down, the expiry, the reply, the cookie token, the copy, its comet, the revoke.

## Storyboard (6 s loop)

| Beat        | Loop fraction | What happens                                                                   |
| ----------- | ------------- | ------------------------------------------------------------------------------ |
| Rest        | 0             | both clients with their tokens, REFRESH, the session row with both hashes      |
| Call        | 0.03–0.24     | rides to REFRESH, holds while the ring answers (0.13), on to the current slot  |
| Rotate      | 0.24–0.32     | the new hash slides in, the old ones push down, the expiry extends             |
| Reply       | 0.31–0.45     | the new token rides from REFRESH to the cookie, which pops in fresh            |
| Copy        | 0.50–0.72     | rides to REFRESH, holds while the ring answers (0.60), on to the previous slot |
| Revoke      | 0.72–0.76     | previous lights amber, the session and the cookie dim, the lit link goes out   |
| Hold, clear | to 0.90, 0.94 | everything holds, then fades together                                          |
