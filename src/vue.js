/*! @akshittiwari/keyart v0.1.1 | MIT License | https://akshittiwari.cv */
// Keyart for Vue 3.
//
//   import { Keyart } from '@akshittiwari/keyart/vue';
//   <Keyart name="My Project" size="banner" class="cover" />
//
// Renders an <img> by default and an inline <svg> with the `inline` prop.
// Class, style and other attributes fall through to that element.
import { defineComponent, h, computed } from 'vue';
import { cover, pickOptions } from './cover.js';

const text = { type: String, default: undefined };
const number = { type: [Number, String], default: undefined };
// Without an explicit default, Vue turns a missing boolean prop into false,
// which would switch off the grain and the text.
const flag = { type: Boolean, default: undefined };

const FIT = 'max-width:100%;height:auto';

export const Keyart = defineComponent({
  name: 'Keyart',
  props: {
    name: { type: String, default: '' },
    variant: text,
    palette: { type: [String, Array, Object], default: undefined },
    size: { type: [String, Array], default: undefined },
    width: number,
    height: number,
    title: text,
    subtitle: text,
    kicker: text,
    layout: text,
    font: text,
    remix: number,
    animate: flag,
    grain: flag,
    text: flag,
    caps: flag,
    radius: number,
    inline: { type: Boolean, default: false },
    alt: text,
  },
  setup(props) {
    const out = computed(() => cover(props.name, pickOptions(props)));
    return () => {
      const c = out.value;
      const label = props.alt ?? c.label;
      if (props.inline) {
        return h('svg', {
          xmlns: 'http://www.w3.org/2000/svg',
          viewBox: `0 0 ${c.width} ${c.height}`,
          width: c.width,
          height: c.height,
          role: 'img',
          'aria-label': label,
          style: FIT,
          innerHTML: c.inner,
        });
      }
      return h('img', { src: c.src, alt: label, width: c.width, height: c.height, style: FIT });
    };
  },
});

export default Keyart;
