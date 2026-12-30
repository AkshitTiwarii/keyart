/*! @akshittiwari/keyart v0.1.1 | MIT License | https://akshittiwari.cv */
// The <key-art> custom element.
//
//   <script type="module">import '@akshittiwari/keyart/element';</script>
//   <key-art name="My Project" size="banner"></key-art>
//
// Every option is an attribute. The cover is drawn into a shadow root, takes
// the width of its container and keeps its own aspect ratio. Importing this
// file on a server is safe: the element is only defined where a browser is.
import { cover, OPTION_KEYS } from './cover.js';

const FLAGS = ['animate', 'grain', 'text', 'caps'];
const ATTRS = ['name', 'alt', ...OPTION_KEYS];
const Base = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

export class KeyArtElement extends Base {
  static get observedAttributes() { return ATTRS; }

  connectedCallback() {
    if (!this.shadowRoot) this.attachShadow({ mode: 'open' });
    this.render();
  }

  attributeChangedCallback(_, before, after) {
    if (before !== after && this.shadowRoot) this.render();
  }

  // The options that the attributes describe right now.
  get options() {
    const o = {};
    for (const k of OPTION_KEYS) {
      const v = this.getAttribute(k);
      if (v == null) continue;
      o[k] = FLAGS.includes(k) ? !(v === 'false' || v === '0' || v === 'no') : v;
    }
    return o;
  }

  // The SVG string of the cover, for saving or copying.
  get svg() { return cover(this.getAttribute('name') ?? '', this.options).svg; }

  render() {
    const c = cover(this.getAttribute('name') ?? '', this.options);
    const label = this.getAttribute('alt') ?? c.label;
    const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
    this.shadowRoot.innerHTML = `<style>:host{display:block;max-width:100%;aspect-ratio:${c.width}/${c.height}}:host([hidden]){display:none}svg{display:block;width:100%;height:100%}</style><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${c.width} ${c.height}" role="img" aria-label="${esc(label)}">${c.inner}</svg>`;
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('key-art')) customElements.define('key-art', KeyArtElement);

export default KeyArtElement;
