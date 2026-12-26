<script lang="ts">
import { onMount, tick } from 'svelte';
import { inColumn, inRows } from '../engine/annotations';
import type { ExhibitModel } from '../engine/geometry';
import type { Stage } from '../engine/stage';
import { cite } from '../exhibits/cite';
import type { Component, Exhibit, Mode } from '../exhibits/schema';

interface Props {
  exhibit: Exhibit;
  /** The front page shows the object alone, with a short caption for the chosen part. */
  hero?: boolean;
}
const { exhibit, hero = false }: Props = $props();

// Each exhibit's geometry is its own chunk, fetched with the engine once the page is up.
const geometries = import.meta.glob<{ default: () => ExhibitModel | Promise<ExhibitModel> }>(
  '../exhibits/*/geometry.ts',
);

const MODE_NAMES: Record<Mode, string> = {
  unfold: 'Unfold',
  cutaway: 'Cutaway',
  motion: 'Motion',
  build: 'Build',
};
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
const byId = new Map(exhibit.components.map((c) => [c.id, c]));
// svelte-ignore state_referenced_locally
const sourceIds = Object.keys(exhibit.sources);
// svelte-ignore state_referenced_locally
const lastStep = exhibit.steps.length - 1;
// svelte-ignore state_referenced_locally
const cut = exhibit.cutaway;
const children = (id?: string) => exhibit.components.filter((c) => c.parent === id);

let stage: Stage | undefined;
let canvas: HTMLCanvasElement;
let dock: HTMLElement;
let plate: HTMLElement;
let layer: HTMLElement;
let inspector = $state<HTMLElement>();

let status = $state<'loading' | 'ready' | 'failed'>('loading');
// svelte-ignore state_referenced_locally
let mode = $state<Mode>(exhibit.modes[0]);
let explode = $state(0);
let depth = $state(cut?.initial ?? 0);
let step = $state(0);
let speed = $state(1);
let playing = $state(false);
let caption = $state('');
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
  if (next !== 'unfold') explode = 0;
  if (next === 'cutaway' && cut) depth = cut.initial;
  if (next === 'build') step = 0;
  stage?.setMode(next);
  playing = stage?.playing ?? false;
}

function setExplode(value: number) {
  // The ends pull: close enough to shut is shut.
  explode = value < 0.035 ? 0 : value > 0.965 ? 1 : value;
  stage?.setExplode(explode);
}

