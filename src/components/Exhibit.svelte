<script lang="ts">
import { onMount, type Snippet, tick } from 'svelte';
import { inColumn, inRows } from '../engine/annotations';
import type { ExhibitModel } from '../engine/geometry';
import { clamp } from '../engine/motion';
import type { Face, Stage } from '../engine/stage';
import { cite } from '../exhibits/cite';
import type { Mode, Shown, ShownPart } from '../exhibits/schema';
import type { Thing } from '../things/kit';
import { send } from './share';

interface Props {
  exhibit: Shown;
  /** The front page shows the object alone, with a short caption for the chosen part. */
  hero?: boolean;
  /** The object is a Daily Puzzle: only to be put together, and not named. No seconds means with help. */
  daily?: { day: number; onDone: (seconds: number | undefined) => void; result: Snippet };
}
const { exhibit, hero = false, daily }: Props = $props();

// Each exhibit's geometry is its own chunk, fetched with the engine. Its page names both up front.
const geometries = import.meta.glob<{ default: () => ExhibitModel | Promise<ExhibitModel> }>(
  '../exhibits/*/geometry.ts',
);
// Light models come by the file, with the others of their kind.
const groups = import.meta.glob<{ default: Thing[] }>(['../things/*.ts', '!../things/{index,expand,kit}.ts']);

async function build(): Promise<ExhibitModel> {
  if (!exhibit.light) return (await geometries[`../exhibits/${exhibit.slug}/geometry.ts`]()).default();
  const [{ model }, group] = await Promise.all([
    import('../things/kit'),
    groups[`../things/${exhibit.light}.ts`](),
  ]);
  return model(group.default.find((t) => t.slug === exhibit.slug) as Thing);
}

const MODE_NAMES: Record<Mode, string> = {
  unfold: 'Unfold',
  cutaway: 'Cutaway',
  motion: 'Motion',
  build: 'Build',
  flat: '2D',
  puzzle: 'Puzzle',
};
const FACE_NAMES: Record<Face, string> = { front: 'Front', side: 'Side', top: 'Top' };
const faces = Object.keys(FACE_NAMES) as Face[];
const SECTIONS = [
  ['why', 'Why it exists'],
  ['how', 'How it works'],
  ['making', 'How it is made'],
  ['materials', 'Materials'],
  ['science', 'The science'],
  ['history', 'History'],
  ['details', 'A detail worth knowing'],
] as const;

// The exhibit never changes while the component is mounted.
// svelte-ignore state_referenced_locally
const name = daily ? "Today's object" : exhibit.title;
// svelte-ignore state_referenced_locally
const byId = new Map(exhibit.components.map((c) => [c.id, c]));
// svelte-ignore state_referenced_locally
const sourceIds = Object.keys(exhibit.sources);
// svelte-ignore state_referenced_locally
const lastStep = exhibit.steps.length - 1;
// svelte-ignore state_referenced_locally
const cut = exhibit.cutaway;
// svelte-ignore state_referenced_locally
const modes: Mode[] = [...exhibit.modes, 'flat', 'puzzle'];
// svelte-ignore state_referenced_locally
const pieces = exhibit.components.filter((c) => !c.parent).length;
const children = (id?: string) => exhibit.components.filter((c) => c.parent === id);

let stage: Stage | undefined;
let canvas: HTMLCanvasElement;
let dock: HTMLElement;
let plate: HTMLElement;
let fold: HTMLElement | undefined = $state();
let layer: HTMLElement;
let inspector = $state<HTMLElement>();

let poster: HTMLImageElement;
let status = $state<'loading' | 'ready' | 'failed'>('loading');
/** What an address that names no mode opens. In the HTML already, so the controls do not change as the model arrives. */
// svelte-ignore state_referenced_locally
let opening = $state<Mode>(!hero && exhibit.modes.includes('motion') ? 'motion' : 'unfold');
// svelte-ignore state_referenced_locally
let mode = $state<Mode>(opening);
let explode = $state(0);
let depth = $state(cut?.initial ?? 0);
let step = $state(0);
let flat = $state(0);
let face = $state<Face>('front');
let speed = $state(1);
// svelte-ignore state_referenced_locally
let playing = $state(opening === 'motion');
let caption = $state('');
let placed = $state(0);
/** When the puzzle was laid out, or nothing once it has been helped along. */
let began: number | undefined;
let took = $state<number>();
let selected = $state<string | null>(null);
let isolated = $state(false);
let hovered = $state<string | null>(null);
let reading = $state(true);
let lost = $state<ReturnType<typeof setTimeout>>();

const part = $derived(selected ? byId.get(selected) : undefined);
const index = $derived(part ? exhibit.components.indexOf(part) : -1);
const previous = $derived(part && exhibit.components[index - 1]);
const next = $derived(part && exhibit.components[index + 1]);
const scrubber = $derived(
  {
    unfold: { min: 0, max: 1, step: 0.001, value: explode, label: 'How far apart the parts are' },
    cutaway: { min: 0, max: 1, step: 0.001, value: cutToSlider(depth), label: 'Depth of the cut' },
    motion: { min: 0.1, max: 2, step: 0.01, value: speed, label: 'Speed' },
    build: { min: 0, max: lastStep, step: 1, value: step, label: 'Construction step' },
    flat: { min: 0, max: 1, step: 0.001, value: flat, label: 'From solid object to flat drawing' },
    // Moved by hand or by the button, so it has no slider.
    puzzle: { min: 0, max: pieces, step: 1, value: placed, label: 'Parts in place' },
  }[mode],
);
const valueText = $derived(
  mode === 'build'
    ? `Step ${step + 1} of ${lastStep + 1}: ${exhibit.steps[step]?.title}`
    : mode === 'motion'
      ? `${speed.toFixed(1)} times`
      : `${Math.round(scrubber.value * 100)}%`,
);

function cutToSlider(v: number) {
  return cut ? (v - cut.from) / (cut.to - cut.from) : 0;
}

// --- Commands: state here, motion in the stage ---

function setMode(next: Mode) {
  if (next === mode) return;
  mode = next;
  if (next !== 'unfold' && next !== 'flat') explode = 0;
  if (next === 'cutaway' && cut) depth = cut.initial;
  if (next === 'build') step = 0;
  flat = next === 'flat' ? 1 : 0;
  if (next === 'puzzle') {
    // Every part is wanted at once.
    if (selected) select(null, 'canvas');
    lay();
  }
  measure();
  stage?.setMode(next);
  playing = stage?.playing ?? false;
}

function lay() {
  placed = 0;
  took = undefined;
  began = performance.now();
}

