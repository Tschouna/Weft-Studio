# Changelog

## 3.0.0

A new look, quicker ways round the app, and share codes.

- **A calmer, cleaner look.** The 2.0 layout is redrawn on one typeface (Instrument Sans, with figures that line up), one accent colour and quieter controls, with the same care in light and dark. The badges, step numbers and capital labels are gone; the dock under the piece is icons with a name on each. The drag points are a small white dot in a ring, and the pattern swatches in the studio and in Panels are drawn the same way, lit from the top left, with openwork showing a darker ground behind. The Collection, the Print guide and Panels use the same parts.
- **Search everything (Ctrl+K).** One search box reaches every object, pattern, silhouette, Collection piece, saved and recent design, starting panel, panel pattern, step and action. Open it with Ctrl+K or the search button in the top bar. Things that do not apply say why, for example Wicker on a planter.
- **Shortcut list (?).** Press ? to see every key that does something. The number keys 1 to 5 go to the steps of the studio or of Panels, F frames the piece, and Ctrl+Y redoes. In the browser, Ctrl+S, E, D, M and O and Ctrl+Shift+S do what they do in the desktop app. Ctrl+Z now also works while a slider has focus.
- **Back where you left off.** The design that was open, its step, and whether the studio or Panels was in front come back the next time you start. If a start does not finish, Weft starts fresh and keeps the design under Recently opened.
- **Collection search and Recently opened.** The Collection has a search box (press / to jump to it) and a Recently opened row with the designs you had open, as you left them.
- **Slider resets.** Once you move a slider, a reset button shows beside it; it, or a double-click on the slider's name, puts the value back where the design started.
- **Saving updates the same design.** Saving again updates the entry in My designs instead of adding a new one. **Duplicate as a variant** keeps this version and carries on with a numbered copy. My designs keeps 40 designs, with smaller pictures. Saving a panel under the same name updates it too.
- **Undo for deletes.** Removing a saved design or a saved panel offers Undo. So does a build that fails, and New design is one step to undo.
- **Drop or paste to open.** Drop a .weft file anywhere on the window, or paste a design code, to open it. Open a design file now works in the browser too.
- **Share codes.** Export → Share → **Get a share code** gives a short code like 7K3M-9Q2X for the design or panel on screen, and copies it. To open one, paste it anywhere in the app or into the search (Ctrl+K), type it into the design code box in Export, or click a weft://open link. Anyone with the code can open the design, so share only what you are happy to give away; a code cannot be changed or taken back. A panel's own picture or elevation model is not in its code: whoever opens it adds their own under Pattern. Nothing else leaves your computer: designs are still made on your device.
- **Messages you can read.** The messages at the bottom of the window stay up longer when there is more to read, at least 10 seconds when they offer Undo, and for as long as the pointer is over them.
- **Safer opening.** A design made with a newer version of Weft Studio (with a pattern this one does not have) is refused with a message saying to update, instead of stopping the app; such designs stay in My designs, out of sight, until you update.
- **Clearer keyboard focus.** Switches and colour swatches show a clear outline when you move to them with the keyboard.
- **Quicker.** The first design shows as a quick draft while the full build runs, and Panels loads the first time you open it rather than at start-up. Sliders stay smooth while you drag: a new build no longer sets up the graphics again, and the old piece is cleared only once the new one is drawn. When nothing moves, the views stop drawing altogether, instead of 60 frames a second, and they rest while the window is hidden. Pattern swatches are drawn as they come into sight.
- **Desktop app:**
  - The window opens where and how big you left it (if that screen is still there).
  - Only one copy runs: opening a .weft file or a weft:// link while Weft is open brings it to the open window.
  - File → **Open Recent** lists the design files you opened lately.
  - The title says **Edited** when the design has changes you have not saved to a design file, and closing the window or restarting for an update asks whether to save it first. If you do not, your changes still stay in Weft Studio for next time.
  - Updates download quietly in the background. Once one is in, Weft says so and offers **Restart to update**; otherwise it installs when you close the app.
  - weft://open links open a share code straight in the app.
  - Open in Slicer only ever sends a .3mf file.
  - **Search Everything** is in the View menu on Ctrl+K, and **Keyboard Shortcuts** in Help. **Size reference** moves to **Ctrl+Shift+R**.

## 2.13.0

- **Huge pieces, for a whole wall.** Panels → Shape → Size → **Huge piece** lets a panel run to 8 m either way, so a 6 × 2.5 m wall piece is one design. Sizes go in metres, with quick picks from 2 × 1.2 m to 8 × 3 m (and 2.5 × 6 m standing up).
  - It slices into as many tiles as it takes (a 6 × 2.5 m piece is about 290 tiles on a 256 mm bed); rows are lettered on past Z (AA, AB…).
  - Every tile hangs on its own screws and butts up to its neighbours, so the wall goes up a row at a time from the bottom. Switching Huge on sets the mounting to hanging slots and the joint to none; the print check says so if you change them back, and the notes explain how to mark out and hang the wall.
  - The preview is coarser than on a small panel, so it stays quick to turn and edit; the print files have the full detail.
  - Export downloads it in parts of a few whole rows each (one button per part, ticked once saved). Each part is a complete kit for its tiles, with the maps, parts list and notes for the whole wall; the loose parts come with part 1.
  - The print check counts the kilos and spools of filament and the weight on every square metre of wall.