function scrub(e: Event & { currentTarget: HTMLInputElement }) {
  const value = e.currentTarget.valueAsNumber;
  if (mode === 'unfold') setExplode(value);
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
  if (from !== 'url' && !hero) history.replaceState(null, '', id ? `#${id}` : location.pathname);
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
  const id = location.hash.slice(1);
  if (byId.has(id)) select(id, 'url');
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

function measure() {
  if (!stage) return;
  const column = tall() ? Math.min(150, canvas.clientWidth * 0.33) : 24;
  // On a phone held sideways height is scarce, so the object may rise beside the title.
  const short = canvas.clientHeight < 420 && canvas.clientWidth > canvas.clientHeight;
  const next = {
    top: short ? 16 : plate.offsetHeight + (tall() ? 20 : 44),
    right: column,
    bottom: dock.offsetHeight + (tall() || short ? 12 : 48),
    left: tall() ? 64 : 92,
  };
  if (JSON.stringify(next) !== JSON.stringify(stage.insets)) {
    stage.insets = next;
    stage.resize();
  }
}

function annotate() {
  if (!stage) return;
  const open = mode === 'unfold' && stage.exploded > 0.35 && !selected;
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
    left: 60,
    right: w - 12,
    top: column ? top + 4 : top - 22,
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
  const abort = new AbortController();
  const { signal } = abort;
  (async () => {
    try {
      const [{ Stage }, { default: build }] = await Promise.all([
        import('../engine/stage'),
        geometries[`../exhibits/${exhibit.slug}/geometry.ts`](),
      ]);
      const model = await build();
      if (gone) return;
      stage = new Stage(canvas, exhibit, model, {
        reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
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
      });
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
    explode = hero ? 0.62 : 0;
    stage.intro(explode);
    readHash();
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

{#snippet tree(list: Component[])}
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

<div class={['exhibit', { hero, wide: !reading, chosen: part }]} data-status={status} data-mode={mode}>
  <section class="stage" aria-label="{exhibit.title}, interactive model">
    <!-- svelte-ignore a11y_no_interactive_element_to_noninteractive_role -->
    <canvas
      bind:this={canvas}
      tabindex="0"
      role="application"
      aria-label="{exhibit.title} in three dimensions. Arrow keys turn it, plus and minus zoom, zero resets the view."
      onkeydown={onCanvasKey}
    ></canvas>

    <img
      class="poster"
      src="/thumbs/{exhibit.slug}-open.webp"
      alt="The parts of a {exhibit.title.toLowerCase()}, drawn apart"
      width="960"
      height="720"
    />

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
      {#if hero}
        <h1>The world, disassembled</h1>
        <p class="note">Now open: <a href="/objects/{exhibit.slug}">{exhibit.title}</a></p>
      {:else}
        <h1>{exhibit.title}</h1>
        <p class="note"><a href="/collections?category={encodeURIComponent(exhibit.category)}">{exhibit.category}</a></p>
      {/if}
    </div>

    {#if status === 'failed'}
      <p class="failed note">
        {#if lost}
          The browser stopped drawing the interactive model. Every part is still described
          {hero ? 'on the exhibit page' : 'in the text'}. To bring the model back, reload the page.
        {:else}
          The interactive model needs WebGL, which this browser has turned off or does not support. Every part is still
          described {hero ? 'on the exhibit page' : 'in the text'}. To see the model, turn on hardware acceleration or
          try another browser.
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
    </div>

    <div class="dock" bind:this={dock}>
      {#if hero && part}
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
        <div class="modes" role="group" aria-label="Ways to look">
          {#each exhibit.modes as m (m)}
            <button type="button" aria-pressed={mode === m} onclick={() => setMode(m)}>{MODE_NAMES[m]}</button>
          {/each}
        </div>
      {/if}

      <div class="scrub">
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
        {:else}
          <span class="act still">Cut depth</span>
        {/if}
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
      </div>
    </div>

    {#if !hero}
      <button type="button" class="fold" aria-expanded={reading} aria-controls="reading" onclick={() => (reading = !reading)}>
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
            <details open={i === 1}>
              <summary>{title}</summary>
              <p>{@render prose(exhibit.overview[key])}</p>
            </details>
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
            <button type="button" class="act" aria-pressed={isolated} onclick={toggleIsolate}>Isolate</button>
          </div>
          <p class="lead">{@render prose(c.summary)}</p>

          <h3>What it does</h3>
          <p>{@render prose(c.purpose)}</p>
          {#if children(c.id).length}
            <h3>Made up of</h3>
            <nav class="tree" aria-label="Parts of the {c.name.toLowerCase()}">{@render tree(children(c.id))}</nav>
          {/if}
          <h3>Why it is this way</h3>
          <p>{@render prose(c.rationale)}</p>

          <div class="depths">
            <details>
              <summary>Material</summary>
              <p>{@render prose(c.material)}</p>
            </details>
            <details>
              <summary>How it is made</summary>
              <p>{@render prose(c.process)}</p>
            </details>
            <details>
              <summary>How it fails</summary>
              <p>{@render prose(c.failure)}</p>
            </details>
          </div>

          <h3>Works with</h3>
          <ul class="relations">
            {#each c.relations as r (r.to)}
              <li>
                <a href="#{r.to}" onclick={(e) => follow(e, r.to)}>{byId.get(r.to)?.name}</a>
                <span>{r.how}</span>
              </li>
            {/each}
          </ul>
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
    grid-template-columns: minmax(0, 1fr) clamp(20rem, 29vw, 27rem);
    height: calc(100svh - var(--bar));
    min-height: 30rem;
  }
  .hero,
  .wide {
    grid-template-columns: minmax(0, 1fr);
  }
  /* The collection shows its first line below the fold. */
  .hero {
    height: calc(100svh - var(--bar) - 5rem);
  }
  .wide .inspector {
    display: none;
  }
  .stage {
    position: relative;
    min-width: 0;
    overflow: hidden;
    background: var(--paper);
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
  .hero canvas {
    touch-action: pan-y;
  }

  /* Without the model, a still of it. */
  .poster {
    position: absolute;
    inset: 4rem 0 0;
    width: 100%;
    height: calc(100% - 4rem);
    object-fit: contain;
  }
  :global(.js) [data-status='loading'] .poster,
  [data-status='ready'] .poster {
    display: none;
  }
  .failed {
    position: absolute;
    inset: auto var(--edge) var(--s5);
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
    font-stretch: 86%;
    line-height: 1.35;
    white-space: nowrap;
    /* A mapmaker's halo: another label's leader stops short of the letters. */
    text-shadow: 0 0 2px var(--paper), 0 0 2px var(--paper), 0 0 3px var(--paper), 0 0 3px var(--paper), 0 0 4px var(--paper);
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
    padding: var(--s3) var(--edge) 0;
    pointer-events: none;
  }
  .plate a {
    pointer-events: auto;
    display: inline-block;
    padding-block: var(--s1);
  }
  .plate .note {
    margin-top: var(--s1);
  }

  .tools {
    position: absolute;
    left: calc(var(--edge) - 0.75rem);
    top: 50%;
    transform: translateY(-50%);
    display: grid;
  }
  .tools button {
    width: var(--tap);
    height: var(--tap);
    display: grid;
    place-items: center;
    color: var(--ink-2);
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

  /* One control, always in the same place. */
  .dock {
    position: absolute;
    left: 50%;
    bottom: 0;
    width: min(100%, 38rem);
    padding: 0 var(--edge) max(var(--s4), env(safe-area-inset-bottom));
    transform: translateX(-50%);
    display: grid;
    gap: var(--s2);
    justify-items: center;
  }
  .caption {
    max-width: 33rem;
    font-size: 0.9375rem;
    line-height: 1.42;
    text-align: center;
    text-wrap: balance;
    margin-bottom: var(--s1);
  }
  .caption strong {
    font-weight: 600;
  }
  .modes {
    display: flex;
    padding: 3px;
    border-radius: var(--r-outer);
    background: color-mix(in srgb, #3a3128 8.5%, var(--paper));
  }
  .modes button {
    min-height: 2.375rem;
    padding: 0 var(--s4);
    border-radius: var(--r-inner);
    font-size: 0.9375rem;
    color: var(--ink-2);
    position: relative;
    transition:
      background-color var(--quick) ease,
      color var(--quick) ease;
  }
  /* The visible control is compact, the target is not. */
  .modes button::after {
    content: '';
    position: absolute;
    inset: -6px 0;
  }
  .modes button[aria-pressed='true'] {
    background: var(--sheet);
    color: var(--ink);
    box-shadow: var(--lift);
  }
  .scrub {
    display: grid;
    grid-template-columns: 6.75rem minmax(0, 1fr);
    align-items: center;
    gap: var(--s3);
    width: 100%;
  }
  .act {
    min-height: var(--tap);
    font-size: 0.9375rem;
    font-weight: 550;
    text-align: left;
    color: var(--accent);
    transition: transform var(--quick) var(--ease-out);
  }
  button.act:active {
    transform: scale(0.97);
  }
  .act.still {
    display: flex;
    align-items: center;
    color: var(--ink-2);
    font-weight: 400;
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
    top: var(--s2);
    right: var(--s4);
    min-height: var(--tap);
    font-size: var(--t-note);
    font-stretch: 88%;
    color: var(--ink-2);
  }

  /* Reading */
  .inspector {
    overflow-y: auto;
    overscroll-behavior: contain;
    padding: var(--s5) var(--s5) var(--s7);
    background: var(--sheet);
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
  .heading .act[aria-pressed='true'] {
    text-decoration: underline;
    text-underline-offset: 0.3em;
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
    border-top: 1px solid var(--ink);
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
    box-shadow: -10px 0 0 var(--sheet), -12px 0 0 var(--accent);
  }

  @media (hover: hover) and (pointer: fine) {
    .tools button:hover,
    .modes button:hover,
    .fold:hover {
      color: var(--ink);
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
    }
    .stage {
      position: sticky;
      top: 0;
      z-index: 4;
      height: 60svh;
      min-height: 20rem;
      border-bottom: 1px solid var(--rule);
    }
    .hero .stage {
      position: relative;
      height: calc(100svh - var(--bar) - 2rem);
      border: 0;
    }
    .inspector {
      overflow: visible;
      padding-inline: max(var(--edge), 50% - 21rem);
    }
    .plate {
      padding-top: 0;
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
      padding-bottom: var(--s2);
      gap: 0;
    }
    .caption {
      font-size: 0.875rem;
      line-height: 1.35;
    }
    .tools {
      left: calc(var(--edge) - 0.875rem);
      top: 46%;
    }
    .tools button {
      height: 2.5rem;
    }
  }
  /* Short and wide: keep the canvas tall by tightening what sits on it. */
  @media (max-height: 520px) and (min-width: 600px) {
    .exhibit {
      height: calc(100svh - var(--bar));
      min-height: 17rem;
      grid-template-columns: minmax(0, 1fr) minmax(16rem, 38%);
    }
    .hero {
      grid-template-columns: minmax(0, 1fr);
    }
    .plate {
      padding-top: 0;
    }
    .dock {
      gap: 0;
      padding-bottom: var(--s1);
    }
    .tools button {
      height: 2.25rem;
    }
    .caption {
      font-size: 0.8125rem;
    }
  }
</style>
