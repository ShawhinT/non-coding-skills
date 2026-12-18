# Parking map

One-page "Getting there" PDF: `parking-instructions.pdf` in the event's Drive folder. Linked in the KBYG email, embedded as an image in the 1-hour-out Luma blast, and the last page of the DoSS. The process is in the Claude SMB Workshop (Pre-event) SOP; this file is the how.

Never hand-draw the map. It is a real OpenStreetMap base, washed out, with graphics overlaid. That's what makes it look simple and still accurate.

## Locate the site

- Google Maps (built-in browser is fine, no sign-in needed) for the pin and lat/lon, then satellite view to see the lot, driveways and which face of the building has the door.
- Shaw knows the venue: ask for entrances/lot if the satellite view leaves it ambiguous, rather than guessing.

## Base map

- Tiles at z19 from `https://tile.openstreetmap.org/{z}/{x}/{y}.png` (curl with a UA, no email in it). Esri satellite at `server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}` for placement only; both share the same pixel grid.
- Stitch ~8×8 tiles around the site, crop to ~1080×640 so the main roads and the lot both show.
- Wash out: `ImageEnhance.Color(0.55)`, then blend 25% toward #faf9f5.
- Overpass and Nominatim are flaky from the sandbox; the tile servers work. Read road and building positions off the stitched tiles instead.

## Overlay (SVG over the base image)

- Main roads as dark bands (#5b6068) on top of the OSM roads: name label (bold, ~18px), lane dashes, white traffic-direction arrows on divided roads. Clear the dashes behind labels.
- Parking area: teal fill ~22% opacity, teal outline.
- Building: dashed outline + white pill label.
- Front door: teal star. Lot entrances: teal triangles pointing into the lot.
- Numbered teal pills: `1 →` at each entrance, `2 Park`, `3 Front door (<floor>)`.
- Compass top-right.
- Size everything for print: labels and pills ~25% larger than feels necessary on screen.

## Page

- Eyebrow `CLAUDE SMB WORKSHOP · <DAY>, <DATE>`, title "Getting there", subline `<Venue> · <address>`.
- Directly under the map: `Map data © OpenStreetMap contributors`, then the legend: Parking / Front door / Lot entrance.
- Three step cards, one short sentence each: where to turn in, where to park (free?), which door + floor.
- Footer: `Hosted by AI Builder Academy · aibuilder.academy`.
- Examples: Plano and Dallas parking maps (in their event folders).