function playPuzzle() {
  if (placed === pieces) {
    lay();
    stage?.scatter();
    return;
  }
  began = undefined;
  stage?.placeNext();
}

function setExplode(value: number) {
  // The ends pull: close enough to shut is shut.
  explode = value < 0.035 ? 0 : value > 0.965 ? 1 : value;
  stage?.setExplode(explode);
}

function setFlat(value: number, side = face) {
  flat = value < 0.035 ? 0 : value > 0.965 ? 1 : value;
  face = side;
  stage?.setFlat(flat, face);
}

function scrub(e: Event & { currentTarget: HTMLInputElement }) {
  moveTo(e.currentTarget.valueAsNumber);
}

/** Moves whatever the slider stands for in the current mode. */
function moveTo(value: number) {
  if (mode === 'unfold') setExplode(value);
  else if (mode === 'flat') setFlat(value);
  else if (mode === 'cutaway' && cut) {
    depth = cut.from + value * (cut.to - cut.from);
    stage?.setCut(depth);
  } else if (mode === 'motion') {
    speed = value;
    if (stage) stage.speed = value;
  } else setStep(value);
}

function setStep(value: number) {
  step = value;
  stage?.setStep(value);
}

function togglePlay() {
  playing = !playing;
  stage?.setPlaying(playing);
}

type From = 'canvas' | 'text' | 'url';

async function select(id: string | null, from: From) {
  const previous = selected;
  if (id === previous && from !== 'url') return;
  selected = id;
  isolated = false;
  stage?.select(id);
  if (id && mode === 'build') {
    const at = byId.get(id)?.step;
    if (at !== undefined && at > step) setStep(at);
  }
  if (hero) return;
  if (id) reading = true;
  await tick();
  if (!inspector) return;
  if (
    inspector.scrollHeight > inspector.clientHeight + 1 &&
    getComputedStyle(inspector).overflowY === 'auto'
  ) {
    inspector.scrollTop = 0;
  } else if (id && from !== 'canvas') {
    const top = inspector.getBoundingClientRect().top + scrollY - stageHeight();
    scrollTo({ top, behavior: 'instant' });
  }
  if (from === 'text') {
    const next = id
      ? inspector.querySelector<HTMLElement>(`#${id} h2`)
      : inspector.querySelector<HTMLElement>(`[data-part="${previous}"]`);
    next?.focus({ preventScroll: id !== null });
  }
}

/** The canvas stays pinned above the text on phones. */
const stageHeight = () => canvas.parentElement?.clientHeight ?? 0;

function follow(e: MouseEvent, id: string | null) {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  select(id, 'text');
}

function toggleIsolate() {
  isolated = !isolated;
  stage?.select(selected, isolated);
}

function readHash() {
  if (daily) return;
  const id = location.hash.slice(1);
  if (byId.has(id)) select(id, 'url');
}

// --- The address says what is on the stage, so that it can be sent to somebody ---

const OURS = ['view', 'at', 'side', 'apart'];

function readView() {
  const query = new URLSearchParams(location.search);
  const view = modes.find((m) => m === query.get('view'));
  const side = faces.find((f) => f === query.get('side'));
  const at = Number.parseFloat(query.get('at') ?? '');
  // A link to a part, or to the parts laid out, is to look at those.
  setMode(view ?? (explode || byId.has(location.hash.slice(1)) ? 'unfold' : opening));
  if (side && view === 'flat') setFlat(flat, side);
  if (!view || view === 'unfold' || view === 'puzzle' || Number.isNaN(at)) return;
  const value = clamp(at, scrubber.min, scrubber.max);
  moveTo(view === 'build' ? Math.round(value) : value);
}

const view = $derived.by(() => {
  const query: Record<string, string | number> = {};
  // Left out when the address opens in this mode anyway: see readView.
  if (mode !== (selected || explode ? 'unfold' : opening) || (mode === 'motion' && speed !== 1))
    query.view = mode;
  if (query.view && mode !== 'unfold' && mode !== 'puzzle') query.at = Number(scrubber.value.toFixed(3));
  if (mode === 'flat' && face !== 'front') query.side = face;
  if (explode) query.apart = Number(explode.toFixed(3));
  return query;
});

$effect(() => {
  if (hero || status !== 'ready') return;
  const [query, id] = [view, selected];
  // Browsers refuse to have the address rewritten on every frame of a drag.
  const wait = setTimeout(() => {
    const url = new URL(location.href);
    for (const name of OURS) url.searchParams.delete(name);
    for (const [name, value] of Object.entries(query)) url.searchParams.set(name, String(value));
    // A link to a source is not a part, and stays.
    if (id || byId.has(url.hash.slice(1))) url.hash = id ?? '';
    history.replaceState(history.state, '', url);
  }, 150);
  return () => clearTimeout(wait);
});

let shared = $state('');
let forget: ReturnType<typeof setTimeout>;

async function share() {
  const url = location.href;
  shared = await send({ title: `${exhibit.title}: Unfold`, url }, url, {
    done: 'Link copied',
    failed: 'Your browser did not allow copying the link. Copy it from the address bar.',
  });
  clearTimeout(forget);
  forget = setTimeout(
    () => {
      shared = '';
    },
    1200 + 60 * shared.length,
  );
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape' && selected) select(null, document.activeElement === canvas ? 'canvas' : 'text');
}

function onCanvasKey(e: KeyboardEvent) {
  if (!stage || e.metaKey || e.ctrlKey || e.altKey) return;
  const turn: Record<string, [number, number]> = {
    ArrowLeft: [-0.2, 0],
    ArrowRight: [0.2, 0],
    ArrowUp: [0, 0.15],
    ArrowDown: [0, -0.15],
  };
  if (turn[e.key]) stage.orbit(...turn[e.key]);
  else if (e.key === '+' || e.key === '=') stage.zoomBy(0.8);
  else if (e.key === '-') stage.zoomBy(1.25);
  else if (e.key === '0') stage.resetView();
  else return;
  e.preventDefault();
}

// --- Annotations: laid out per frame, straight to the DOM ---

const tall = () => canvas.clientHeight > canvas.clientWidth * 1.05 || exhibit.view.portrait === 'same';

// On a phone held sideways height is scarce, so the object may rise beside the title.
const short = () => canvas.clientHeight < 420 && canvas.clientWidth > canvas.clientHeight;
const beside = () => short() && plate.offsetWidth < canvas.clientWidth / 2;