- Every panel download is now packed as it is made, so a big kit no longer needs twice its size in memory.

## 2.12.0

- **Moss trays: clean walls.** The beds' walls were drawn as the surface dropping from one grid point to the next, so they came out jagged and streaky. Now every bed has a true flat floor and straight walls that follow its outline exactly, in the preview and in the print, and the moss in the preview fills each bed right to its walls. Tile joints across steep ground also meet more cleanly.
- **New moss tray designs.** All seven landscapes are new, smooth all over, with no sharp creases:
  - **Topo**: after the stepped contour tray, without the steps: a flat top with smooth funnels flowing down into it, deepest at their cores, and big beds of moss flush with the top.
  - **Pebbles**: smooth river pebbles of every size and shape, bedded in moss.
  - **Meander**: a river of moss winding through smooth banks, with ripples running along it.
  - **Zen**: raked gravel round islands of moss, each with a stone in it; the rake lines ring the islands and run straight between.
  - **Drift**: wind-swept dunes, a long rise and a steeper fall, with moss lying in the hollows.
  - **Pools**: round pools of moss in a flat top, each ringed by ripples that spread out and meet.
  - **Hive**: hexagons with soft walls: moss in some, round dimples in the rest.
- New starting panels: **Karst** (Topo), **Riverbed** (Pebbles), **Oxbow** (Meander), **Ryoan** (Zen), **Erg** (Drift), **Rain** (Pools) and **Apiary** (Hive). They replace Moor, Archipel, Brook, Kyoto and Fjord.
- Moss trays you saved open with the closest new landscape: Isles as Pools, Brook as Pebbles, River as Meander, Cells as Hive and Swell as Drift.
- The share of moss you set is now the share you get, also where walls take part of each bed (Hive).

## 2.11.1

Faster all round.

- **Dragging a slider stays smooth.** Quick drafts while you drag and the full build when you let go now run side by side, each on its own worker, so a draft never waits for a full build to finish. The view shows each new draft as it comes in, instead of only once you stop.
- **The Collection no longer slows down the studio.** Its pictures used to be drawn in the background as soon as the app opened, and while you were in Panels, holding up your own edits for the first minute or two. Now a card's picture is drawn only when the Collection is open and the card scrolls into view, and it is kept, so next time the Collection opens straight away. The pictures are drawn again after an update.
- **Less work for the graphics card.** The shadows are drawn again only when the piece or the light changes, not on every frame, and the turntable spin runs at 30 frames a second. While the piece spins that is less than half the work it was, and turning the view in the studio or in Panels no longer redraws the shadows.
- **Panels with noise patterns build up to 2½ times faster.** The moss trays benefit most (Moor and Archipel build in under half the time), and so do the swatches and starting-panel pictures.
- **Shells build a little faster:** fewer throwaway values while the pattern is worked out, and buffers sized up front. Building every piece in the Collection now takes about as long as it did in 2.7, though the Collection has grown since.

## 2.11.0

