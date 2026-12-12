import type * as React from 'react';
import type { KeyartOptions } from './index.js';
export interface KeyartProps extends KeyartOptions {
  /** The name the cover is drawn from. */
  name: string;
  /** Render an inline svg element instead of an img. */
  inline?: boolean;
  /** Alternative text. It is the title when left out. */
  alt?: string;
}
export const Keyart: React.ForwardRefExoticComponent<KeyartProps & Omit<React.ImgHTMLAttributes<HTMLImageElement>, keyof KeyartProps | 'src'> & React.RefAttributes<HTMLImageElement | SVGSVGElement>>;
export default Keyart;
