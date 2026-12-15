# Moonwatervisions: Open Agentic Web Challenge entry

This is a static open agentic website for the Open Agentic Web Challenge on Devpost (https://cognizant-agenticweb.devpost.com/), deadline 11 January 2027 at 16:00 UTC. Rules: https://cognizant-agenticweb.devpost.com/rules. Submit from the Devpost project page after you join: https://devpost.com/submit-to/32026-open-agentic-web-challenge/manage/submissions. It is a read-only assistant for the Liberated Vibes Moonwatervisions music project, built from the contest's agentify-website skill (https://github.com/cognizant-ai-labs/agentic-web) with its runtime copied unchanged into runtime/.

## Folder layout

index.html is the page and holds the assistant mount. site.js boots the runtime. site-actions.js registers the two read actions search_site_content and get_site_records over site-content.json, which is the only data file you edit. moonwater_visions.hocon is the source of the agent network and moonwater_visions.network.json is generated from it, as are agent-mcp.json, .well-known/ and bridge/, so never edit those by hand. agent-manifest.json names the network and its actions. runtime/ is the contest's browser runtime. tests/ holds the checks. _headers and vercel.json set the CORS headers other sites need.

## Before you deploy

The content in site-content.json and index.html was written from your own project notes, so read every line and correct anything wrong. Add the real Google Form link and your song links there, then change the grounding rules in moonwater_visions.hocon if you add more things the assistant can do. After any change to the hocon or the manifest, run the build again from this folder: node PATH_TO_REPO/skills/agentify-website/scripts/build_network.mjs moonwater_visions.hocon --manifest agent-manifest.json (add --check to verify without writing), where the repo is a clone of https://github.com/cognizant-ai-labs/agentic-web. Then run node --test "tests/*.test.mjs". Node 22 or newer is required.

## Try it locally

Run node PATH_TO_REPO/skills/agentify-website/scripts/serve_site.mjs . --port 8080 and open http://127.0.0.1:8080/. Open the AI model settings under the chat, choose Connect with OpenRouter or Connect with Otari, or paste your own key (use one with a low spending limit), and try the sample questions. Delete the saved setup and close the tab afterwards.

## Deploy (public HTTPS is required)

Create a GitHub repository with this folder at its root, then import it into Vercel as a static project with no build command, or drag the folder onto Netlify. vercel.json and _headers already send the CORS header on the public agent files and the sandbox worker policy. Open the live URL, confirm the chat loads and that https://YOUR-URL/agent-manifest.json opens, then check the live site with node PATH_TO_REPO/skills/agentify-website/scripts/check_partner.mjs https://YOUR-URL/moonwater_visions. The network URL is the folder holding agent-manifest.json followed by moonwater_visions. Optionally add a row for your site to docs/agentic_websites.md in the contest repo through a pull request so others can find it.

## Fonts

The grunge blues / metal type is self-hosted in fonts/ and wired up in fonts.css, so the site makes no external font requests. Rubik Dirt is the gritty display face for the main title, Oswald is the condensed poster face for section heads, buttons and labels, and Special Elite is the worn-typewriter face for body text and chat. All three are under the SIL Open Font License; the licence files sit in fonts/. To change a face, edit the three --mw-display, --mw-ui and --mw-body variables at the top of the rules in fonts.css.

## Layout

layout.js and layout.css make the page dockable, like a design app, and everything is saved per screen size (phone, tablet, desktop) in the visitor's own browser. Drag a panel by its grip (top right) to move it between the full-width row and the two columns, or focus the grip and use the arrow keys. Pull the bar between the columns to resize them, pull the bar under any panel to make it taller or shorter (double-click a bar to reset it), and use the arrow button to fold a panel. Every card also has a move handle (top left, shown on hover): drag it onto another card in the same group to swap places, or focus it and use the arrow keys. Cards, the chat and agents panes inside the assistant, and the hero banner have a corner grip (bottom right). Most cards can change width and height; release cards in Songs and Videos are deliberately full-width list rows, so their grip changes height only and their width always follows the resizable parent panel. The release list remains one song per row at every breakpoint. Double-click any grip or bar to reset it, or use the Reset layout button in the top bar to restore everything. When a panel or card is given a height, its contents use the available track instead of leaving blank space. Card grids distribute remaining panel height across their rows; card bodies, covers, screens, lists, chat panes and search results stretch with their parent. Nested containers are observed continuously, so changes to a panel, column, card or viewport propagate through the layout without a refresh. Typography remains at its normal size; only the layout and available component space change. A card's corner grip in a row sets the height of the whole row, and in a panel that has a height it resizes the panel. The top bar is compact (small buttons and links). Panels reflow their cards to their own width, the top bar wraps on small screens, and nothing runs off the screen from 360 px wide up.

## Extra panels

extras.js adds a keyless site search over site-content.json and an agent-endpoint checker; it only reads same-origin files.

## Roadmap to submit

First join the hackathon on Devpost and read the rules page. Second, correct the content and deploy the site over HTTPS. Third, run the build check, the tests and check_partner against the live URL. Fourth, record a video under two minutes that shows the site running in a browser with you speaking over it (not an AI voice), upload it publicly to YouTube, and avoid copyrighted music. Fifth, take screenshots. Sixth, fill the Devpost form with the live site URL, a text description, the YouTube link and the screenshots, and submit well before 11 January 2027 at 16:00 UTC. If you used Mozilla Otari, also give your Otari account email and a sentence on one problem you hit. The judges score technical implementation, design, potential impact and quality of the idea, so the stretch goals are to let the assistant call another agentic website and to share a read through bridge/bridge-actions.js.

## v30 — responsive release cards and Devpost workspace

- Release cards now use a constrained two-column layout internally, with a square vinyl-art window and a centered, proportional record. Narrow release panels collapse to one card per row before labels and artwork become cramped.
- Fixed-height release panels keep natural card heights and scroll rather than forcing every card into an undersized equal-height track.
- Added the Devpost Submission Studio: editable project story fields, a six-item evidence checklist, local browser persistence, and a copyable Markdown draft. It prepares submission material but does not submit to Devpost or claim contest eligibility.
- Responsive CSS and submission-studio structure are covered by the expanded layout tests.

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
- Existing themes, animation, assistant/provider setup, agent actions, releases, formats, custom-song brief, Creative Sparkboard, and competition workspace are retained.
- Regression suite: `node --test tests/*.test.mjs` (19 tests passing).
