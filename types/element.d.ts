import type { KeyartOptions } from './index.js';
export class KeyArtElement extends HTMLElement {
  /** The options that the attributes describe right now. */
  readonly options: KeyartOptions;
  /** The SVG string of the cover. */
  readonly svg: string;
  render(): void;
}
export default KeyArtElement;
declare global { interface HTMLElementTagNameMap { 'key-art': KeyArtElement; } }