- **Moss trays (new, in Panels):** Pattern → **Moss** turns a panel into a deep tray with a landscape carved into its flat top and flat-floored beds for preserved moss. The 3D view shows the moss in place (preview only: you glue real moss in after printing).
  - Seven landscapes:
    - **Topo**: smooth valleys winding into deep round pits, with beds of moss bordered by the flat top. It is the stepped contour tray, without the steps.
    - **Isles**: smooth stone islands rising out of a sea of moss.
    - **Brook**: river stones lying in moss.
    - **River**: a river of moss winding between rolling banks.
    - **Zen**: moss islands in raked gravel, the rakes ringing each island and running straight between them.
    - **Cells**: a web of rounded walls; some cells hold moss, the rest are smooth bowls.
    - **Swell**: long rolling waves with moss lying in some of the troughs.
  - Moss controls: **Moss depth** (4 to 30 mm; sheet moss wants 8 to 12, cushion moss 15 or more) and **Share of moss** (or the river's width, or how much moss lies between the stones). Tray depth, Scale, Variation, Angle, Warp and Seed work as for any panel.
  - Every bed has a flat floor, scored on the diagonals so the glue grips, and is walled in all round: by the flat top, by ground that reaches at least the moss's surface, or by a raised stone ring. The tray's rim (the frame, or 3 mm without one) closes every bed at the edge, and its sides are upright.
  - Finish → **Moss** picks the moss's colour in the preview, from dark forest to pale reindeer moss.
  - The print check gives the beds' depth and their area, so you know how much moss to buy, and warns if the tray is too shallow for the moss depth you asked for. The export's notes say how to glue the moss in.
- New starting panels: **Moor** (Topo, after the stepped contour tray), **Archipel** (Isles), **Brook**, **Kyoto** (Zen) and **Fjord** (River).

## 2.10.0

- **Patterns keep the same size everywhere.** Before, every pattern had the same number of cells all the way round, so where a piece narrowed (a round or pointed bottom, a neck, a narrow base) its cells shrank and bunched up, down to nothing at a tip. Now cells keep the size they have at the widest point, and fewer fit round where it narrows. How a pattern does that depends on how it is built:
  - **Rows that stand on their own** (Seigaiha, Shingles, Tiles, Blocks, Arches, Knit, and the scattered patterns: Voronoi, Honeycomb, Dots, Perforated, Hobnail, Hammered, Carved, Rings, Gouge) drop a cell at any row, like roof tiles on a dome. There is nothing to see where it happens.
  - **Diamonds** (Lattice, Prism, Ogee) step down to fewer round at a strut that runs round the piece, with the diamonds meeting it at their points. In openwork, the half cells under a strut get a pointed top, so nothing bridges.
  - **Other running patterns** (Quilt, Knurl, Spikes, Chevron, Herringbone, Cubes, Facets, Shards, Basket) step down at a fine plain line round the piece. **Ribs, Fins, Reeds and Bark** halve instead: every other rib tapers out and the rest run straight on. **Ripples, Dunes and Topo** blend from one count into the next.
  - Steps come at least a cell apart, on the pattern's own row lines.
  - Right at a tip a few cells are left, and they close into it.
  - The count you set is now the count at the widest point (the slider says so).
  - Surface → **Same size everywhere** (on by default) turns it off for a design: the same number all the way round, as before, shrinking where the piece narrows.
- This changes how every tapered piece in the Collection looks a little, most of all the round- and pointed-bottomed planters. Designs you saved get the new sizing too; switch it off under Surface to get the old look back.
- Openwork on a steeply narrowing piece no longer needs a finer print grid than its cells do, so those pieces build a little faster.

## 2.9.0

- **Wall planters: the pattern runs all the way to the back.**
  - Before, the pattern faded out on the sides, and the part of the side nearest the wall was stretched to reach it, which smeared whatever pattern was left into a plain strip. That strip was widest on tapered and pointed planters.
  - Now every cross-section is the same D standing on the wall, only smaller where the planter narrows, so nothing is stretched and the pattern keeps its proportions round to the back. There the wall's plane cuts it off flat: the back is still flat, and nothing sticks out past it.
  - What this changes in the shape: where a wall planter narrows, it now narrows toward the wall, so its front leans a little more than before and its sides the same. The silhouette is eased a little more to allow for that, so the front still stays under 45°.
  - The back wall is now a full wall thick everywhere, and flat on the inside too.
- **Adjustable mounting holes** (Object → Wall planter options):
  - **One** or **Two** holes, with the **distance between** them.
  - **Keyhole** (hooks over a screw left standing out of the wall) or **Screw hole** (a plain hole, screwed on from inside).
  - **Slot length**, **Opening for the screw head**, **Slot width** (or hole size), and **Distance under the rim**.
  - The holes always stay on the flat of the back. If you ask for more than fits, they move together or up, and the print check says where they ended up.
  - Holes through a smooth wall now come out at their true size (the mesh is finer where there are holes).
- **Self-watering insert for wall planters** (Object → Self-watering insert):
  - A D-shaped inner pot, flat at the back like the planter, that hangs from the rim over a water reservoir, with the same side channel for filling and slots round its foot as the standing planter's insert.
  - A groove down its back clears the head of each mounting screw, so you hang the planter first and drop the insert in after.
  - It works with flat, round and pointed bottoms. With a round or pointed bottom the reservoir is the bowl itself, so the insert starts higher; the print check says how much water it holds.
  - The insert prints the right way up with no supports, and the planter has no drainage hole.
- New in the Collection: **Alcove**, a pointed wall planter in wave relief with a self-watering insert on two keyholes.

## 2.8.0

- **Truly round bottoms on hanging and wall planters:**
  - Form → Bottom → **Round** is now a real round bowl. Below its widest point the shape is a true ellipse (a hemisphere when the widest point is as high up as the piece is wide across the middle) that closes in a single point. The old version ran down as a 40° cone onto a small flat foot.
  - It is one piece with the wall: the pattern runs on over the bowl right to the tip, standing out along the surface. It only eases off in the last few millimetres, where its cells shrink below its depth.
  - On a wall planter the bowl closes onto the wall: the flat back runs right down to the tip, and the back wall is a full wall thick all the way.
  - **It prints rim-down**, the open end on the bed and the bowl last. The export is already turned that way, and Print check shows it so.
  - The inside of a round bowl leans past 45° near its tip, so it **needs tree supports inside** (build plate only; they come out through the opening). The print check says how far down, and stripes the area.
  - "Widest point" under Shape sets how deep the bowl is. Base width, Base chamfer and Floor are gone for these bottoms, since they have no base.
- **Pointed bottoms (new):** Bottom → **Pointed** closes the same way as a 45° cone, pattern and all, and prints rim-down **with no supports**. Shuffle uses this one.
- **What follows from printing rim-down:**
  - The rim is level (it is what the planter stands on), so the wavy and slanted rim lines are off for these bottoms. Rim edges still work: a rounded edge or rolled lip turns into a 45° chamfer where it would hang out over the bed.
  - Cord holes and the wall planter's keyhole are turned over with the print, so they still print cleanly: the keyhole's slot ends round, and its wide opening keeps a pointed top.
  - A drainage hole goes through the very tip.
  - Plain bands, a pattern's gradient and multicolour bands are all still set the right way up; the studio turns them over for you.
- New in the Collection: **Acorn** (a round-bottomed wall planter in prism relief) and **Plumb** (a pointed hanging planter in ribs). Pendula and Sconce are now truly round.

## 2.7.3

- **Faceted wall planters, 1:1 with the original:**
  - Rebuilt from the original model file itself, plane for plane: at 160 mm wide it is 160 × 90 × 150 mm, sides 60 mm straight out from the wall, the front coming to a point 30 mm past them, upright sides 97.5 mm deep, two bottom slopes meeting in a keel 150 mm under the rim, and a diamond facet 19° off upright. Its volume is within 0.3% of the original's.
  - Two Ø 6 mm screw holes near the top corners of the back, where the original has them.
  - It prints from the open end, rim on the bed, as the original does. Print check marks the two inside bottom slopes, which lean 57° as they print; most printers manage that, and tree supports from the bed come out through the opening if yours does not.
  - Form now has one size control: **Width**, which scales the whole planter and keeps its exact shape (160 mm is 1:1). Wall thickness stays as you set it (3 mm, as the original), and so do the screw holes.
  - The original's edges are rounded off by about 3 mm; Weft's are crisp.
  - In the Collection: **Facet** (the original size, matte graphite) and **Keel** (200 mm wide, satin sand).

## 2.7.2

- **Faceted wall planters, measured from the real one:**
  - Rebuilt from your slicer views of the actual model, which is not a cube on its corner.
  - Upright walls round an opening that is almost a rectangle: straight sides out from the wall, and two front faces meeting in a shallow point.
  - A bottom of two slopes meeting in a keel that runs straight out from the wall.
  - A steep diamond facet in front, from the keel's front end up past the side corners to the front edge, just under the rim.
  - Two screw holes near the top corners of the back (Ø 4.8 mm, with a small point on top so they print cleanly), as on the original.
  - Proportions as measured: as tall as it is wide, sides 0.38 and the front point 0.15 of the width, and the diamond's top 0.08 under the rim. The bottom slopes are 45° instead of the original's 39°, so it prints upright with no supports, on a flat strip along the keel.
  - Form → Facets: **Height**, **Sides**, **Front point**, **Diamond under the rim**, plus Width and Wall thickness.

## 2.7.1

- **Faceted wall planters, reshaped to match the real thing:**
  - 2.7.0 tilted a square prism, which only looked right from straight in front. The classic geometric planter is the bottom half of a cube stood on its corner, with upright walls rising from it to the rim. That is what Faceted builds now.
  - The result: a diamond in front whose top corner sits on the rim, two upright triangles above it, upright sides square to the wall, and a five-sided opening.
  - The cube's lower faces lean only 35°, so it prints upright with no supports and no stretching, on a small foot cut off its lowest corner.
  - Form → Facets:
    - **Diamond** stretches the cube upright for a taller diamond (1.00 is a true cube).
    - **Depth** is how far the front corner stands out from the wall; at its deepest the sides run straight back to it.
    - **Rim** at "corner" puts the diamond's top corner on the rim; raise it for upright walls above the diamond.
  - Facet (a true cube) and Prism (taller, with a raised rim) in the Collection follow the new shape.

## 2.7.0

- **Faceted wall planters (new style):**
  - Object → Wall planter → Style: **Faceted**. It is a square stood on its corner, so the front is a diamond, tilted to face a little downward and cut flat against the wall and level at the top. At 35° it is literally a cube on its corner, halved by the wall: the classic geometric wall planter.
  - Form → Facets:
    - **Tilt** leans the front face down.
    - **Diamond** makes it taller than it is wide, or wider.
    - **Depth** sets how far it reaches out. At "level", the front's top corner sits level with the side corners at the wall.
    - **Rim** raises or lowers the opening.
    - **Width** and **Wall thickness** are under Size and Walls.
  - Every face keeps within 45°, so it prints upright, as it hangs, with no supports. It stands on a small flat foot cut off its lowest corner, so use a brim.
  - The flat back has the same keyhole as the rounded wall planter, placed as high as the back allows. No drainage hole.
  - The facets shade crisp in the preview. The readout gives width × height × depth from the wall.
  - New in the Collection: **Facet** (the cube) and **Prism** (a taller diamond). Shuffled wall planters come out faceted about a quarter of the time.

## 2.6.1

- **Globe patterns cover the whole ball:**
  - Patterns used to stop where the ball narrowed to a third of its width, leaving a plain cap on top, and relief faded out on the underside. They now run from the collar right over the top.
  - Relief stands out along the surface of the ball, so it keeps its full depth on the near-flat top and on the underside, not just round the middle.
  - Right at the top, where the pattern's cells shrink to nothing, relief softens over the last few centimetres instead of crowding into spikes. Openwork stops where its openings would get narrower than its strips.
  - Raised patterns on the underside mean supports, as the print check says; Smooth or openwork keep a Peak and Cone globe support-free.
  - Shuffled globes no longer get plain bands.

## 2.6.0

- **Globe lamp (new object):**
  - A closed glowing ball, like an opal globe lamp, standing in a groove in a printed base that takes an E27 lamp kit. It lifts off to change the bulb.
  - Form → Globe: the **Top** is Round or a 45° Peak, the **Underside** Round or a 45° Cone, and **Opening** sets the collar it stands on.
  - Make Height and Diameter equal for a ball, or stretch it into an egg or a flattened orb. Lobed and polygon outlines (also twisted) make melons and faceted lanterns.
  - Patterns stop short of the collar and of the narrow top. Relief glows through the wall; openwork works too.
  - **Needs supports, and says so:** a round globe leans past 45° at the top and underneath. The print check names both places, the overhangs are striped on the model, and it recommends tree supports on the build plate only (inside the ball they grow up through the opening and come out through it). Peak and Cone together print without supports.
  - It warns when the opening is too narrow to lift the globe over an A60 bulb, and that a closed globe keeps the heat in (LED only, 7 W or less).
  - New in the Collection: Opal (a plain round globe), Melon (lobed with ribs) and Bulb (peak and cone, no supports).
- **Translucent filament:**
  - New **Translucent** finish. With the light on, a globe glows through its wall: brighter for translucent filament and light colours, dimmer as the wall thickens, with a hot spot near the bulb when the wall is thin.
  - Globes default to 1.8 mm walls (4 lines). The wall slider shows the number of lines, and the print check says how that wall will glow.
  - **Download the glow test** (under Object, for every lamp): a small curved strip whose wall steps from one line (0.45 mm) to 3 mm, about 6 g. Print it in your filament and hold it over a phone torch to choose a wall.
  - Print guide: a new card on globe lamps and translucent filament.
- **Fixed, found by the shuffle tests:**
  - On open pieces whose base is wider than the wall above it (napkin rings, lamp shades), the inside of the wall dipped up to 0.8 mm below the bed. It now starts on the bed.
  - Where a wall bends sharply inward just under the rim (a low tray with a full belly), the inside of the wall folded into a small flat ceiling that needed supports. The inside now steps in at 45° at most, and the wall is a little thinner across the bend.
  - A napkin ring's inside chamfer is now cut at 40° instead of 45°, so it stays printable when the ring leans in slightly.

## 2.5.0

- **Terrain straight from swisstopo, no more picking tiles by hand:**
  - Pattern → Terrain → **From swisstopo**: type a peak, a place or coordinates (`2617050 1091670` in metres, or `45.976, 7.658` in degrees).
  - Summits and places come first in the results, cable cars and buildings last.
  - A map of the place shows the area that will print. Click the map to move it; **Area** sets its size from 0.5 to 12 km, shaped like your panel.
  - **Fetch the heights** finds the swissALTI3D tiles for the area, downloads them four at a time (newest survey, 2 m grid) and stitches and crops them to the area. Click it again to stop.
  - For small areas (up to 1.5 km), **Finest detail** uses the 0.5 m grid instead. Those files are about 18 MB per km², against about 1 MB.
  - The summary says how many tiles and roughly how many MB before anything downloads, and says when the framed area is the one on the panel.
  - Areas that cross the border print flat at the lowest height there; the message says how much of the area that is.
  - The place and area are remembered, and the readout names the place.
  - Loading files you downloaded yourself still works as before.
  - This is the only part of Weft that goes online, and only when you search or fetch. The desktop app is allowed to reach swisstopo's three open services; the web version can only fetch if the page it runs in allows it, and otherwise says so.

## 2.4.2

- **A much smaller fit test:**
  - It's now just the joint: two small 3 mm pieces, each only big enough to hold the tab or key.
  - About 5 g of filament instead of about 24 g (a dovetail test is 40 × 44 mm in all).
  - The fit is all in the outline of the joint, so the thin test fits exactly like the full-thickness panel.

## 2.4.1

- **Terrain stands out properly:**
  - Mountains were squashed: Depth stopped at 30 mm, so the Matterhorn on a 52 cm panel came out at a fourteenth of its true height.
  - Terrain can now be as deep as your printer is tall. Tiles taller than the printer are flagged in the print check.
  - Loading a model picks a Depth that shows the landscape: true scale where that's printable, up to about a third of the panel's size.
  - The readout says plainly whether Depth squashes the relief or stretches it, and by how much.
  - **True scale depth** goes as far as your printer allows and says so when it can't reach true scale.
  - Terrain now ends in straight sides like a terrain model, instead of being bevelled at the edges.

## 2.4.0

- **Diffuser (new pattern):**
  - Rectangular blocks in rows, each at its own height with a slanted top, like an acoustic diffuser panel.
  - The tops are true flat planes, and grooves you set (1.2–8 mm) keep every block crisp.
  - Tilt sets how far the tops lean; Seed gives a new arrangement.
  - Level seams move into the grooves between rows of blocks.
  - New starting panel: Echo (600 × 600 mm, 50 mm deep).
- **Terrain from real elevation data:**
  - Load elevation models into the new **Terrain** pattern (Pattern → Elevation model):
    - swisstopo's swissALTI3D as Cloud Optimized GeoTIFF or as XYZ text, also straight from the downloaded .zip;
    - DHM25 and other ESRI ASCII grids;
    - any GeoTIFF that is uncompressed, LZW or Deflate (BigTIFF too).
  - Pick several neighbouring tiles at once and they are stitched together by their coordinates.
  - Shows the area, the height range, the scale on your panel (for example 1 : 3,300), the true-scale relief and how much Depth exaggerates it.
  - **Shape the panel like the map** fits the whole area without cropping. **True scale depth** sets Depth to the real relief.
  - **Water level** prints everything below a height flat, like a lake. **Terraces** turns the slopes into contour steps.
  - It works as a relief or as wave ribs. With two-tone tips the peaks come out snowy.
  - The model is remembered on this device.
- **Fit test downloads in the web version:**
  - The fit test is now a .zip with the 3MF, an STL for each piece and a short note on adjusting the clearance.
  - The web page can only save certain file types, so any other download (a .weft design, for example) now comes inside a .zip instead of failing.

## 2.3.0

- **Panels (new compartment):**
  - A second studio beside the first: **Panels** in the top bar (or **View → Panels**, Ctrl+P).
  - Design a wall panel up to 2.4 m across. It slices itself into tiles that fit your printer's bed, and every tile prints face up with no supports.
  - The 3D preview shows it on the wall, as separate tiles, or laid out on print beds. The light can rake low across the relief, and you can turn the panel round to see its back.
- **Wave ribs:**
  - Turn any pattern into parallel ribs that stand on the back plate, each one rising and falling with the pattern, like slatted wave wall art.
  - Rib width, gap, direction (upright, level or any angle), bend (the ribs curve as they run) and lowest rib (so no rib disappears).
  - Ribs go up to 60 mm deep, with straight vertical sides, and print without supports.
  - Upright or level ribs move the seams into the gaps between them, so no rib is cut along its length.
  - Three new broad patterns made for ribs: **Silk** (drifting diagonal folds), **Bloom** (petals opening from a dome) and **Lens** (two fine wave grids gathering into a moiré lens).
  - New rib starting panels: Veil (400 × 600 mm, 6 mm ribs, 35 mm deep, in six tiles for a 256 mm bed), Noir, Corolla, Moiré, Canyon and Eddy.
- **Outlines and edges:**
  - Five outlines: rectangle, rounded, arch, oval and hexagon.
  - Four edges: a raised frame, a 45° bevel, a fade, or flush to the edge.
  - You set the back's thickness.
- **27 patterns:**
  - Dune, Ripple, Chevron, Vortex, Sunburst, Contour, Ridge, Silk, Bloom, Lens, Pyramid, Facet, Pixel, Basalt, Brick, Pebble, Scale, Deco, Tufted, Weave, Reed, Truchet, Moroccan, Trellis, Bubble, Halftone and Picture.
  - Picture turns a photo of yours into relief.
  - Seven of them cut right through as openwork, with solid rails kept along every seam.
  - Each has Depth, Scale, Variation, Angle, Warp and Seed. You can also morph one pattern into another across the panel, fade it out towards one side, or invert it.
- **Slicing into tiles:**
  - By default the panel uses the fewest tiles that fit the bed, turning them a quarter if that fits better. You can also set the tiles across and down yourself.
  - Seams are straight. On patterns with straight grooves they move into the grooves; on cell patterns (Basalt, Pebble, Brick and others) they can follow the cells, so the joins vanish into the relief.
  - Joints:
    - **Dovetail** or **Jigsaw** tabs through the full thickness, with adjustable tab size and clearance.
    - **Hidden keys:** bowties that press into pockets across each seam on the back.
    - **None.**
  - **Download a fit test:** two small pieces with one joint, to dial in the clearance first.
- **The back:**
  - Each tile's name and an up arrow are engraved in its back, mirrored so they read from behind.
  - Hanging, per tile:
    - Mounting tape.
    - Pockets for 10 × 3 mm magnets.
    - Screw slots.
    - **Halo stand-offs:** printed pucks that hold the panel 16 mm off the wall for an LED strip behind it.
- **Finish:**
  - Any filament colour.
  - **Two-tone tips:** the top of the relief becomes its own part in a second colour, for an AMS or one filament change.
  - Matte, satin or silk preview.
  - A choice of wall colours, and a backlight preview with six LED colours.
- **Export, a production kit:**
  - **Complete kit** (a 3MF and an STL for every tile), a 3MF per tile (each opens on its own plate), one 3MF with every tile, or an STL per tile.
  - The loose parts (keys, pucks) come with it.
  - **assembly-map.svg**: every tile in place, with its size and weight.
  - **wall-template.svg**: the same at actual size, with the screws or washers marked.
  - **parts-list.csv** lists every part.
  - **print-settings.txt** has the tile layout, print settings, joining and hanging steps, and the design code.
  - Also: a cover image, Copy design code, and Save to my panels.
- **Starting panels:** 22 ready-made panels (Veil, Noir, Corolla, Moiré, Canyon, Eddy, Dune, Basalt, Atlas, Sunrise, Chester, Riad, Kiln, Loom, Tidal, Pixel, Maelstrom, Halftone, Shingle, Kinetic, Truchet, Odeon), and **Shuffle** for a random one in your size.
- **Fixes:**
  - Opening the app on the Collection or Guide no longer logs a warning from the hidden studio stage.
- **Tests:** `npm test` now also checks panels. Every tile and part of every starting panel, every pattern, rib panels and a batch of random panels must come out closed, fit the bed, and keep their tabs clear of their sockets.

## 2.2.0

- **Candle holder (new object):**
  - A solid base you shape and texture however you like.
  - A pocket at the very top, just the candle's own height deep.
  - Three candle sizes:
    - Tealight (Ø 40).
    - Maxi tealight (Ø 60).
    - Taper candle (Ø 22).
  - Prints solid with infill, with no supports.
  - The light switch shows the candle glowing.
  - LED candles are safest; a real one needs a glass or metal cup.
- **Rounded bottoms:**
  - Hanging and wall planters can now carry their shape on down and close at the bottom, instead of ending flat (Form → Bottom → Rounded).
  - It prints standing on a small foot (use a brim).
  - The texture fades out where it narrows.
  - Wall planters keep a perfectly flat back all the way down.
- **Lids that match the box:**
  - On a twisted square, hexagonal or lobed box, the lid's plug now has the box's own shape instead of turning into a circle.
  - It is shrunk just enough to pass the twisted opening.
- **No more stretched patterns:**
  - Textures get shallower where a wall leans out (bowls, flared pots, rounded bottoms): full depth up to about 20°, little at 44°.
  - Before, deep features there were smeared into long streaks to keep them printable.
  - Swirls now wind at the same angle on a narrow neck as on a wide belly, instead of bending into an S.
- **Napkin rings:**
  - The rim edge (rounded, bevel or rolled lip) can go on both ends.
  - At the bottom, curves that would hang out over the bed become 45° chamfers.
  - A new **Inside chamfer** softens the inner edge at both ends.
- **Collection:** 7 new pieces, 56 in all: Vigil, Altar, Chapel, Pendula, Sconce, Gilt and Keep.

## 2.1.0

- **Plant stands:**
  - Planters, orchid pots and vases can stand on legs, in three styles:
    - **Mid-century:** splayed, tapered legs.
    - **Upright:** straight legs.
    - **Wide:** a low, broad stance.
  - Each stand is two flat pieces that print lying down, with no supports, and slot together into a cross.
  - The pot rests on the crossbars and the legs rise up its sides.
  - Sliders set the height, how far the legs climb the pot, and the leg thickness.
  - Shuffle sometimes adds a stand.
- **Self-watering inserts:**
  - The insert now reaches much deeper into the pot: the reservoir under it defaults to 14 mm and can go down to about 9 mm.
  - A ring of water slots around its foot lets poured water drain straight down and lets the soil drink it back up.
  - The slots have pointed tops, so they print, and they stay clear of the pour channel.
- **Shuffle prints without supports:**
  - Fixed the causes of most shuffled overhangs:
    - Textures on lobed and polygon pieces that flare out.
    - Voronoi openwork.
    - Openwork in the valleys of lobed shapes.
    - Bowls whose inside wall folded under the rim.
    - Twist on short or flared pieces.
  - In a test of 260 shuffles, overhang warnings went from 21% to 4%, and none are serious.
  - Shuffle also checks each candidate and keeps one that prints without supports.
- **Collection:** 5 new pieces on stands, 49 in all: Perch, Stilt, Squat, Terrace and Atelier.

## 2.0.0

A new design for the whole studio. Every feature from 1.2 is still here; only the layout and the look changed.

**Don't like it?** Click **Classic** in the top bar (or use View → Design → Classic in the menu) to get the 1.x layout back. Your design comes with you, and Weft Studio remembers your choice. Classic has a **Try Weft 2.0** button to switch back.

- **Studio layout:**
  - The five steps sit in a rail down the left, with their controls in an inspector beside them.
  - The piece gets the rest of the window.
- **Tool dock:**
  - Light, see-through, cutaway, dimensions, size reference, drag shape and turntable float on a dock under the piece.
  - Frame and Shuffle sit on the same dock.
- **Status bar:** size, weight, parts, triangles and the print check run along the bottom. Click the check to open Export.
- **Top bar:**
  - Studio, Collection and Print guide are views of their own instead of one long page.
  - A primary **Export** button is always one click away.
- **Collection:**
  - A full-width gallery with filters: Planters, Vases, Bowls and trays, Boxes and cups, Lighting and Rings.
- **Inspector:**
  - Every section folds away from its heading and stays folded.
  - Each step has a header that says what it covers.
  - The controls are more compact and precise.
- **Polish:**
  - A photo-studio backdrop for the piece.
  - Refined light and dark themes.
  - Phone layout: the steps become tabs, and the dock wraps onto two rows.

## 1.2.1

- **Updates follow the repository's new home:**
  - Weft Studio now checks github.com/Tschouna/Weft-Studio for new versions.
  - The old address only worked through GitHub's redirect.
- Everything else is the same as 1.2.0.

## 1.2.0

The big update: bolder textures, six new objects, sturdier walls and 17 new collection pieces.

- **Self-watering inserts that fit:**
  - The insert is now sized to the narrowest part of the pot above it, so it always drops in.
  - Before, bellied, round and orb-shaped pots could make an insert that got stuck.
  - The insert wall now matches the pot wall (up to 3 mm).
- **3 mm walls:**
  - Shuffle and every object now start with 3 mm walls and floors.
  - The print check warns below 2 mm.
  - The wall slider goes up to 6 mm.
- **Bolder relief:**
  - Depth now goes up to 12 mm.
  - Every texture starts deeper.
  - Shuffle picks a bold depth for each texture: spikes, shards and fins really stand out.
- **Five new textures:**
  - **Blocks:** staggered stone blocks at different depths.
  - **Spikes:** big sharp pyramids.
  - **Shards:** a jagged crystal surface.
  - **Fins:** deep blades that look great swirled.
  - **Hobnail:** rows of round bumps.
- **Six new objects:**
  - **Hanging planter:** teardrop holes for 3 or 4 cords under the rim; the studio shows it hanging.
  - **Wall planter:**
    - A D shape whose flat back stays on one upright plane.
    - A keyhole for one screw.
    - No texture where it touches the wall.
  - **Orchid pot:** open sides so roots get air, with an optional saucer.
  - **Tealight lantern:** openwork around an LED tealight. The light switch shows the glow.
  - **Tray:** a low dish for keys, rings and jewellery.
  - **Napkin ring:** an open band, also for bangles and candle sleeves.
- **Collection:**
  - 17 new pieces, 44 in all: Agave, Obsidian, Bastion, Turbine, Pearl, Liana, Hammock, Niche, Corbel, Vanda, Lucerna, Votive, Valet, Geode, Loop, Hoop and Ashlar.
  - The older pieces have deeper relief.
- **Printability:**
  - Deep relief on twisted shapes now keeps its undersides at 45°.
  - Before, bumps and blocks on a twisted outline could lean out past it.
  - Thick openwork walls no longer flag tiny corner specks as overhangs.
- **Lamps:** switching to a lamp or lantern with a relief-only texture now picks a perforated openwork, so light gets out.

## 1.1.2

- **First release built and published by GitHub:**
  - Releases now include the update information (`latest.yml`), so installed copies can update themselves from here on.
  - Install this version once by hand.
- Everything else is the same as 1.1.1.

## 1.1.1

- **Automatic updates:**
  - Weft Studio now checks GitHub (scherrerjonah-droid/Weft-Studio) for new versions when it starts.
  - When one is ready, it offers to restart into it.
  - Help → Check for Updates checks right away.
- Everything else is the same as 1.1.0.

## 1.1.0

- **New textures:**
  - **Knurl:** fine diamond pyramids.
  - **Cubes:** a 3D cube illusion; each hexagon is three flat faces.
  - **Gouge:** overlapping hand-carved scoops.
  - **Seigaiha:** Japanese wave fans.
  - **Herringbone:** a parquet pattern.
  - **Perforated:** dense round holes with self-supporting teardrop tops, made for lamps.
- **Swirl:** turns any pattern around the piece from bottom to top (Surface → Swirl).
  - On a twisted shape, openwork now stays upright, so holes keep their self-supporting tops.
- **Table lamp (new object):** a shade on a base for an E27 lamp kit.
  - The base prints top-down. It has a socket hole, a groove the shade stands in, and a notch for the cord.
  - The light toggle and the glowing bulb now work for table lamps too.
- **Self-watering planters:** a new planter option.
  - An inner pot hangs from the rim on a 45° flare over a water reservoir, with a wick hole in its floor.
  - A side channel lets you pour water into the reservoir.
  - The studio shows how much water the reservoir holds.
- **Orb silhouette:** a round bowl planter shape.
- **Collection:** 7 new pieces (27 in all): Pinecone, Torsion, Isomer, Chisel, Strala, Seigaiha and Parquet.
- **Shuffle:**
  - Can now pick the new textures, self-watering inserts, the Orb shape and swirls.
  - Lamps get turned polygon shades.

## 1.0.0

This is the first desktop release. It's the Weft studio as a Windows app.

- **Offline:**
  - The fonts, three.js and fflate are bundled.
  - The geometry engine runs in a background worker.
- **Native files:**
  - Exports and cover images are saved through the Windows Save dialog, with **Show in folder** afterwards.
  - Designs are saved and opened as `.weft` files, with a recent-files list.
  - `.weft` files open the app on double-click.
- **Open in Slicer:** builds the 3MF and opens it in the slicer set up for `.3mf` files (Ctrl+Shift+E).
- **Menus and shortcuts:** File, Edit, Design, View and Help menus, with shortcuts for shuffle, multicolour, dimensions, the size reference and views.
- **Window:**
  - The window remembers its size and position.
  - Only one copy runs at a time.
  - The title shows the current design.
- **Updates:** automatic updates from GitHub releases, once a repository is set with `npm run set-repo`.
- **Studio** (the same as the web version):
  - 25 textures and openwork patterns.
  - Multicolour bands with AMS-ready 3MFs.
  - Dimensions that can be clicked to type a value, and size references including a hand.
  - Partial shuffle.
  - Relief meshes cleaned for print: 0.5 mm grid, creases rounded to 0.45 mm, undersides held at 45°.
