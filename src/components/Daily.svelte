<script lang="ts">
import { onMount, tick } from 'svelte';
import {
  clock,
  type Day,
  dayNumber,
  days,
  finish,
  load,
  message,
  puzzleFor,
  save,
  streakOn,
} from '../daily/daily';
import type { Shown } from '../exhibits/schema';
import Exhibit from './Exhibit.svelte';
import { send } from './share';

let root: HTMLElement;
let day = $state(0);
let saved = $state.raw<Day>();
let exhibit = $state.raw<Shown>();
let failed = $state(false);
let playing = $state(false);
let said = $state('');

const slug = $derived(day ? puzzleFor(day) : '');
const today = $derived(saved && saved.day >= day ? saved : undefined);
const streak = $derived(streakOn(saved, day));
const pieces = $derived(exhibit?.components.filter((c) => !c.parent).length);

async function fetchPuzzle() {
  const wanted = slug;
  failed = false;
  try {
    const res = await fetch(`/puzzles/${wanted}.json`);
    if (!res.ok) throw new Error(`${res.status}`);
    const found: Shown = await res.json();
    if (wanted === slug) exhibit = found;
  } catch {
    if (wanted === slug) failed = true;
  }
}

/** Another day may have begun while the page was away. A puzzle that was started stays. */
function look() {
  if (playing || document.hidden) return;
  saved = load();
  const now = dayNumber(new Date());
  if (now === day) return;
  day = now;
  exhibit = undefined;
  said = '';
  fetchPuzzle();
}

onMount(() => {
  look();
  // The drawing code is large, and reading the card takes longer than fetching it.
  import('../engine/stage').catch(() => {});
});

async function start() {
  playing = true;
  said = '';
  await tick();
  // The button that had the focus is gone.
  root.querySelector('canvas')?.focus({ preventScroll: true });
}

function onDone(seconds: number | undefined) {
  // Read again: it may have been finished in another tab.
  saved = finish(load(), day, seconds);
  save(saved);
}

async function share() {
  if (!today) return;
  const url = `${location.origin}/daily`;
  const text = message(today);
  said = await send({ text, url }, `${text}\n${url}`, {
    done: 'Result copied',
    failed: 'Your browser did not allow copying the result. Take a screenshot to share it.',
  });
}
</script>

<svelte:document onvisibilitychange={look} />

{#snippet result()}
  {#if today && exhibit}
    <div class="result">
      <p class="time">{today.seconds === undefined ? 'With help' : clock(today.seconds)}</p>
      <p>
        It was: <a href="/objects/{exhibit.slug}">{exhibit.title}</a><br />
        Streak: {days(today.streak)}. A new puzzle comes at midnight.
      </p>
      <button class="go" onclick={share}>Share result</button>
      <p class="said" role="status">{said}</p>
    </div>
  {/if}
{/snippet}

<div bind:this={root}>
  {#if playing && exhibit}
    <Exhibit {exhibit} hero daily={{ day, onDone, result }} />
  {:else}
    <section class="card" style:--tint={exhibit?.tint} aria-labelledby="today">
      <div class="head">
        <h1 id="today">Today's puzzle</h1>
        <p class="note">
          {#if day}No. {day}{#if pieces}, {pieces} pieces{/if}{#if streak && !today}. Streak: {days(streak)}{/if}{:else}One object a day{/if}
        </p>
      </div>
      <div class="picture">
        {#if slug}
          {#key slug}
            <img class={{ dark: !today }} src="/thumbs/{slug}{today ? '' : '-open'}.webp" alt={today ? '' : 'The shadow of the pieces'} />
          {/key}
        {/if}
      </div>
      <div class="dock">
        {#if failed}
          <p role="alert">Today's puzzle did not load. Check your connection, then try again.</p>
          <button class="go" onclick={fetchPuzzle}>Try again</button>
        {:else if today}
          {@render result()}
          <button class="again" disabled={!exhibit} onclick={start}>Play again</button>
        {:else}
          <p>Everybody gets the same object today. Drag its parts back together and find out what it is. The clock starts with you.</p>
          <button class="go" disabled={!exhibit} onclick={start}>Start</button>
        {/if}
      </div>
    </section>
  {/if}
</div>

<style>
  .card {
    position: relative;
    display: grid;
    grid-template-rows: auto minmax(0, 1fr) auto;
    gap: var(--s4);
    height: calc(100svh - var(--bar) - 7rem);
    min-height: 34rem;
    margin-inline: var(--gutter);
    padding: clamp(1rem, 0.5rem + 1.6vw, 2rem);
    border-radius: var(--r-panel);
    background: var(--tint);
    color: var(--on-tint, var(--ink));
    transition: background-color var(--long) ease;
  }
  h1 {
    font-size: clamp(2.25rem, 1.5rem + 3vw, 4.5rem);
    line-height: 1;
    letter-spacing: -0.03em;
  }
  .head .note {
    margin-top: var(--s2);
    font-size: 1rem;
    font-stretch: 100%;
    font-weight: 500;
    color: var(--on-tint, #45423b);
  }
  .picture {
    position: relative;
  }
  img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: contain;
    transition:
      opacity var(--long) var(--ease-out),
      transform var(--reveal) var(--ease-out);
    @starting-style {
      opacity: 0;
      transform: scale(0.95);
    }
  }
  .dark {
    filter: brightness(0);
    opacity: 0.85;
  }
  .dock {
    display: grid;
    gap: var(--s3);
    width: min(100%, 34rem);
    margin-inline: auto;
    padding: var(--s4);
    border-radius: var(--r-card);
    background: var(--paper);
    color: var(--ink);
    box-shadow: var(--float);
  }
  button {
    min-height: var(--tap);
    padding-inline: var(--s4);
    border-radius: var(--r-pill);
    font-weight: 700;
    transition:
      transform var(--quick) var(--ease-out),
      opacity var(--short) ease;
  }
  button:active {
    transform: scale(0.97);
  }
  button:disabled {
    opacity: 0.5;
  }
  .go {
    background: var(--loud);
    color: var(--on-dark);
  }
  .again {
    background: var(--sheet);
  }
  .result {
    display: grid;
    gap: var(--s2);
    padding: var(--s2);
    text-align: center;
    transition:
      opacity var(--short) var(--ease-out),
      transform var(--short) var(--ease-out);
    @starting-style {
      opacity: 0;
      transform: translateY(0.5rem);
    }
  }
  .time {
    font-size: 2.5rem;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.03em;
    font-variant-numeric: tabular-nums;
  }
  /* Out of the layout, but not hidden: a screen reader only announces a region that it already knew. */
  .said:empty {
    position: absolute;
  }
  @media (hover: hover) and (pointer: fine) {
    .go:hover:enabled {
      background: var(--loud-press);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    img,
    .result {
      transition-property: opacity;
      transform: none;
    }
  }
</style>
