import { surface } from '../../engine/sculpt';
import { SOLIDS } from './solids';

/** Is sent the name of a solid, and answers with its surface. */
self.onmessage = ({ data }: MessageEvent<keyof typeof SOLIDS>) => {
  const made = surface(...SOLIDS[data]);
  self.postMessage(made, { transfer: [made.position.buffer, made.normal.buffer, made.index.buffer] });
};
