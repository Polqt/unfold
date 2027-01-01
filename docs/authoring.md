# Adding an exhibit

This is for an object covered in depth.
For a quick one, see [Adding a light model](#adding-a-light-model).

No engine, page or navigation code changes.
The one line outside the folder is the object's background: add a `[data-object='<slug>']` rule beside the others in `src/styles/global.css`.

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
   If that makes the object slow to appear, move the solids into workers, as `src/exhibits/human-heart` does with `solids.ts` and `worker.ts`.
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
   | `modes` | `unfold`, `cutaway`, `motion`, `build`. List only those that explain something. 2D and Puzzle are always there |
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

## Adding a light model

A light model shows the main parts and the order they go together in.
It has no build sequence.
It can have a `motion`: a title, a sentence about what to watch, and a `move` function that turns or shifts its parts for a given moment.
Parts left out of `show` fade to outlines, for a mechanism that is hidden inside.
`bun run validate` runs every motion at four moments.
Its cutaway, a slice through the middle, and its 2D drawings are worked out for you.

1. Read the Wikipedia article about the object.
2. Add a `Thing` to the file in `src/things` that fits it.
   Each file is one download for the reader, so start a new one, and list it in `groups` in `index.ts`, rather than let a file grow far past the others.

   | Field | Meaning |
   | --- | --- |
   | `article` | The title of the article you read. It becomes the page's source |
   | `what` | What the object is, restated from the article |
   | `summary` | One or two short sentences, 40 to 200 characters |
   | `tint` | The background, chosen to stand out from the object's own colours |
   | `axis` | The direction it comes apart, `y` unless stated |
   | `parts` | At least three, listed in order along the axis. Each has a name, a finish, one line and a shape |

   The page cites only that article, so write no number, date or name that it does not support.
   Use the shapes in `kit.ts`. Where each part travels and where its label points are worked out for you.

3. Picture, record and check it.
   Always name the object: without a name, `thumbs` renders every one again.

   ```sh
   bun run thumbs <slug>
   bun run inventory
   bun run validate
   ```

If it has 6 to 10 loose pieces, it can also be a Daily Puzzle: add its slug to the end of `src/daily/order.ts`.
