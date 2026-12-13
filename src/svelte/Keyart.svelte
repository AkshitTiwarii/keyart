<script>
  // Keyart for Svelte 4 and 5.
  //
  //   import { Keyart } from '@akshittiwari/keyart/svelte';
  //   <Keyart name="My Project" size="banner" class="cover" />
  //
  // Renders an <img> by default and an inline <svg> with the `inline` prop.
  import { cover, pickOptions } from '../cover.js';

  export let name = '';
  export let variant = undefined;
  export let palette = undefined;
  export let size = undefined;
  export let width = undefined;
  export let height = undefined;
  export let title = undefined;
  export let subtitle = undefined;
  export let kicker = undefined;
  export let layout = undefined;
  export let font = undefined;
  export let remix = undefined;
  export let animate = undefined;
  export let grain = undefined;
  export let text = undefined;
  export let caps = undefined;
  export let radius = undefined;
  export let inline = false;
  export let alt = undefined;

  $: c = cover(name, pickOptions({ variant, palette, size, width, height, title, subtitle, kicker, layout, font, remix, animate, grain, text, caps, radius }));
  $: label = alt ?? c.label;
</script>

{#if inline}
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {c.width} {c.height}" width={c.width} height={c.height} role="img" aria-label={label} style="max-width:100%;height:auto" {...$$restProps}>{@html c.inner}</svg>
{:else}
  <img src={c.src} alt={label} width={c.width} height={c.height} style="max-width:100%;height:auto" {...$$restProps} />
{/if}
