import type { SvelteComponent } from 'svelte';
import type { KeyartOptions } from './index.js';
export interface KeyartProps extends KeyartOptions {
  /** The name the cover is drawn from. */
  name: string;
  /** Render an inline svg element instead of an img. */
  inline?: boolean;
  /** Alternative text. It is the title when left out. */
  alt?: string;
}
export class Keyart extends SvelteComponent<KeyartProps & Record<string, unknown>> {}
export default Keyart;
