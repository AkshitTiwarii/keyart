// The image link as a Vercel function. vercel.json sends every path here.
import { createHandler, toNodeListener } from '../src/server.js';

export default toNodeListener(createHandler());
