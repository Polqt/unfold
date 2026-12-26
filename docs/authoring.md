# Adding an exhibit

No engine, page or navigation code changes.

1. Create the folder.

   ```sh
   bun run new dovetail-joint "Dovetail joint" "Carpentry and Tools"
   ```

2. Research first.
   Add each source to `sources` with its title, publisher, URL and licence.
   Cite it in the text as `[^source-id]`.
   Do not publish a number, date or method that you cannot cite.

3. Build the shape in `geometry.ts`.
   Return one object per component id.
   Use `turned`, `tube`, `box` and `member`, and `merged` for pieces that move together.
   Each separate mesh costs two draw calls in every frame, so merge pieces that share a finish.
   For organic shapes, `sculpted` in `src/engine/sculpt.ts` meshes blended solids. It is asynchronous, so make the default export `async` and await each call.
   Leave a hair of space, such as 0.004, between solids that touch. Without it their cut faces fight.
   `grained` tells the wood finish which way the fibres run. `member` does this for you.
   Use `spread` when pieces of one part must separate, such as a pair of magnets.

4. Fill in `manifest.ts`.

   | Field | Meaning |
   | --- | --- |
   | `parent` | Puts the part inside an assembly. It moves with its parent |
   | `explode` | Where the part travels, in its parent's frame |
   | `stage` | When it travels, as a slice of the control from 0 to 1. Outer parts leave first |
   | `anchor` | Where the label's line touches the part |
   | `uncut` | Keeps solid shafts and balls whole in section |
   | `enclosed` | Keeps an inner part dark until the object is opened, so an opening such as a pupil reads black |
   | `step` | When the part arrives in the build sequence |
   | `modes` | `unfold`, `cutaway`, `motion`, `build`. List only those that explain something |
   | `view.portrait` | `upright` or `inverted` stands a long object on end in a tall window |
   | `fidelity` | What the model leaves out. Required, and shown to readers |

5. Check, picture and record it.

   ```sh
   bun run validate
   bun run dev
   bun run thumbs dovetail-joint
   bun run inventory
   ```

Validation fails on unfinished `TODO` text, unknown or unused citations, parts without geometry, geometry without a description, parent cycles, missing thumbnails and models over 150,000 triangles.

It cannot tell whether a claim is true.
Read each cited source again before you publish.