function measure() {
  if (!stage) return;
  // Names stand in a column beside a tall object. The puzzle needs that room for its pieces.
  const column = tall() && mode !== 'puzzle' ? Math.min(150, canvas.clientWidth * 0.33) : 24;
  const next = {
    top: beside()
      ? tall()
        ? 16
        : (fold?.offsetTop ?? 0) + (fold?.offsetHeight ?? 40)
      : plate.offsetHeight + (tall() ? 20 : 44),
    right: column,
    bottom: canvas.clientHeight - dock.offsetTop + (tall() ? 12 : short() ? 40 : 48),
    left: beside() ? Math.max(plate.offsetWidth, 110) : short() ? 110 : tall() ? 64 : 92,
  };
  if (JSON.stringify(next) !== JSON.stringify(stage.insets)) {
    stage.insets = next;
    stage.resize();
  }
}

function annotate() {
  if (!stage) return;
  const open = (mode === 'unfold' || mode === 'flat') && stage.exploded > 0.35 && !selected;
  // An assembly whose parts are labelled needs no label of its own.
  const wanted = new Set(open ? exhibit.components.map((c) => c.id).filter((id) => !stage?.isGroup(id)) : []);
  if (selected && !stage.isGroup(selected)) wanted.add(selected);
  if (hovered) wanted.add(hovered);

  const labels = stage.labels([...wanted]);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  const { top, bottom } = stage.insets;
  const nodes = new Map([...layer.querySelectorAll<HTMLElement>('[data-id]')].map((n) => [n.dataset.id, n]));
  const widthOf = (id: string) => nodes.get(id)?.offsetWidth ?? 80;
  const widths = labels.map((l) => widthOf(l.id));
  const column = tall();
  const area = {
    left: beside() ? stage.insets.left : 60,
    // Beside the title, labels share the top of the stage with the button that folds the text.
    right: beside() && fold && !column ? fold.offsetLeft - 8 : w - 12,
    top: column ? (beside() && fold ? fold.offsetTop + fold.offsetHeight + 14 : top + 4) : top - 22,
    bottom: h - bottom + (column ? 0 : 26),
  };
  const placed = column
    ? inColumn(labels, w - 12 - Math.max(0, ...widths), area)
    : inRows(labels, widths, area, stage.extent());

  const shown = new Map(placed.map((p) => [p.id, p]));
  for (const [id, node] of nodes) {
    const p = shown.get(id ?? '');
    const line = layer.querySelector<SVGLineElement>(`[data-line="${id}"]`);
    node.toggleAttribute('data-on', !!p);
    line?.toggleAttribute('data-on', !!p);
    if (!p || !line) continue;
    node.style.transform = column
      ? `translate(${p.lx}px, ${p.ly}px) translateY(-50%)`
      : `translate(${p.lx}px, ${p.ly}px) translate(-50%, -50%)`;
    const above = p.ly < p.y;
    line.setAttribute('x1', String(p.x));
    line.setAttribute('y1', String(p.y));
    line.setAttribute('x2', String(column ? p.lx - 6 : p.lx));
    line.setAttribute('y2', String(column ? p.ly : p.ly + (above ? 11 : -11)));
  }
}

onMount(() => {
  let gone = false;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) {
    opening = mode = 'unfold';
    playing = false;
  }
  const abort = new AbortController();
  const { signal } = abort;
  (async () => {
    try {
      // At the same time: a sculpted model takes as long to build as the engine takes to arrive.
      const [{ Stage, pause }, model] = await Promise.all([import('../engine/stage'), build()]);
      await pause();
      if (gone) return;
      stage = new Stage(canvas, exhibit, model, {
        reducedMotion: still,
        onHover: (id) => {
          if (id === hovered) return;
          hovered = id;
          stage?.wake();
        },
        onPick: (id) => select(id, 'canvas'),
        onFrame: annotate,
        onCaption: (text) => {
          caption = text;
        },
        onPlace: (count) => {
          placed = count;
          if (count < pieces) return;
          if (began) took = Math.round((performance.now() - began) / 1000);
          if (!daily) return;
          daily.onDone(took);
          // Shown off from all sides.
          if (!still) stage?.orbit(Math.PI * 2, 0);
        },
      });
      // Shaders are ready within milliseconds, but a slow driver must not hold the object back.
      await Promise.race([stage.ready, pause(1000)]);
      if (gone) return;
    } catch (error) {
      console.error(error);
      status = 'failed';
      readHash();
      return;
    }
    status = 'ready';
    canvas.addEventListener(
      'webglcontextlost',
      () => {
        // Browsers take the GPU away and usually give it back at once, so wait before saying anything.
        lost = setTimeout(() => {
          status = 'failed';
        }, 3000);
      },
      { signal },
    );
    canvas.addEventListener(
      'webglcontextrestored',
      () => {
        clearTimeout(lost);
        lost = undefined;
        status = 'ready';
        stage?.restore();
      },
      { signal },
    );
    addEventListener('resize', measure, { signal });
    // A longer caption makes the dock taller: keep the object clear of it.
    const dockSize = new ResizeObserver(measure);
    dockSize.observe(dock);
    signal.addEventListener('abort', () => dockSize.disconnect());
    await tick();
    measure();
    const apart = Number.parseFloat(new URLSearchParams(location.search).get('apart') ?? '') || 0;
    // On the home page it waits in one piece until it is in view, then comes apart.
    explode = daily ? 0 : hero ? (still ? 0.62 : 0) : clamp(apart);
    // Take over from the stills as far together as they have come.
    stage.intro(explode, 0.3 + 0.7 * Number(getComputedStyle(poster).opacity));
    if (hero && !daily && !still) {
      const met = new IntersectionObserver(
        ([entry]) => {
          if (!entry.isIntersecting) return;
          met.disconnect();
          if (explode || mode !== 'unfold') return;
          explode = 0.62;
          stage?.setExplode(explode, false);
        },
        { threshold: 0.5 },
      );
      met.observe(canvas);
      signal.addEventListener('abort', () => met.disconnect());
    }
    // Whatever the controls showed so far, the stage starts here.
    mode = 'unfold';
    playing = false;
    if (daily) setMode('puzzle');
    else if (!hero) readView();
    readHash();
    // It runs without being asked, so not where nobody sees it.
    const seen = new IntersectionObserver((e) =>
      stage?.setPlaying(playing && e[e.length - 1].isIntersecting),
    );
    seen.observe(canvas);
    signal.addEventListener('abort', () => seen.disconnect());
    // Read by the end-to-end tests and the performance script.
    Object.assign(canvas, { stage });
  })();
  if (status === 'loading') readHash();
  return () => {
    gone = true;
    abort.abort();
    clearTimeout(lost);
    stage?.dispose();
  };
});
</script>

