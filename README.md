# Moonwatervisions: Open Agentic Web Challenge entry

> Conforms to the Worldwide Agentic Web MVP spec (Profile 0.2/0.3, which differ only in fixed links and typos). Runtime is identical to upstream agentify-website runtime as of 2026-12-16 (commit 295c757; includes the fix that removes a visitor's key from provider error replies, the per-message 90-second deadline that pauses while a confirmation dialog is open, and cookie-less manifest and links fetches). Checked with build_network.mjs --check and check_partner.mjs; 38 local tests pass.

This is a static open agentic website for the Open Agentic Web Challenge on Devpost (https://cognizant-agenticweb.devpost.com/), deadline 11 January 2027 at 16:00 UTC. Rules: https://cognizant-agenticweb.devpost.com/rules. Submit from the Devpost project page after you join: https://devpost.com/submit-to/32026-open-agentic-web-challenge/manage/submissions. It is a read-only assistant for the Liberated Vibes Moonwatervisions music project, built from the contest's agentify-website skill (https://github.com/cognizant-ai-labs/agentic-web) with its runtime copied unchanged into runtime/.

## Folder layout

index.html is the page and holds the assistant mount. site.js boots the runtime. site-actions.js registers six page actions (search_site_content, get_site_records, match_releases, show_release, set_atmosphere, fill_song_brief) over site-content.json, which is the only data file you edit. moonwater_visions.hocon is the source of the agent network and moonwater_visions.network.json is generated from it, as are agent-mcp.json, .well-known/ and bridge/, so never edit those by hand. agent-manifest.json names the network and its actions. runtime/ is the contest's browser runtime. tests/ holds the checks. _headers and vercel.json set the CORS headers other sites need.

## Before you deploy

The content in site-content.json and index.html was written from your own project notes, so read every line and correct anything wrong. Add the real Google Form link and your song links there, then change the grounding rules in moonwater_visions.hocon if you add more things the assistant can do. After any change to the hocon or the manifest, run the build again from this folder: node PATH_TO_REPO/skills/agentify-website/scripts/build_network.mjs moonwater_visions.hocon --manifest agent-manifest.json (add --check to verify without writing), where the repo is a clone of https://github.com/cognizant-ai-labs/agentic-web. Then run node --test "tests/*.test.mjs". Node 22 or newer is required.

## Try it locally

Run node PATH_TO_REPO/skills/agentify-website/scripts/serve_site.mjs . --port 8080 and open http://127.0.0.1:8080/. Open the AI model settings under the chat, choose Connect with OpenRouter or Connect with Otari, or paste your own key (use one with a low spending limit), and try the sample questions. Delete the saved setup and close the tab afterwards.

## Deploy (public HTTPS is required)

Create a GitHub repository with this folder at its root, then import it into Vercel as a static project with no build command, or drag the folder onto Netlify. vercel.json and _headers already send the CORS header on the public agent files and the sandbox worker policy. Open the live URL, confirm the chat loads and that https://YOUR-URL/agent-manifest.json opens, then check the live site with node PATH_TO_REPO/skills/agentify-website/scripts/check_partner.mjs https://YOUR-URL/moonwater_visions. The network URL is the folder holding agent-manifest.json followed by moonwater_visions. Optionally add a row for your site to docs/agentic_websites.md in the contest repo through a pull request so others can find it.

## Fonts

The grunge blues / metal type is self-hosted in fonts/ and wired up in fonts.css, so the site makes no external font requests. Rubik Dirt is the gritty display face for the main title, Oswald is the condensed poster face for section heads, buttons and labels, and Special Elite is the worn-typewriter face for body text and chat. All three are under the SIL Open Font License; the licence files sit in fonts/. To change a face, edit the three --mw-display, --mw-ui and --mw-body variables at the top of the rules in fonts.css.

## Judges' tour

The Judges' tour panel (tour.js and tour-steps.js, styled at the end of site.css) is a 60-second guided walk through the page that needs no API key and sends nothing. It highlights each part in turn, changes the scene mood once and runs one search; Start, Back, Next, Auto-play and Esc control it. Edit the steps in tour-steps.js, and tests/tour.test.mjs checks that every step points at a real part of the page. Because the new panel shifts the order of the page's cards, saved layouts from earlier versions are ignored once, so the page opens in its default arrangement.

## Layout

layout.js and layout.css make the page dockable, like a design app, and everything is saved per screen size (phone, tablet, desktop) in the visitor's own browser. Drag a panel by its grip (top right) to move it between the full-width row and the two columns, or focus the grip and use the arrow keys. Pull the bar between the columns to resize them, pull the bar under any panel to make it taller or shorter (double-click a bar to reset it), and use the arrow button to fold a panel. Every card also has a move handle (top left, shown on hover): drag it onto another card in the same group to swap places, or focus it and use the arrow keys. Cards, the chat and agents panes inside the assistant, and the hero banner have a corner grip (bottom right). Most cards can change width and height; release cards in Songs and Videos are deliberately full-width list rows, so their grip changes height only and their width always follows the resizable parent panel. The release list remains one song per row at every breakpoint. Double-click any grip or bar to reset it, or use the Reset layout button in the top bar to restore everything. When a panel or card is given a height, its contents use the available track instead of leaving blank space. Card grids distribute remaining panel height across their rows; card bodies, covers, screens, lists, chat panes and search results stretch with their parent. Nested containers are observed continuously, so changes to a panel, column, card or viewport propagate through the layout without a refresh. Typography remains at its normal size; only the layout and available component space change. A card's corner grip in a row sets the height of the whole row, and in a panel that has a height it resizes the panel. The top bar is compact (small buttons and links). Panels reflow their cards to their own width, the top bar wraps on small screens, and nothing runs off the screen from 360 px wide up.

## Extra panels

extras.js adds a keyless site search over site-content.json and an agent-endpoint checker; it only reads same-origin files.

## v30 — responsive release cards and Devpost workspace

- Release cards now use a constrained two-column layout internally, with a square vinyl-art window and a centered, proportional record. Narrow release panels collapse to one card per row before labels and artwork become cramped.
- Fixed-height release panels keep natural card heights and scroll rather than forcing every card into an undersized equal-height track.
- Historical note: this version previously included a local competition-draft panel; it was later removed from the product interface because external submission is not an app feature.

## v32 — stable resizing and Creative Sparkboard

- Release cards use a strict two-track grid with the vinyl artwork isolated and paint-contained; the spinning record is centered and clipped inside its own cover, while the title, description, tags and Watch action occupy an independent text column.
- Release rows retain natural content height when their parent panel is resized. Text does not get squeezed underneath artwork, and narrow panels preserve a readable text track.
- Column resizing is bounded to a safe 24–76% split, accounts for the divider width, and cleans up pointer-cancel events. Resized panels have usable minimum dimensions and a viewport-aware maximum height; their content scrolls instead of being clipped.
- The board stacks earlier on narrower viewports, and nested panels continue to use container queries so a manually narrowed panel reflows independently of the browser width.
- Added the Creative Sparkboard to the left column: a local creative-brief builder for songs, videos, covers and release campaigns, plus a persistent four-point release-readiness checklist. It does not send data to a service.
- Existing sections, themes, artwork, agent runtime, site data, and user-controlled layout persistence remain in place.


## v33 responsive layout update

- Release cards now use a responsive tile grid with isolated vinyl artwork and a dedicated text column, preventing records from covering song titles or descriptions.
- Panel and card sizing now has a consolidated responsive CSS stability layer with safer minimum widths, mobile stacking, and bounded panel scrolling.
- Added the Lyric & Signal Notebook to the left workspace. It supports quick creative prompts, local autosave, copy, and clear; notes stay in the current browser.
- Existing themes, animation, assistant/provider setup, agent actions, releases, formats, custom-song brief, and Creative Sparkboard are retained.
- Regression suite: `node --test tests/*.test.mjs` (19 tests passing).


## v34 — AI Release Director

- Added an AI Release Director that routes creative requests through the existing configured assistant, without introducing another provider key or API path.
- Includes storyboard, thumbnail, short-form video and release-campaign workflows.

## v35 — YouTube Audience Lab

- Removed the Devpost submission studio from the app interface. External competition submission remains a separate manual activity, not a product workflow.
- Replaced it with YouTube Audience Lab: title/thumbnail experiments, retention diagnosis, descriptions and chapters, Shorts opportunities, Community posts, and a two-week publishing plan.
- The new workbench reuses the existing connected assistant, saves its brief locally, and clearly states that it cannot see private YouTube Studio analytics unless the user supplies the relevant signals.
- Updated AI Release Director language to focus on artist statements and release storytelling rather than competition submissions.
- Regression suite: `node --test tests/*.test.mjs` (22 tests passing).


## v36 — YouTube Audience Lab analytics dashboard

- Expanded the existing bottom-right YouTube Audience Lab rather than adding a duplicate panel.
- Added a channel profile URL field, locally saved in the browser. It is a profile shortcut, not an OAuth account connection.
- Added a local YouTube Studio CSV importer for video-level reports. It recognises common columns including Video title, Views, Watch time (hours), Subscribers, Impressions, and Impressions click-through rate.
- Displays views, watch time, weighted impressions CTR, subscriber change and the five most-viewed videos. Imported report metrics are also included in the existing AI workbench prompt.
- CSV parsing happens in the browser. No report is uploaded to a third party; the latest report is saved locally in browser storage (up to 250 video rows).
- The static app does not claim to fetch private YouTube Studio analytics. A genuine live private-data connection would require a secure server-side Google OAuth flow and YouTube Analytics API integration; no unofficial proxy or exposed client secret was added.

## v43 — holiday snowfall

- snow.js adds a very light snowfall: one fixed canvas that never takes clicks, sits under the top bar, uses soft low-opacity flakes and adapts its colour to the theme.
- It follows the Motion switch, has its own Snow switch in the top bar (saved in the visitor's browser), stops for visitors who ask their device to reduce motion, and pauses in hidden tabs.
- Remove it entirely by deleting the snow.js script tag and the Snow button in index.html.

## v44 — clearer snowfall, Vibe matcher, guided walkthrough
- `snow.js`: one fixed full-window canvas, so snow falls over the whole page while you scroll. Three depths, brighter cores, so it no longer reads as background stars. Still off with Motion off, Snow off, or "reduce motion".
- `vibe.js` + new "Vibe matcher" panel (fills the bottom-right gap): pick a mood and/or how you will watch; the scene follows the mood, the matching release is suggested, and a brief can be started in that mood. Includes a Christmas countdown line. Pairings are two small tables at the top of `vibe.js`.
- `tour.js` / `tour-steps.js`: floating step cards with a progress bar, Back / Next / Skip, arrow keys and Esc. A "Take the tour" button in the top bar, and a one-time welcome prompt for first-time visitors (`mw-tour-seen` in localStorage). Steps now also cover the top-bar switches, themes and movable panels.
- `tests/vibe.test.mjs` added; cache version `?v=44`.

## v45 — fixes after the live check
- Snow: "reduce motion" no longer hides it (the rest of the site keeps animating, so the snow looked broken on those devices). It gets a calmer version instead: half as many flakes, half speed. `<html data-snow="running">` shows when it is drawing.
- Vibe matcher: the right column now stretches to the left one and the panel takes the spare height, so no blank space is left at the bottom right. Duplicate sentence in the match card removed. Cache version `?v=45`.

## v46 — sharper snow, Share-card studio, self-balancing columns
- `snow.js`: sharp, smaller flakes. Most are crisp dots; a few are tiny six-armed crystals that turn slowly. Sizes vary continuously (many small, few larger) and larger flakes fall a little faster. No blur.
- `cardstudio.js` + "Share-card studio" panel (bottom of the left column): a line, a release and a mood become a PNG card (4:5, 9:16 or 1:1) drawn in the browser, plus a caption copy and an "Ask AI for line ideas" button that reuses the connected assistant. Keyless.
- `layout.css`: both columns stretch to the taller one and the last panel of each (Share-card studio left, Vibe matcher right) takes the spare height, so a gap cannot open at the bottom of either column. Vibe matcher shows a default "start here" match instead of an empty box.
- `tests/cardstudio.test.mjs` added; cache version `?v=46`; walkthrough now has 13 steps.

## v49 final checks

A full browser dry run (62 checks across every panel, six screen widths, reduced motion and JavaScript off) and a mocked-model run of the assistant, including its mood, spotlight and song-brief actions, found no errors. v49 adds a meta description, share tags and theme colour to index.html, and a label on the notebook field. The contest's check_partner script reports the network can be called from other sites when served with the headers in vercel.json.

## v50 - Vibe matcher fills its space; runtime sync

- The Vibe matcher no longer leaves empty space. The result is now an accent-coloured match card (its colour comes from the release's own cover) plus "The whole set": all five releases as tiles that say which mood or viewing shape brings each one up. Click a tile to select it, or use Surprise me. The current match is lit. The shelf takes all spare column height, so no gap opens at any panel height.
- New button on the match card: Make a share card. It sends the matched release and mood into the Share-card studio and scrolls there.
- Tile labels are built from the MOODS and WAYS tables in vibe.js and from site-content.json (function tagsFor), and colours are read from the cover art, so editing a pairing or a release updates the shelf with no other change.
- The Judges' tour step "Find a song by mood" now clicks the Vibe matcher itself (act: { vibe: "gold" }), so the tour shows the new panel reacting. tour.js supports a third safe action, vibe, and tests/tour.test.mjs allows it.
- runtime/ re-synced to upstream agentify-website at commit 295c757 (16 Dec 2026). Nothing in runtime/ was edited locally. To go back to the v49 runtime, restore runtime/ from the v49 zip.
- Tests: two new checks in tests/vibe.test.mjs (shelf labels; every release is reachable and is in the share-card studio). 38 pass.
- Changed files: vibe.js, site.css, layout.css, tour.js, tour-steps.js, tests/vibe.test.mjs, tests/tour.test.mjs, README.md, and in runtime/: README.md, engine.js, llm.js, mcp.js, remote.js, runner.js.

## v52 - final end-to-end pass
A browser smoke test of every panel (desktop, tablet and phone widths, all four themes, a mocked-model run of all six assistant actions, the 25 Vibe matcher combinations, drag/fold/reset layout, tour, CSV import, PNG downloads) found and fixed four things:
- Vibe matcher: the Share-card studio now follows every match and tile click (release and mood), not just the "Make a share card" button.
- Assistant `set_atmosphere` action: the Share-card studio mood now follows it too.
- The selected theme pill kept dark text on hover in the Light theme; it now stays white. Cache version `?v=47` on `layout.css`.
- `site-content.json`: the assistant's search snapshot had only 5 pages and missed the newer panels (Vibe matcher, Share-card studio, formats/karaoke, sparkboard, notebook, AI Director, YouTube Audience Lab, assistant, search, agent files). Each now has a page, in the site's own wording, so the assistant can answer about them. `fetchedAt` is 2026-12-17.

## NVIDIA NIM connector

Settings, then **Connect NVIDIA NIM**, paste an `nvapi-` key, **Save and start**. NVIDIA sends no CORS headers, so calls go through `api/nvidia.mjs` (a Vercel function); the key is forwarded and not stored or logged. Default model: `nvidia/nemotron-3.5-lightning-30b-a3b`. The relay needs Vercel (or `vercel dev`); a plain static host cannot run it.


## v54
Fixes the assistant panel growing without limit when the Developer view is open: the agents pane (graph and execution log) now keeps the chat's height and scrolls inside (layout.css, cache version 48).
