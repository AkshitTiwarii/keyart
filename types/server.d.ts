import type { KeyartOptions } from './index.js';
import type { IncomingMessage, ServerResponse } from 'node:http';
export interface HandlerOptions {
  /** Cover options used when the address does not set them. */
  defaults?: KeyartOptions;
  /** Seconds a cover may be cached. The default is one year. */
  maxAge?: number;
  maxNameLength?: number;
  maxTextLength?: number;
}
export type Handler = (request: Request) => Promise<Response>;
/** Returns a handler for /<name>.svg and /<name>.png with the options as query parameters. */
export function createHandler(options?: HandlerOptions): Handler;
/** Adapts the handler for http.createServer. */
export function toNodeListener(handler: Handler): (req: IncomingMessage, res: ServerResponse) => Promise<void>;
/** Turns an SVG string into PNG bytes. It needs the optional package @resvg/resvg-js. */
export function toPng(svg: string, options?: { width?: number }): Promise<Uint8Array>;
