# Changelog

Versions follow [Semantic Versioning](https://semver.org/): MAJOR.MINOR.PATCH.
- PATCH: fixes that don't change how things work (e.g. 1.0.1)
- MINOR: new compatible features (e.g. 1.1.0)
- MAJOR: changes that break tracks or saved data (e.g. 2.0.0)

## [2.18.0] - 2026-12-08

Ideas taken from Tamiya's Japan Cup Junior track:
- **Supports are a choice**: a raised track asks once whether to print the supports. With «No, I use blocks» nothing is
  printed and Parts lists the heights to cut (wooden blocks or anything else); the 3D view shows blocks.
- **Ramps shaped like Tamiya's slope** (540 mm for 118.5 mm, 15° at the steepest, per Mini4Science's mapping): the
  slope builds up at the bottom, stays even, and eases off more gently at the top. Made-to-measure ramps keep a mean
  of 22% at most (= 15° at the steepest), bridges get longer ramps (up to 540 mm) instead of 25% ones.
- **Ramps stand by themselves**: printed ramps have closed sides down to the table plus the ribs, like Tamiya's slope,
  so the joints at their ends need no support.
- **Banked curve with approaches**, as Tamiya's Bank-Approach 20: a 200 mm approach before and after twists the
  floor up to 20°, so the curve is banked all through. Picking a banked curve adds both; tracks that have none get a
  one-click «Add the approaches» in Summary. The Workshop makes the approach pair (entry + mirrored exit).

## [2.17.0] - 2026-12-01

Measured from the designers' files:
- **Hill** (Jangyy, hump v2): a 200 mm ramp rising 50 mm; two of them make the hill, now 400 mm (was a 600 mm guess).
- **Wall** (Jangyy, wall v5): 231 mm piece curving up to 85 mm + 146 mm landing from 29 mm = 377 mm (was 400).
- **Jump** (Jangyy, jump v2): the floor climbs to 45 mm in 175 mm, then a 26 mm lip; the 3D view follows it.
- **New: rucdoc 2 Lane Modular Ramp Set**: the double-deck ramp (entry 112 + 250 + 250 + 250 + 150 on 4 supports,
  up to 197 mm in 1130 mm) and its 250 and 150 mm straights are in the catalogue.
- Models: rucdoc's single-lane straights pack (50–250 mm) listed.
- Not added: the PROMAX parts (another track system: 127–208 mm wide, 56.5 mm walls) and two solid blocks 114 mm
  wide that are not track pieces.

## [2.16.0] - 2026-12-01

- **3 tracks with the pieces you have**: new button in Inventory; it generates 3 different closed tracks using only
  the pieces in stock and opens them in Ideas.
- Random tracks from stock: options the stock can't give (e.g. jumps without jump pieces) are skipped and named in a
  note, instead of giving no track at all.

## [2.15.1] - 2026-12-01

- Catalogue: the tables fit the side panel (no columns cut off); the 45° curve is no longer marked "to check".
- After an update, new pieces (like the 22.5° v1.2 curve) appear in their place in Catalogue and Inventory instead of
  at the bottom; your own pieces stay last.
- The base kit counts the curves you use: 16 × 22.5° (v1.2) or 8 × 45° (v1.0); «+ 1 full base kit» follows it.
- English names for the banked curves, wave and slope.

## [2.15.0] - 2026-12-01

- **Lane change measured from Pat's v1.2 kit**: 830 mm = ramp 240 + crossover 350 + ramp 240. The lanes swap in the
  middle 350 mm (lateral 117.5 mm); the upper lane climbs to 55 mm on a ~22% ramp and reaches 73 mm mid-crossover.
  2D and 3D now draw it that way; it is no longer marked as an estimate.
- **Hours and grams from Pat's print profiles** for every kit piece (straights, 22.5° and 45° curves, ramps A/B,
  lane change A/B and top A/B). Parts shows the total filament (kg) next to the hours. Saved data is updated.

## [2.14.0] - 2026-12-01

- **v1.0 45° curve measured from Pat's STL**: centre-line radius **198 mm** (it was a 480 mm estimate). The kit oval
  with 45° curves is now 63 cm wide, as printed; the spiral and the banked curve for 45° curves follow. Existing
  tracks with 45° curves are recalculated. Print time of the 45° curve fixed (3.5 h each).
