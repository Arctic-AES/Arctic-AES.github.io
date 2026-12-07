export const TEXT_PREVIEW_LIMIT = 200 * 1024;
export const IMAGE_PREVIEW_LIMIT = 20 * 1024 * 1024;

const textExtensions = new Set(['txt','csv','tsv','log','json','jsonl','md','py','m','js','ts','jsx','tsx','c','cpp','cc','h','hpp','sh','bash','yml','yaml','toml','ini','cfg','conf','xml','tex','rst','out','dat']);
const imageExtensions = new Set(['png','jpg','jpeg','webp','gif','avif']);
const blockedExtensions = new Set(['html','htm','xhtml','svg','svgz','pdf']);
const imageTypes = new Set(['image/png','image/jpeg','image/webp','image/gif','image/avif']);

export function filePreviewKind(file) {
  if (!file?.local || !(file.blob instanceof Blob)) return null;
  const extension = String(file.name || '').split('.').pop().toLowerCase();
  const type = String(file.type || file.blob.type || '').split(';')[0].toLowerCase();
  if (blockedExtensions.has(extension) || ['text/html','application/xhtml+xml','image/svg+xml','application/pdf'].includes(type)) return null;
  if (imageExtensions.has(extension) || imageTypes.has(type)) return 'image';
  if (textExtensions.has(extension) || type === 'text/plain' || type === 'text/csv' || type === 'application/json') return 'text';
  return null;
}

function rasterMime(bytes) {
  const ascii = (start, end) => String.fromCharCode(...bytes.slice(start, end));
  if (bytes.length >= 8 && bytes[0] === 137 && ascii(1,4) === 'PNG' && bytes[4] === 13 && bytes[5] === 10 && bytes[6] === 26 && bytes[7] === 10) return 'image/png';
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255) return 'image/jpeg';
  if (['GIF87a','GIF89a'].includes(ascii(0,6))) return 'image/gif';
  if (ascii(0,4) === 'RIFF' && ascii(8,12) === 'WEBP') return 'image/webp';
  if (ascii(4,8) === 'ftyp' && ['avif','avis'].includes(ascii(8,12))) return 'image/avif';
  return null;
}

export async function readFilePreview(file) {
  const kind = filePreviewKind(file);
  if (!kind) throw new Error('This format is available as a download. Choose a supported image or text file to preview.');
  const blob = file.blob;
  if (kind === 'image') {
    if (blob.size > IMAGE_PREVIEW_LIMIT) throw new Error('This image is larger than the 20 MB preview limit. Download the original to view it.');
    const mime = rasterMime(new Uint8Array(await blob.slice(0,32).arrayBuffer()));
    if (!mime) throw new Error('This file is not a recognized PNG, JPEG, WebP, GIF, or AVIF image. Download the original instead.');
    return { kind, blob: new Blob([blob], {type:mime}), totalBytes:blob.size };
  }
  const bytes = new Uint8Array(await blob.slice(0,TEXT_PREVIEW_LIMIT).arrayBuffer());
  const controls = bytes.reduce((count, byte) => count + (byte < 32 && ![9,10,13].includes(byte) ? 1 : 0), 0);
  if (bytes.includes(0) || controls > bytes.length * .02) throw new Error('This file appears to contain binary data. Download the original to inspect it.');
  const truncated = blob.size > TEXT_PREVIEW_LIMIT;
  const text = new TextDecoder('utf-8').decode(bytes, {stream:truncated});
  return { kind, text, truncated, bytesRead:bytes.length, totalBytes:blob.size };
}
