# Changelog

## 1.3.33 — 2026-12-03
- Settings can now prove the Gateway connection instead of asking you to trust it. **Test connection** reads Gateway with the saved address, worker id and token and reports each outcome in its own plain words instead of one generic failure. A successful read adopts the worker id the token belongs to, so the two cannot disagree.
- Every Gateway field carries its own hint: the address on this Mac is http://127.0.0.1:8787 (another Mac needs its own https address), the worker id comes from Gateway Studio KH → Providers → Workers → Pair a worker, and the token stays readable on the worker row there, and is readable and copyable here.
- The panel and Settings now show three states that never read the same: **Not configured**, **Saved, not verified**, and **Verified and claiming**. A verification covers the exact address, worker id and token it was made with; editing any of them drops back to "saved".
- The token field has Show and Copy actions, matching Gateway's own worker row, which stays readable.
- Settings is one layout across all three generator extensions: Appearance, then Gateway Studio, then Mode, with the Flow request ids last.
- The heartbeat and every claim now carry the captured Flow model listing (id, label, modalities, lengths, ratios, reference limit), so Gateway can offer the models this worker can actually run instead of a copied catalogue. Only a real capture travels; a fallback list is never reported as live.

## 1.3.32 — 2026-11-25
- The panel now says why no video work is being claimed when Gateway has its dispatch switch off. The worker used to go quiet with nothing written anywhere — the reason existed only as Gateway's own applied control, which the panel never showed. It now writes one line when dispatch goes off and one when it comes back, keeps that state across a restart so it is not repeated every tick, and the panel shows it while the queue is empty.

## 1.3.31 — 2026-11-24
- A fresh install opens a working panel again. The panel drew the Gateway connection state before its own settings had loaded, so the first run threw and stopped the rest of the panel from setting up. Settings now load first, and the connection line does nothing until they exist. Caught by rendering the shipped build in a clean profile; a test now covers the early call.

## 1.3.30 — 2026-11-20
- Same claim rule as 1.3.29, with its edges proven: a marker still holds at exactly Gateway's lease and is released 31 s later, and a lease the health call did not return expires nothing. The panel's mode switch is now tested against the real code — before, the test pulled one function out of the panel and left the sibling it calls behind, so it failed on a reference the shipped panel always has.

## 1.3.29 — 2026-11-20
- An uncertain Gateway claim no longer needs a person to unstick it. If a claim went unanswered, this extension used to refuse every new claim until someone reviewed it in Gateway. It now expires on Gateway's own lease clock: past the lease Gateway has already let the job go, so this worker claims again and says what happened. The error is still shown; only the wait for a human is gone. An unreadable lease is never guessed at, so a live claim is never dropped early.

## 1.3.28 — 2026-11-13
- The side panel uses the same system as the image panel: 4/8/12/16 spacing, 32 px controls, 10 px radii, 11 px uppercase section titles, single-column full-width fields, and Queue video as the only primary action. Gateway keeps "Connected through Relay" under its own section title. Behaviour, ids and colours unchanged.

## 1.3.27 — 2026-11-13
- Contrast and layering pass: stronger borders in light and dark, and every text, muted, accent, primary-button and status pair measures at least 5.1:1 in both themes.

## 1.3.26 — 2026-11-13
- The Gateway pane says "Connected through Relay · <machine>" when Relay seeded this browser, marks the URL and token read-only while Relay owns them, and shows the shared readiness reason when Flow is not ready.

## 1.3.25 — 2026-11-13
- The manifest carries a fixed key, so the extension id and its storage survive versioned folders.

## 1.3.24 — 2026-11-13
- Gateway mode can reach the Gateway again: the loopback host permissions are restored, and a test fails if Gateway mode ships without them.

## 1.3.23 — 2026-11-13

- Only Standalone (default) and Gateway Studio remain. The old Story Studio mode and its connection,
  project picker and ingest UI were removed.
- A stored Studio choice moves to Standalone on load; nothing asks the user to choose again.
- Pending Studio queue rows now save to Downloads instead of being dropped.

## 1.3.22 — 2026-11-13

- Flow RPC ids are no longer hard-coded in the shipped command: a MAIN-world recorder learns them from the live page's batchexecute exchanges, with the captured ids kept only as editable fallback values in Settings (Flow request ids, advanced).
- An id that cannot be resolved is named with what was tried; the worker start probe reports "Account probe failed: …" and leaves manual work usable.
- Tests simulate a changed id, discovery falling back, and both failing, without expecting any fixed id.

## 1.3.21 — 2026-11-13

- A visibly signed-in Flow project whose account fields are missing claims with an unknown balance instead of refusing; the price quote still gates any spending.
- The panel names a failed account read ("Flow is open but Relay could not read the account (<error>). Retrying on the next check") instead of looking signed out.

## 1.3.20 — 2026-11-12

- Google Flow settings were removed; the address is fixed.
- The options page now keeps only the mode/provider, the Gateway Studio block, and the mode-conditional Story Studio connection.

## 1.3.19 — 2026-11-12

- Fleet Hub was removed.

## 1.3.18 — 2026-11-12

- Veo 3.1 - Lite no longer borrows Omni Flash 1.2's rate: Flow's own panel quoted 10 credits for one 8s 720p clip, not the 24 that rate would give, so its price now comes only from the panel line.
- One video per job is an explicit constant. A panel price for x2, x3 or x4 outputs never describes our work, because we never ask for more than one.

## 1.3.17 — 2026-11-12

- The selected model is read from the panel's model dropdown and the ratio from its checked chip, both confirmed against a live panel dump rather than guessed attributes.

## 1.3.16 — 2026-11-12

- The selected ratio is read from the settings trigger's own line, which a real capture shows reads `Video · 720p · 8s` / `crop_16_9` / `x2`, instead of guessing at a pressed-chip attribute.
- That capture also shows the video trigger carries no model name, so the selected model must come from a marked control in the open panel; without one the panel price is not used.

## 1.3.15 — 2026-11-12

- A panel price is used only when the composer's model and ratio also match the job, read from the settings trigger and the selected ratio chip. A stale model or ratio falls back to the rate table, and to a refusal when the table cannot price the job either.

## 1.3.14 — 2026-11-12

- The page price source is named `flow.panel.price` and the line is matched through wrapped whitespace and casing.
- A missing panel plus an unpriced job refuses the claim instead of quoting zero, and a page/table disagreement is covered by a background test that fails without it.

Earlier releases are in `git log`.