- Drawings with a crossing: if the smallest faithful size leaves no room for ramps of 25% at most, the drawing is
  tried a little bigger.
- Re-closing after an edit: if a bridge ramp was removed the bridge ramps are flattened, the track closed and the
  bridge rebuilt; a bigger straights-only fix is used when following the drawing doesn't work; after a bridge moves
  the start, the drawing starts there too (re-closing along it works again). Fixed a crash re-closing after an insert.

## [2.13.0] - 2026-11-30

- **Pat's v1.2 curves**: the 22.5° curve at Tamiya size (centre-line radius 486 mm, 237.5 mm wide, measured from the
  STL) is now the planner's curve for new tracks: the kit oval has 16 of them. Catalogue → *Curves to use* switches
  between v1.2 22.5° and v1.0 45°; generators, drawings and images build with the chosen one. Existing tracks made
  with 45° curves keep them.
- Banked curve for the v1.2 curves (R486): Swap turns 4 × 22.5° into one banked 90° and back; the bar shows the bank
  that matches the chosen curves.

## [2.12.0] - 2026-11-30

Checked against MakerWorld (November 2026).

- Models: added rucdoc's original *2 lane 45 degree turn* (compatible), sako83's *20º bank approach* (a brake-tuning
  jig: shown as a reference, it doesn't attach to the track) and Agreed's *Modular and Expandable Track* (a system of
  its own, no stated compatibility with the kit: reference only). Models that don't attach are marked as such.
- Base kit: notes Pat's v1.2 update (22.5° curves at Tamiya size, 16 per oval) and that flyover ramp A and the lane
  change top are printed with slicer supports; the parts list and the print sheet flag those parts.
- Banked curve: 20° by default (the Tamiya Japan Cup bank), outer edge up to about 87 mm.

## [2.11.1] - 2026-11-30

- Banked curve: the 3D view now shows the floor tilted towards the outside (it looked flat) and the outer skirt.
- Banked curve: it is printed in 4 parts of 22.5° joined with clips; the plan shows where it splits, the clips are
  counted, the parts list says "set of 4 parts" and the selected piece explains how it is printed.

## [2.11.0] - 2026-11-30

Ideas from the Pimentoso track editor.

- **Share link**: the track (pieces, drawing, made-to-measure pieces, colours) packed in the address, compressed, no
  server. Opening it loads the track and keeps the one that was open in My tracks.
- **Print sheet**: A4 page with the plan to scale (50 cm grid, 1 m bar, numbered pieces), status, lap, footprint,
  supports and bridges, building order, parts list (needed / in stock / to print) and parts by colour. Printed from
  the app or downloaded as HTML.
- **Colours**: filament colour per piece (this piece, all the same kind, whole track; add any colour). Shown in plan
  and 3D, kept when the planner rebuilds pieces, parts list split by colour, saved and shared with the track.
- **My tracks**: preview, lap length and footprint for each track; sort by date, name, length or pieces.
- **Banked curve** (Workshop): floor tilting to the outside, 0 at the ends to the chosen angle in the middle, ribs and
  skirt underneath, split to fit the bed. Swap turns two 45° curves into one banked 90° and back.
- Fix: *Copy SVG* no longer includes the background grid pattern.

## [2.10.0] - 2026-11-18

- **My tracks**: 💾 Save in the toolbar (or *Tracks → Save to My tracks*) keeps named tracks in a list, with their
  drawing and made-to-measure pieces; each can be loaded, downloaded as JSON or deleted (second tap confirms).
  Saving again with the same name updates it.
- **Download JSON** saves the track as a file; **Open JSON file** loads it back (also old full exports).

## [2.9.0] - 2026-11-18

- Images from track editors where plain pieces are drawn only as lane lines on white (Tamiya-style layouts) are now
  traced: the space between lines spaced like lanes is filled, tracks side by side are kept apart, pin-holes inside
  a piece are ignored, and at a crossing the trace goes straight on (it looks a few pixels ahead along each branch).
- Bridges: ramps can use the straights on both sides of the lap start, are made up to ~45 cm long to stay under 25%,
  and ramps steeper than 25% are only a last resort. If the start moves, the drawing / picture underneath follows.
- New pieces: **Wave** (chicane, made in the Workshop, also offered by Swap for straights) and **Slope 225 × 45**
  (rucdoc's 2-lane ramp on MakerWorld).

## [2.8.2] - 2026-11-16

- Bridges: a support never stands on the track that passes underneath. Supports that would fall on it are moved along
  the raised track to the nearest free spot (or left out where the pieces span the lower track); the bridge check says
  so. Count, 3D view and support STLs all use the same placement.

## [2.8.1] - 2026-11-16

- 3D view: supports under raised sections are drawn like the printed ones (base and top plate across the track, three
  posts) instead of a thin dark slab that looked like a stub hanging from the track.

## [2.8.0] - 2026-11-16

**Change pieces without redrawing: edits close the track again by themselves.**

- When an edit opens a closed track (inserting a lane change, swapping, deleting or flipping a piece) the planner closes
  it again keeping the shape: first with straights only, otherwise by rebuilding it along the drawing (or the current
  shape) with the special pieces kept where they were; bridges are rebuilt. One Undo goes back to before the edit.
  Option in *Ideas* (on by default).
- **🔁 Close** button in the toolbar, lit when the track is open.
- Bridge ramps can be swapped: gentler (1.5× longer), shorter, or stock rainbow ramps.
- A lane change near the end of the lap no longer blocks the rebuild.

## [2.7.0] - 2026-11-10

**Drawings: the fewest pieces that still look like your drawing.**

- The scale of a drawing (by hand, or a line drawing in a picture) is no longer taken from its tightest bend, which made
  small wobbles blow the track up to hundreds of pieces. The planner now tries the drawing at increasing sizes, from a
  kit-oval-sized track upwards, and keeps the **first size that is faithful**: closed, within 3% of the drawing (relative
  to its size) and with the same crossings. It then refines between that size and the previous one.
  Drawings made too big are shrunk too. Tests: figure-eight 54 → 27 pieces, blob 34 → 17, 12 m oval → 18 pieces.
- When no size is faithful (bends or details too small for the kit pieces) it picks the best balance between few pieces
  and closeness, and says so.
- A fit that can't follow the drawing is stopped instead of adding pieces up to 400.

## [2.6.1] - 2026-11-10

- Made-to-measure pieces longer than the printer bed (set in the Workshop, 256×256 by default) are counted in *Parts*
  as the number of prints they need (e.g. a 415 mm ramp = 2 parts of ~208 mm, each with its tabs), and the bridge
  report says so.

## [2.6.0] - 2026-11-10

**Bridges where the track crosses itself.**

- If a drawn or imported layout runs over itself, the planner now **builds the bridge**: one pass is lifted over the
  other, the straights just before and after the crossing become a made-to-measure ramp up and ramp down (★) of the
  same length, so the track stays closed, and the supports underneath are counted.
  It picks the pass with the gentlest ramps and the shortest raised section, and avoids lifting the lane change.
- Then it **checks** and tells you: clearance under the bridge, ramp slope, track still closed.
- **🌉 Build bridges** in *Summary* for any crossing at the same level (also on tracks built by hand);
  option *Where the layout crosses itself build a bridge* in *Ideas* (on by default).
- The plan draws raised pieces over the ones below them.

## [2.5.0] - 2026-11-10

**Pictures of layouts from track editors.**

- New image tracer: it finds the whole track band even when it is light grey on a light background, with a grid,
  coloured sections and text around it (e.g. exports from online Mini4WD track editors), and follows its centre line
  as one loop, straight on through crossings and bridges.
- **Automatic scale**: the planner measures the track width in the picture and counts the lanes (2, or 3 like the
  Tamiya Japan Cup Jr. circuit, 115 mm lanes): a 3-lane layout is rebuilt at its real size as a 2-lane track.
  The lanes and a manual width can still be set in *Ideas*.
- **Drawings get a scale too**: if the bends of a hand drawing (or of a line drawing in a picture) are tighter than
  the kit curves (radius 48 cm), the drawing is enlarged as needed; a few nearby scales are tried and the one that
  follows the drawing best wins. The drawing under the track is scaled the same way, so they line up.
  Option *Fit the drawing's scale to the kit curves* in *Ideas* (on by default).
- Crossings are reported: where the layout runs over itself it needs a bridge (ramps and supports).
- The rebuild never starts on a crossing and refuses closings that stray far from the picture.
- Pictures are processed at up to 900 px (was 500) for more detail.

## [2.4.0] - 2026-11-10

**Re-close the track following its shape.**

- New **🔁 Close it following the drawing / keeping the shape** in *Summary* whenever the track is open or offset:
  the whole track is rebuilt along the original drawing (or along its current shape if it wasn't drawn), with kit pieces,
  and closed exactly. The **special pieces you added** — lane change, jumps, saddles, hills, walls, ramps, spirals —
  are kept, in the same order and roughly at the same point of the lap.
  It fixes cases the local suggestions can't, e.g. a lane change inserted by hand in a drawn track.
- **Swap piece** uses it on its own when moving straights is not enough to close the track again.
- The drawing is now saved with the track (it survives a reload, Undo restores it); loading a ready-made track,
  a generated layout or **🗑 Clear** removes it.

## [2.3.1] - 2026-11-09

- New **🗑 Clear** button in the toolbar: removes the whole track (the starting kit oval too), the drawing and the imported
  picture in one tap; **↶ Undo** brings everything back.
- While drawing, the track already in the plan is shown faded, so the new line stays visible.

## [2.3.0] - 2026-11-09

**Swap a piece and the track closes again by itself.**

- Select a piece in the plan and press **⇆ Swap piece** (or look at the top of *Summary*):
  - a straight becomes a jump, a saddle, a hill, a wall, the lane change or another straight;
  - a curve becomes a **raised curve**: the planner puts the rainbow ramps before and after the whole turn
    (and can bring it back to the ground).
- If the new piece has a different length, the planner **closes the track again** by adding or removing straights
  along one or two directions, never touching the piece you chose. It prefers removing pieces on the same side
  (same footprint); the other solutions stay one tap away ("Alternatively: added …").
  When kit straights can't make the exact length, it uses one made-to-measure piece (★) from the Workshop.

## [2.2.1] - 2026-11-09

- Web version: the GitHub Pages workflow now builds and deploys in two separate jobs, as GitHub recommends
  (the single job kept failing with "No artifacts named github-pages").

## [2.2.0] - 2026-11-09

**Draw a track or start from a picture, and close every loop exactly.**

- **Draw** (✏️ in the toolbar or in *Ideas*): draw the lap in the plan with the mouse or a finger, at real scale.
  The planner rebuilds it with kit pieces, puts the lane change on a straight stretch and closes the loop.
- **Image** (🖼): upload a drawing or a plan of a layout. The planner finds the track in the picture, scales it to the
  real width you enter and rebuilds it the same way; the picture stays under the plan as a guide.
- **Closing suggestions** in *Summary*: the planner now checks position, heading **and height**, and proposes ready-to-apply fixes:
  swapping, inserting or removing one piece anywhere (e.g. "Piece 2: 215 → 200", "Insert Ramp ↓ after piece 9"),
  completing the loop from the end, or a made-to-measure piece (★) from the Workshop when kit pieces can't do it.
- A track that closes only within the clip tolerance is now shown as **"Closed, but offset"**, with the offset
  sideways, lengthwise and in degrees, instead of plain "Closed".
- **Parts**: every piece to print has a **MakerWorld** link and a **Make STL** button that opens it in the Workshop;
  new **STL ZIP of the missing ones** with only the pieces you don't have in stock.
- New geometry module `app/trace.js` (solver, sketch fitting, image tracing) with its own tests.

## [2.1.1] - 2026-11-04

- New project page at lab.cobelli.uk/Mini4WD-Track-Manager/ (English, with Italian at /it/), in the same style as the
  other lab.cobelli.uk projects: what it does, screenshots, how to start, Ko-fi and links to GitHub.
- The web app moves to lab.cobelli.uk/Mini4WD-Track-Manager/app/.

## [2.1.0] - 2026-11-03

**English and Italian.**

- The app starts in English. The **IT / EN** button at the top right switches to Italian and remembers the choice.
  Every text is translated: panes, messages, generated layouts, Workshop, file names and the README inside the track ZIP.
- The 3D engine labels pieces in the current language (e.g. `straight 200mm` / `rettilineo 200mm`).
- README in English, with an Italian copy (`README.it.md`) and screenshots in both languages. Changelog and code comments in English.
- ☕ Ko-fi link in the app and in the README, and a Sponsor button on GitHub (`.github/FUNDING.yml`).
- GitHub Actions updated to the Node 24 versions (no more "Node.js 20 is deprecated" warning).
- Phones: the page no longer comes out wider than the screen (the layout column now shrinks to the screen width).
- New tests for the language switch.

## [2.0.2] - 2026-11-03

- The web version on GitHub Pages is published on every change to `main` (separate workflow),
  not only together with a release: fixes the 404 at lab.cobelli.uk/Mini4WD-Track-Manager/.

## [2.0.1] - 2026-11-03

- Workshop in the claude.ai preview: downloads go through Claude's save feature
  (STL and OBJ delivered inside a zip, the format accepted there). Web and desktop app unchanged.

## [2.0.0] - 2026-11-03

**Workshop: a 3D engine to make printable track pieces.**

- New **Workshop** tab: builds pieces as STL and OBJ, with a 3D preview. Elements: straight, curve (angle and radius),
  ramp, hill, jump, saddle, washboard, support for raised sections.
- Profile measured on the set's 200 mm straight (115 mm lanes, 2.5 mm walls and floor, 50 mm walls, fillets,
  slots, Tamiya connector tabs): the generated piece matches the original. The profile can be changed.
- Selectable printer bed: pieces that are too big are rotated or split into equal parts with their own tabs.
- Pieces you make can be added to the planner's bar; ZIP with every piece of the track, the supports and a README.
- Planner track width updated to the real sizes (238 mm, lanes 59 mm from the centre).
- Project open to contributions: CONTRIBUTING.md, templates for bugs, ideas and new pieces, pull request template.
- Automated tests (3D engine and app) on every pull request and before every release.

## [1.0.5] - 2026-11-03

- The project becomes open source under the MIT licence (`LICENSE` file, `package.json`, README).

## [1.0.4] - 2026-11-03

- macOS: the app is ad-hoc signed after merging Intel + Apple Silicon, so Apple-silicon Macs no longer reject it as "damaged".
- Web version published to GitHub Pages on every release (lab.cobelli.uk/Mini4WD-Track-Manager/), with real icons for Dock and Home screen.
- README: first-launch instructions for Mac.

## [1.0.3] - 2026-11-02

- Inventory: the table with + and − always keeps its full height; the history no longer shrinks it.
- History in a fixed 5-row box that scrolls inside, with the number of changes.
- The same bug (blocks shrinking) is fixed in every tab of the pane.

## [1.0.2] - 2026-11-02

- Inventory: pressing + or − no longer scrolls the page up because of the history.
- Repeated clicks on the same piece within 2 minutes become a single history row (e.g. "+5 Curve 45°").
- Compact history: last 8 rows, with "Show all".
- Switching tab starts from the top; staying on the same tab keeps the position.

## [1.0.1] - 2026-11-02

- README with a project description, explanation of the inventory, layout generators and extra elements.
- Screenshots of every section in `docs/screenshots/`.

## [1.0.0] - 2026-11-02

First version published as a release, with desktop apps.

- Desktop apps for macOS (universal Intel/Apple Silicon .dmg) and Windows (installer and portable), working offline too.
- Single HTML file with embedded icons, to upload to a static site.
- Version number shown next to the title.

Features already in the earlier test versions:
- 2D plan editor with the pieces of the MINI4WD 2 LANE DIY TRACK set (MakerWorld 542904), closing check, lane lengths, footprint.
- 3D view with walls, raised lane change and supports.
- Extra elements from MakerWorld: jump, saddle, hill, rainbow ramp, spiral, wall, modular 240 straight.
- Parts list with print hours and clips.
- Inventory with a history of changes.
- Ideas: sorted alternatives for the available space and a random generator (lane change, jump, jump track, speed, technical, raised, spiral, compact).
