import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';

const archive = new URL('../assets/lunar-rover-wheel-assembly.glb.gz', import.meta.url);
const model = new URL('../public/projects/lunar-rover/lunar-rover-wheel-assembly.glb', import.meta.url);
writeFileSync(model, gunzipSync(readFileSync(archive)));
