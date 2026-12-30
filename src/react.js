/*! @akshittiwari/keyart v0.1.1 | MIT License | https://akshittiwari.cv */
// Keyart for React.
//
//   import { Keyart } from '@akshittiwari/keyart/react';
//   <Keyart name="My Project" size="banner" className="cover" />
//
// Renders an <img> by default and an inline <svg> with the `inline` prop.
// It uses no hooks, so it also works in server components and during
// server rendering. Drawing is memoised on the option values.
import { createElement, forwardRef } from 'react';
import { cover, OPTION_KEYS } from './cover.js';

const FIT = { maxWidth: '100%', height: 'auto' };

export const Keyart = forwardRef(function Keyart(props, ref) {
  const { name, inline, alt, style, ...rest } = props;
  const options = {};
  for (const k of OPTION_KEYS) {
    if (rest[k] != null) options[k] = rest[k];
    delete rest[k];
  }
  const out = cover(name, options);
  const label = alt ?? out.label;
  const shared = { ...rest, ref, width: out.width, height: out.height, style: { ...FIT, ...style } };
  if (inline) {
    return createElement('svg', {
      xmlns: 'http://www.w3.org/2000/svg',
      viewBox: `0 0 ${out.width} ${out.height}`,
      role: 'img',
      'aria-label': label,
      ...shared,
      dangerouslySetInnerHTML: { __html: out.inner },
    });
  }
  return createElement('img', { alt: label, ...shared, src: out.src });
});

Keyart.displayName = 'Keyart';

export default Keyart;