<svelte:window onhashchange={readHash} onkeydown={onKey} />

{#snippet prose(text: string)}
  {#each cite(text, sourceIds) as bit}{#if bit.id}<sup><a
          href="{hero ? `/objects/${exhibit.slug}` : ''}#source-{bit.id}"
          aria-label="Source {bit.n}">{bit.n}</a></sup>{:else}{bit.text}{/if}{/each}
{/snippet}

{#snippet tree(list: ShownPart[])}
  <ul>
    {#each list as c (c.id)}
      <li>
        <a
          href="#{c.id}"
          data-part={c.id}
          onclick={(e) => follow(e, c.id)}
          onpointerenter={(e) => {
            if (e.pointerType !== 'mouse') return;
            hovered = c.id;
            stage?.wake();
          }}
          onpointerleave={() => {
            hovered = null;
            stage?.wake();
          }}
        >
          <span>{c.name}</span>
          {#if c.count > 1}<span class="count"><span class="visually-hidden">quantity </span>{c.count}</span>{/if}
        </a>
        {#if children(c.id).length}{@render tree(children(c.id))}{/if}
      </li>
    {/each}
  </ul>
{/snippet}

<div class={['exhibit', { hero, daily, wide: !reading, chosen: part }]} data-status={status} data-mode={mode} data-object={exhibit.slug} style:--tint={exhibit.tint} style:--flat={flat}>
  <section class="stage" style:view-transition-name={hero ? undefined : `object-${exhibit.slug}`} aria-label="{name}, interactive model">
    <!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
    <canvas
      bind:this={canvas}
      tabindex="0"
      role="application"
      aria-label="{name} in three dimensions. Arrow keys turn it, plus and minus zoom, zero resets the view."
      onkeydown={onCanvasKey}
    ></canvas>

    <div class="poster">
      <img
        bind:this={poster}
        src="/thumbs/{exhibit.slug}-open.webp"
        alt={daily ? '' : `The parts of a ${exhibit.title.toLowerCase()}, drawn apart`}
        width="960"
        height="720"
      />
      <img class="whole" src="/thumbs/{exhibit.slug}.webp" alt="" width="960" height="720" />
    </div>

    <div class="layer" aria-hidden="true" bind:this={layer}>
      <svg>
        <marker id="dot" viewBox="-2 -2 4 4" markerWidth="4" markerHeight="4" markerUnits="userSpaceOnUse"
          ><circle r="1.75" fill="context-stroke" /></marker
        >
        {#each exhibit.components as c (c.id)}<line marker-start="url(#dot)" data-line={c.id} class={{ chosen: selected === c.id }} />{/each}
      </svg>
      {#each exhibit.components as c (c.id)}
        <button
          type="button"
          tabindex="-1"
          data-id={c.id}
          class={{ chosen: selected === c.id }}
          onclick={() => select(c.id, 'canvas')}>{c.name}</button
        >
      {/each}
    </div>

    <div class="plate" bind:this={plate}>
      {#if daily}
        <h1>Puzzle No. {daily.day}</h1>
        <p class="note">{placed === pieces ? 'Back together' : 'Put it back together'}</p>
      {:else if hero}
        <!-- The headline comes apart with the object. -->
        <h2 style:--open={explode}>
          <span class="visually-hidden">Pull it apart</span>
          <span aria-hidden="true">Pull it <span class="apart">{#each 'apart' as c, i (i)}<span
                  style="--i:{i};--d:{((i * 5) % 7) / 3 - 1}">{c}</span>{/each}</span></span>
        </h2>
        <p class="note">Now open: <a href="/objects/{exhibit.slug}">{exhibit.title}</a></p>
      {:else}
        <h1>{exhibit.title}</h1>
        <p class="note"><a href="/collections?category={encodeURIComponent(exhibit.category)}">{exhibit.category}</a></p>
      {/if}
    </div>

    {#if status === 'failed'}
      <p class="failed note">
        {#if lost}
          The browser stopped drawing the interactive model.
          {#if !daily}Every part is still described {hero ? 'on the exhibit page' : 'in the text'}.{/if}
          To bring the model back, reload the page.
        {:else}
          The interactive model needs WebGL, which this browser has turned off or does not support.
          {#if !daily}Every part is still described {hero ? 'on the exhibit page' : 'in the text'}.{/if}
          To see the model, turn on hardware acceleration or try another browser.
        {/if}
      </p>
    {/if}

    <div class="tools" role="group" aria-label="View">
      <button type="button" aria-label="Turn" onclick={() => stage?.orbit(Math.PI / 4, 0)}>
        <svg viewBox="0 0 20 20"><path d="M15.5 7.5a6 6 0 1 0 .3 4.5M16 3.5v4h-4" /></svg>
      </button>
      <button type="button" aria-label="Zoom in" onclick={() => stage?.zoomBy(0.75)}>
        <svg viewBox="0 0 20 20"><path d="M10 4.5v11M4.5 10h11" /></svg>
      </button>
      <button type="button" aria-label="Zoom out" onclick={() => stage?.zoomBy(1.33)}>
        <svg viewBox="0 0 20 20"><path d="M4.5 10h11" /></svg>
      </button>
      <button type="button" aria-label="Reset view" onclick={() => stage?.resetView()}>
        <svg viewBox="0 0 20 20"><path d="M4.5 8V4.5H8M12 4.5h3.5V8M15.5 12v3.5H12M8 15.5H4.5V12" /></svg>
      </button>
      {#if !hero}
        <button type="button" aria-label="Share" onclick={share}>
          <svg viewBox="0 0 20 20"><path d="M10 12.5v-9M6.5 6.5 10 3l3.5 3.5M6 9.5H4.5v7h11v-7H14" /></svg>
        </button>
        <div class="shared" role="status">{#if shared}<p>{shared}</p>{/if}</div>
      {/if}
    </div>

    <div class="dock" bind:this={dock}>
      {#if daily}
        {#if placed === pieces}{@render daily.result()}{/if}
      {:else if hero && part}
        <p class="caption">
          <strong>{part.name}.</strong>
          {@render prose(part.summary)}
          <a href="/objects/{exhibit.slug}#{part.id}">Read more</a>
        </p>
      {:else if mode === 'build'}
        <p class="caption" aria-live="polite">
          <strong>{step + 1}. {exhibit.steps[step].title}.</strong>
          {@render prose(exhibit.steps[step].text)}
        </p>
      {:else if mode === 'motion' && !selected}
        <p class="caption">{caption}</p>
      {/if}

      {#if !hero}
        <div class="modes" role="group" aria-label="Ways to look" style="--n:{modes.length};--at:{modes.indexOf(mode)}">
          {#each modes as m (m)}
            <button type="button" aria-pressed={mode === m} onclick={() => setMode(m)}>{MODE_NAMES[m]}</button>
          {/each}
        </div>
      {/if}

      <div class={['scrub', { wide: mode === 'flat' }]}>
        {#if mode === 'unfold'}
          <button type="button" class="act" onclick={() => setExplode(explode > 0.5 ? 0 : 1)}>
            {explode > 0.5 ? 'Put together' : 'Take apart'}
          </button>
        {:else if mode === 'motion'}
          <button type="button" class="act" onclick={togglePlay}>{playing ? 'Pause' : 'Play'}</button>
        {:else if mode === 'build'}
          <button type="button" class="act" onclick={() => setStep(step === lastStep ? 0 : step + 1)}>
            {step === lastStep ? 'Start again' : 'Next step'}
          </button>
        {:else if mode === 'flat'}
          <div class="modes" role="group" aria-label="Side to draw" style="--n:{faces.length};--at:{faces.indexOf(face)}">
            {#each faces as f (f)}
              <button type="button" aria-pressed={face === f} onclick={() => setFlat(1, f)}>{FACE_NAMES[f]}</button>
            {/each}
          </div>
        {:else if mode === 'puzzle'}
          <button type="button" class="act" onclick={playPuzzle}>
            {placed === pieces ? 'Play again' : 'Place one'}
          </button>
          <p class={['tally', { 'visually-hidden': daily && placed === pieces }]} aria-live="polite">
            {#if placed < pieces}
              <strong>{placed} of {pieces}</strong> in place. Drag each part to its outline.
            {:else if took}
              <strong>Back together</strong> in {took} {took === 1 ? 'second' : 'seconds'}.
            {:else}
              <strong>Back together.</strong>
            {/if}
          </p>
        {:else}
          <span class="act still">Cut depth</span>
        {/if}
        {#if mode !== 'puzzle'}
        <input
          type="range"
          aria-label={scrubber.label}
          aria-valuetext={valueText}
          min={scrubber.min}
          max={scrubber.max}
          step={scrubber.step}
          value={scrubber.value}
          style="--ticks:{mode === 'build' ? lastStep : 20}"
          oninput={scrub}
        />
        {/if}
      </div>
    </div>

    {#if !hero}
      <button type="button" class="fold" bind:this={fold} aria-expanded={reading} aria-controls="reading" onclick={() => (reading = !reading)}>
        {reading ? 'Hide text' : 'Show text'}
      </button>
    {/if}
  </section>

  {#if !hero}
    <div class="inspector" id="reading" bind:this={inspector}>
      <article class="view" data-current={part ? undefined : ''}>
        <p class="lead">{@render prose(exhibit.overview.what)}</p>

        <h2 id="parts">Parts</h2>
        <nav class="tree" aria-labelledby="parts">{@render tree(children())}</nav>

        <div class="depths">
          {#each SECTIONS as [key, title], i (key)}
            {#if exhibit.overview[key]}
              <details open={i === 1}>
                <summary>{title}</summary>
                <p>{@render prose(exhibit.overview[key])}</p>
              </details>
            {/if}
          {/each}
          {#if exhibit.motion}
            <details>
              <summary>{exhibit.motion.title}</summary>
              <p>{@render prose(exhibit.motion.text)}</p>
            </details>
          {/if}
        </div>
      </article>

      {#each exhibit.components as c (c.id)}
        <article class="view part" id={c.id} data-current={selected === c.id ? '' : undefined}>
          <p class="trail note">
            <a href="#parts" onclick={(e) => follow(e, null)}>All parts</a>
            {#if c.parent}<span aria-hidden="true">/</span>
              <a href="#{c.parent}" onclick={(e) => follow(e, c.parent ?? null)}>{byId.get(c.parent)?.name}</a>{/if}
          </p>
          <div class="heading">
            <h2 tabindex="-1">{c.name}</h2>
            <button type="button" class="act" aria-pressed={isolated} hidden={mode === 'puzzle'} onclick={toggleIsolate}>Isolate</button>
          </div>
          <p class="lead">{@render prose(c.summary)}</p>

          {#if c.purpose}
            <h3>What it does</h3>
            <p>{@render prose(c.purpose)}</p>
          {/if}
          {#if children(c.id).length}
            <h3>Made up of</h3>
            <nav class="tree" aria-label="Parts of the {c.name.toLowerCase()}">{@render tree(children(c.id))}</nav>
          {/if}
          {#if c.rationale}
            <h3>Why it is this way</h3>
            <p>{@render prose(c.rationale)}</p>
          {/if}

          <div class="depths">
            {#each [['Material', c.material], ['How it is made', c.process], ['How it fails', c.failure]] as [title, text] (title)}
              {#if text}
                <details>
                  <summary>{title}</summary>
                  <p>{@render prose(text)}</p>
                </details>
              {/if}
            {/each}
          </div>

          {#if c.relations?.length}
            <h3>Works with</h3>
            <ul class="relations">
              {#each c.relations as r (r.to)}
                <li>
                  <a href="#{r.to}" onclick={(e) => follow(e, r.to)}>{byId.get(r.to)?.name}</a>
                  <span>{r.how}</span>
                </li>
              {/each}
            </ul>
          {/if}
        </article>
      {/each}

      {#if part}
        <nav class="turn" aria-label="Next and previous part">
          {#if previous}
            <a href="#{previous.id}" onclick={(e) => follow(e, previous.id)}><span class="note">Previous</span>{previous.name}</a>
          {/if}
          {#if next}
            <a class="next" href="#{next.id}" onclick={(e) => follow(e, next.id)}><span class="note">Next</span>{next.name}</a>
          {/if}
        </nav>
      {/if}

      <footer>
        <h3>About this model</h3>
        <p>{exhibit.fidelity}</p>
        <h3>Sources</h3>
        <ol>
          {#each Object.entries(exhibit.sources) as [id, s], i (id)}
            <li id="source-{id}">
              <span>{i + 1}</span>
              <p><a href={s.url} rel="noopener">{s.title}</a>, {s.publisher}. {s.licence}.</p>
            </li>
          {/each}
        </ol>
      </footer>
    </div>
  {/if}
</div>

<style>
  .exhibit {
    display: grid;
    grid-template-columns: minmax(0, 1fr) clamp(20rem, 30vw, 29rem);
    height: calc(100svh - var(--bar) - var(--gutter));
    min-height: 32rem;
    margin-inline: var(--gutter);
  }
  .hero,
  .wide {
    grid-template-columns: minmax(0, 1fr);
  }
  .hero {
    height: calc(100svh - var(--bar) - 7rem);
  }
  .wide .inspector {
    display: none;
  }
  .stage {
    position: relative;
    min-width: 0;
    overflow: hidden;
    border-radius: var(--r-panel);
    background: var(--tint);
    /* Secondary text has to hold on every tint. */
    --ink-2: #45423b;
    --pad: clamp(1rem, 0.5rem + 1.6vw, 2rem);
    view-transition-class: object;
  }
  /* Drawing paper, as far as the object has become a drawing. */
  .stage::before {
    content: '';
    position: absolute;
    inset: 0;
    background:
      linear-gradient(rgb(35 34 31 / 0.09) 1px, transparent 1px) 50% 50% / 28px 28px,
      linear-gradient(90deg, rgb(35 34 31 / 0.09) 1px, transparent 1px) 50% 50% / 28px 28px;
    opacity: var(--flat);
    transition: opacity var(--long) var(--ease-out);
  }
  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    touch-action: none;
    cursor: grab;
    opacity: 0;
    transition: opacity var(--long) var(--ease-out);
  }
  canvas:active {
    cursor: grabbing;
  }
  canvas:focus-visible {
    outline-offset: -3px;
  }
  [data-status='ready'] canvas {
    opacity: 1;
  }
  .hero:not(.daily) canvas {
    touch-action: pan-y;
  }

  /* A still of it, until the model is ready and wherever it cannot be drawn. */
  .poster {
    position: absolute;
    inset: 9rem 0 0;
    pointer-events: none;
  }
  .poster img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
  }
  .poster .whole {
    opacity: 0;
  }
  /* The stills come together at once, end about as large as the model, and stay in motion until it takes
     over. The compositor runs this, so building the model cannot hold it up. */
  @media (prefers-reduced-motion: no-preference) {
    :global(html.js) [data-status='loading'] .poster {
      animation: breathe 0.55s ease-in-out infinite alternate;
    }
    :global(html.js) .exhibit:not([data-status='failed']) .poster img {
      animation: gather 1.5s cubic-bezier(0.35, 0.25, 0.5, 1) forwards;
    }
    :global(html.js) .exhibit:not([data-status='failed']) .poster .whole {
      animation-name: form;
    }
  }
  @keyframes breathe {
    to {
      transform: scale(1.04);
    }
  }
  @keyframes gather {
    30% {
      opacity: 1;
    }
    65%,
    to {
      opacity: 0;
    }
    to {
      transform: translateY(-5%) scale(0.55);
    }
  }
  @keyframes form {
    from {
      transform: scale(0.6);
    }
    30% {
      opacity: 0;
    }
    65%,
    to {
      opacity: 1;
    }
    to {
      transform: translateY(-5%) scale(0.86);
    }
  }
  [data-status='ready'] .poster {
    opacity: 0;
    visibility: hidden;
    transition:
      opacity var(--short) var(--ease-out),
      visibility 0s var(--short);
  }
  .failed {
    position: absolute;
    inset: auto var(--pad) var(--pad);
    padding: var(--s3) var(--s4);
    border-radius: var(--s4);
    background: var(--paper);
    max-width: 34rem;
  }
  [data-status='failed'] :is(.dock, .tools, canvas, .layer),
  :global(html:not(.js)) :is(.dock, .tools, canvas, .layer, .fold) {
    display: none;
  }
  .dock,
  .tools {
    transition: opacity var(--long) var(--ease-out);
  }
  [data-status='loading'] :is(.dock, .tools) {
    opacity: 0;
    pointer-events: none;
  }

  /* Annotations */
  .layer {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: hidden;
  }
  .layer svg {
    position: absolute;
    width: 100%;
    height: 100%;
  }
  line {
    stroke: var(--ink);
    stroke-opacity: 0.55;
    stroke-width: 0.75;
    opacity: 0;
    transition: opacity var(--short) var(--ease-out);
  }
  .layer button {
    position: absolute;
    top: 0;
    left: 0;
    padding: 1px 3px;
    font-size: var(--t-note);
    font-stretch: 90%;
    font-weight: 500;
    line-height: 1.35;
    white-space: nowrap;
    /* A mapmaker's halo: another label's leader stops short of the letters. */
    text-shadow: 0 0 2px var(--tint), 0 0 2px var(--tint), 0 0 3px var(--tint), 0 0 3px var(--tint), 0 0 4px var(--tint);
    opacity: 0;
    transition: opacity var(--short) var(--ease-out);
  }
  .layer :global([data-on]) {
    opacity: 1;
  }
  .layer button:global([data-on]) {
    pointer-events: auto;
  }
  .layer .chosen {
    color: var(--accent);
    stroke: var(--accent);
  }

  .plate {
    position: absolute;
    top: 0;
    left: 0;
    padding: var(--pad) var(--pad) 0;
    pointer-events: none;
    color: var(--on-tint, var(--ink));
  }
  .plate h1 {
    font-size: clamp(2.25rem, 1.4rem + 2.9vw, 4.5rem);
  }
  .hero h2 {
    font-weight: 700;
    text-transform: uppercase;
    /* One line, with room for the letters to spread. */
    font-size: min(9.2vw, 15svh, 10rem);
    white-space: nowrap;
  }
  .apart {
    display: inline-block;
  }
  .apart span {
    display: inline-block;
    transform: translate(calc(var(--i) * var(--open) * 0.055em), calc(var(--d) * var(--open) * 0.07em))
      rotate(calc(var(--d) * var(--open) * 5deg));
    transition: transform var(--long) var(--ease-out);
  }
  .plate a {
    pointer-events: auto;
    display: inline-block;
    padding-block: var(--s1);
  }
  .plate .note {
    margin-top: var(--s2);
    font-size: 1rem;
    font-stretch: 100%;
    font-weight: 500;
    color: var(--on-tint, var(--ink-2));
  }
  .plate .note a {
    text-decoration-color: currentColor;
  }

  .tools {
    position: absolute;
    left: var(--pad);
    top: 50%;
    transform: translateY(-50%);
    display: grid;
    border-radius: var(--r-pill);
    background: var(--paper);
    box-shadow: var(--float);
  }
  .tools button {
    width: var(--tap);
    height: var(--tap);
    display: grid;
    place-items: center;
    border-radius: var(--r-pill);
    transition: transform var(--quick) var(--ease-out);
  }
  .tools button:active {
    transform: scale(0.92);
  }
  .tools svg {
    width: 20px;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.4;
  }
  /* Comes out of the button that was pressed. */
  .shared {
    position: absolute;
    left: calc(100% + var(--s2));
    bottom: 0;
  }
  .shared p {
    display: grid;
    align-items: center;
    width: max-content;
    max-width: 15rem;
    min-height: var(--tap);
    padding: var(--s2) var(--s4);
    font-size: 0.9375rem;
    line-height: 1.35;
    border-radius: var(--r-card);
    background: var(--ink);
    color: var(--paper);
    transform-origin: 0 100%;
    transition:
      transform var(--short) var(--ease-out),
      opacity var(--short) var(--ease-out);
    @starting-style {
      transform: scale(0.95);
      opacity: 0;
    }
  }

  /* One control, always in the same place. */
  .dock {
    position: absolute;
    left: 50%;
    bottom: var(--pad);
    width: min(100% - 2 * var(--pad), 34rem);
    padding: var(--s2);
    transform: translateX(-50%);
    display: grid;
    gap: var(--s2);
    border-radius: var(--r-card);
    background: var(--paper);
    box-shadow: var(--float);
  }
  .caption {
    padding: var(--s2) var(--s3) var(--s1);
    font-size: 0.9375rem;
    line-height: 1.42;
  }
  .caption strong {
    font-weight: 600;
  }
  .modes {
    display: grid;
    grid-template-columns: repeat(var(--n), 1fr);
    position: relative;
    padding: 3px;
    border-radius: calc(var(--r-card) - var(--s2));
    background: var(--sheet);
  }
  /* The pressed state is one object that slides, so the eye can follow the change. */
  .modes::before {
    content: '';
    position: absolute;
    inset: 3px auto 3px 3px;
    width: calc((100% - 6px) / var(--n));
    border-radius: calc(var(--r-card) - var(--s2) - 3px);
    background: var(--paper);
    box-shadow: var(--lift);
    transform: translateX(calc(var(--at) * 100%));
    transition: transform 240ms var(--ease-out);
  }
  .modes:has(:focus-visible)::before {
    transition: none;
  }
  .modes button {
    min-height: 2.375rem;
    border-radius: calc(var(--r-card) - var(--s2) - 3px);
    font-size: 0.9375rem;
    font-weight: 500;
    color: var(--ink-2);
    position: relative;
    transition: color var(--short) ease;
  }
  /* The visible control is compact, the target is not. */
  .modes button::after {
    content: '';
    position: absolute;
    inset: -6px 0;
  }
  .modes button[aria-pressed='true'] {
    color: var(--ink);
  }
  .scrub {
    display: grid;
    grid-template-columns: 7.75rem minmax(0, 1fr);
    align-items: center;
    gap: var(--s4);
    padding-right: var(--s3);
  }
  /* The result says it all. The line stays for screen readers. */
  .daily .scrub:has(.visually-hidden) {
    grid-template-columns: 1fr;
    padding-right: 0;
  }
  .scrub.wide {
    grid-template-columns: 11rem minmax(0, 1fr);
  }
  .act {
    min-height: var(--tap);
    padding-inline: var(--s4);
    font-size: 0.9375rem;
    font-weight: 600;
    white-space: nowrap;
    border-radius: calc(var(--r-card) - var(--s2));
    background: var(--accent);
    color: var(--paper);
    transition:
      transform var(--quick) var(--ease-out),
      background-color var(--quick) ease;
  }
  button.act:active {
    transform: scale(0.97);
  }
  .tally {
    font-size: 0.9375rem;
    line-height: 1.35;
    color: var(--ink-2);
    font-variant-numeric: tabular-nums;
  }
  .tally strong {
    font-weight: 600;
    color: var(--ink);
  }
  .act.still {
    display: flex;
    align-items: center;
    background: none;
    color: var(--ink-2);
    font-weight: 500;
  }

  /* A scale rule. The cursor is a line, as on a slide rule. */
  input[type='range'] {
    appearance: none;
    width: 100%;
    height: var(--tap);
    margin: 0;
    background:
      linear-gradient(var(--ink), var(--ink)) 0 calc(50% + 6px) / 100% 1px no-repeat,
      repeating-linear-gradient(
          90deg,
          var(--ink) 0 1px,
          transparent 1px calc((100% - 1px) / var(--ticks))
        )
        0 calc(50% + 2px) / 100% 8px no-repeat;
    cursor: ew-resize;
    touch-action: none;
    border-radius: 0;
  }
  input[type='range']::-webkit-slider-thumb {
    appearance: none;
    width: 14px;
    height: 30px;
    border: 0;
    border-radius: 3px;
    background: linear-gradient(var(--sheet), var(--sheet)) center / 1px 14px no-repeat var(--accent);
    transition: transform var(--quick) var(--ease-out);
  }
  input[type='range']::-moz-range-thumb {
    width: 14px;
    height: 30px;
    border: 0;
    border-radius: 3px;
    background: linear-gradient(var(--sheet), var(--sheet)) center / 1px 14px no-repeat var(--accent);
    transition: transform var(--quick) var(--ease-out);
  }
  input[type='range']:active::-webkit-slider-thumb {
    transform: scaleX(0.7);
  }
  input[type='range']:active::-moz-range-thumb {
    transform: scaleX(0.7);
  }

  .fold {
    position: absolute;
    top: var(--pad);
    right: var(--pad);
    min-height: var(--tap);
    padding-inline: var(--s4);
    border-radius: var(--r-pill);
    background: var(--paper);
    box-shadow: var(--float);
    font-size: 0.875rem;
    font-weight: 500;
    transition: transform var(--quick) var(--ease-out);
  }
  .fold:active {
    transform: scale(0.97);
  }

  /* Reading */
  .inspector {
    overflow-y: auto;
    padding: var(--s4) calc(var(--edge) - var(--gutter)) var(--s7) clamp(var(--s5), 2.4vw, 2.5rem);
    line-height: 1.52;
  }
  :global(.js) .view:not([data-current]) {
    display: none;
  }
  .lead {
    font-size: var(--t-lead);
    line-height: 1.42;
    letter-spacing: -0.006em;
  }
  .view h2 {
    margin-top: var(--s6);
    font-size: clamp(1.75rem, 1.4rem + 0.8vw, 2.25rem);
    letter-spacing: -0.03em;
  }
  .view h3,
  footer h3 {
    margin: var(--s5) 0 var(--s1);
    font-size: 1rem;
    font-weight: 600;
    letter-spacing: 0;
  }
  sup {
    font-size: 0.6875rem;
    line-height: 0;
    font-variant-numeric: tabular-nums;
    margin-left: -2px;
  }
  sup a {
    color: var(--accent);
    text-decoration: none;
    padding: 6px 3px;
  }
  .tree {
    margin-top: var(--s2);
  }
  .tree a {
    display: flex;
    justify-content: space-between;
    align-items: center;
    min-height: 2.375rem;
    text-decoration: none;
    border-bottom: 1px solid var(--rule);
  }
  .tree :global(ul ul) {
    padding-left: var(--s4);
  }
  .count {
    color: var(--ink-2);
    font-size: var(--t-note);
    font-variant-numeric: tabular-nums;
  }
  .count::before {
    content: '\00d7\2009';
  }
  .depths {
    margin-top: var(--s5);
  }
  details {
    border-bottom: 1px solid var(--rule);
  }
  details p {
    padding-bottom: var(--s4);
  }
  summary {
    display: flex;
    align-items: center;
    justify-content: space-between;
    min-height: var(--tap);
    font-weight: 550;
    cursor: pointer;
    list-style: none;
  }
  summary::-webkit-details-marker {
    display: none;
  }
  /* Two strokes that fold flat when open. */
  summary::after {
    content: '';
    width: 11px;
    height: 11px;
    margin-right: 2px;
    background:
      linear-gradient(currentColor, currentColor) center / 11px 1.4px no-repeat,
      linear-gradient(currentColor, currentColor) center / 1.4px 11px no-repeat;
  }
  details[open] summary::after {
    background: linear-gradient(currentColor, currentColor) center / 11px 1.4px no-repeat;
  }
  .trail {
    display: flex;
    gap: var(--s2);
    align-items: center;
    margin-top: calc(-1 * var(--s3));
  }
  .trail a {
    display: inline-flex;
    align-items: center;
    min-height: var(--tap);
  }
  .heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: var(--s4);
    margin-bottom: var(--s2);
  }
  .heading h2 {
    margin: 0;
  }
  .heading h2:focus {
    outline: none;
  }
  .heading .act {
    border-radius: var(--r-pill);
  }
  .heading .act[aria-pressed='false'] {
    background: var(--sheet);
    color: var(--ink);
  }
  .relations li {
    display: grid;
    padding: var(--s2) 0;
    border-bottom: 1px solid var(--rule);
  }
  .relations a {
    font-weight: 550;
    justify-self: start;
    padding-block: 2px;
  }
  .relations span {
    color: var(--ink-2);
  }
  .turn {
    display: flex;
    justify-content: space-between;
    gap: var(--s4);
    margin-top: var(--s6);
  }
  .turn a {
    display: grid;
    min-height: var(--tap);
    text-decoration: none;
    font-weight: 550;
  }
  .turn .note {
    font-weight: 400;
  }
  .turn .next {
    margin-left: auto;
    text-align: right;
  }
  footer {
    margin-top: var(--s7);
    padding-top: var(--s2);
    border-top: 1px solid var(--rule);
    font-size: 0.875rem;
    color: var(--ink-2);
  }
  footer h3 {
    margin-top: var(--s4);
    font-size: 0.875rem;
    color: var(--ink);
  }
  footer li {
    display: grid;
    grid-template-columns: 1.5rem 1fr;
    padding-block: 3px;
    font-variant-numeric: tabular-nums;
    scroll-margin: 40svh;
    overflow-wrap: anywhere;
  }
  footer li:target {
    color: var(--ink);
    box-shadow: -10px 0 0 var(--paper), -12px 0 0 var(--accent);
  }

  @media (hover: hover) and (pointer: fine) {
    .modes button:hover {
      color: var(--ink);
    }
    .tools button:hover {
      color: var(--accent);
    }
    .scrub .act:not(.still):hover {
      background: color-mix(in srgb, var(--accent), var(--ink) 25%);
    }
    .tree a:hover {
      color: var(--accent);
    }
    .layer button:hover {
      color: var(--accent);
    }
  }

  /* Phones and tablets held upright: the object stays pinned, the text runs beneath it. */
  @media (max-width: 1100px) and (orientation: portrait), (max-width: 599px) {
    .exhibit {
      display: block;
      height: auto;
      min-height: 0;
      margin-inline: 0;
    }
    .stage {
      position: sticky;
      top: 0;
      z-index: 4;
      height: 62svh;
      min-height: 21rem;
      border-radius: 0 0 var(--r-panel) var(--r-panel);
    }
    .hero .stage {
      position: relative;
      height: calc(100svh - var(--bar) - 4rem);
      margin-inline: var(--gutter);
      border-radius: var(--r-panel);
    }
    .hero h2 {
      font-size: min(11vw, 6rem);
    }
    .inspector {
      overflow: visible;
      padding-inline: max(var(--edge), 50% - 21rem);
    }
    .plate {
      transition: opacity var(--short) var(--ease-out);
    }
    /* The panel names the part; the object needs the room. */
    .chosen .plate,
    [data-mode='motion'] .plate {
      opacity: 0;
    }
    :is(.chosen, [data-mode='motion']) .plate a {
      visibility: hidden;
    }
    .fold {
      display: none;
    }
    .wide .inspector {
      display: block;
    }
    .dock {
      bottom: var(--s3);
      padding: 0.375rem;
      gap: 0.375rem;
    }
    .caption {
      font-size: 0.875rem;
      line-height: 1.35;
    }
    .tools {
      left: var(--s3);
      top: 46%;
    }
    .tools button {
      width: 2.5rem;
      height: 2.5rem;
    }
  }
  /* Short and wide: keep the canvas tall by tightening what sits on it. */
  @media (max-height: 520px) and (min-width: 600px) {
    .exhibit {
      height: calc(100svh - var(--bar) - var(--gutter));
      min-height: 17rem;
      grid-template-columns: minmax(0, 1fr) minmax(16rem, 38%);
    }
    .hero {
      grid-template-columns: minmax(0, 1fr);
    }
    .plate {
      padding-top: var(--s3);
    }
    .plate h1 {
      font-size: 1.75rem;
    }
    .dock {
      bottom: var(--s2);
      padding: var(--s1);
      gap: var(--s1);
    }
    .tools {
      top: 5.75rem;
      transform: none;
      grid-template-columns: 1fr 1fr;
      border-radius: var(--r-card);
    }
    .hero .tools {
      top: 7.25rem;
    }
    .tools button {
      width: 2.25rem;
      height: 2.25rem;
    }
    .caption {
      font-size: 0.8125rem;
    }
  }
</style>
