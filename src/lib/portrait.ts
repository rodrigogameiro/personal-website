/**
 * Build-time portrait images, made from src/assets/headshot.jpg with sharp.
 *
 * - Plain crops in the aspect ratios Google recommends for structured-data
 *   images (1:1, 4:3, 16:9), served from /images/rodrigo-gameiro-<ratio>.jpg.
 * - A link-preview card (/og.jpg): the portrait centered on the background of
 *   the light theme. No text is drawn: social cards show the page title anyway.
 *
 * Crops are never upscaled, so a higher-resolution source photo improves every
 * output automatically. sharp writes no metadata (EXIF, GPS) to the outputs.
 */
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import sharp from 'sharp';

const SOURCE = resolve(process.cwd(), 'src/assets/headshot.jpg');
const STYLES = resolve(process.cwd(), 'src/styles/global.css');

/**
 * Height of the eyes in the source photo, as a fraction of its height. Crops
 * place the eyes 40% of the way down, the usual portrait framing. Adjust this
 * when the photo changes.
 */
const EYE_LINE = 0.36;

export const portraitRatios = {
  '1x1': [1, 1],
  '4x3': [4, 3],
  '16x9': [16, 9],
} as const;

export type PortraitRatio = keyof typeof portraitRatios;

export const portraitPath = (ratio: PortraitRatio) => `/images/rodrigo-gameiro-${ratio}.jpg`;

async function loadSource() {
  const data = await readFile(SOURCE);
  const { width = 0, height = 0 } = await sharp(data).metadata();
  return { data, width, height };
}

/** Largest crop of the given ratio that fits the source, framed on the eyes. */
function cropBox(sourceWidth: number, sourceHeight: number, ratio: PortraitRatio) {
  const [rw, rh] = portraitRatios[ratio];
  let width = sourceWidth;
  let height = Math.round((sourceWidth * rh) / rw);
  if (height > sourceHeight) {
    height = sourceHeight;
    width = Math.round((sourceHeight * rw) / rh);
  }
  const top = Math.round(EYE_LINE * sourceHeight - 0.4 * height);
  return {
    left: Math.round((sourceWidth - width) / 2),
    top: Math.max(0, Math.min(sourceHeight - height, top)),
    width,
    height,
  };
}

/** Pixel size of a crop, for width/height in structured data. */
export async function portraitSize(ratio: PortraitRatio) {
  const { width, height } = await loadSource();
  const box = cropBox(width, height, ratio);
  return { width: box.width, height: box.height };
}

/** Plain crop of the portrait (JPEG). */
export async function croppedPortrait(ratio: PortraitRatio): Promise<Buffer> {
  const { data, width, height } = await loadSource();
  return sharp(data)
    .extract(cropBox(width, height, ratio))
    .jpeg({ quality: 88, mozjpeg: true })
    .toBuffer();
}

/**
 * The light theme's value of a color token in global.css, which must be an oklch()
 * color inside light-dark(). In sRGB, because sharp draws oklch() in an SVG as black.
 */
export function lightColor(css: string, token: string) {
  const value = new RegExp(`${token}:\\s*light-dark\\(\\s*oklch\\(([^)]+)\\)`).exec(css)?.[1];
  if (!value) throw new Error(`global.css has no light oklch() color named ${token}`);
  const [lightness = 0, chroma = 0, hue = 0, opacity = 1] = value.split(/[\s/]+/).map(Number);
  const a = chroma * Math.cos((hue * Math.PI) / 180);
  const b = chroma * Math.sin((hue * Math.PI) / 180);
  // OKLab to linear sRGB: https://bottosson.github.io/posts/oklab/
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const rgb = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((linear) => {
    const encoded = linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055;
    return Math.round(255 * Math.min(1, Math.max(0, encoded)));
  });
  return { rgb, opacity };
}

/** A light of .ambient in global.css: offsets, and how much of the light is left there. */
const fade = [
  [0, 1],
  [0.2, 0.6],
  [0.4, 0.28],
  [0.6, 0.08],
  [0.8, 0],
] as const;

function light(id: string, { rgb, opacity }: ReturnType<typeof lightColor>, transform: string) {
  const stops = fade.map(
    ([offset, left]) =>
      `<stop offset="${offset}" stop-color="rgb(${rgb.join()})" stop-opacity="${opacity * left}"/>`,
  );
  return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="${transform}">${stops.join('')}</radialGradient>`;
}

/** The background of the light theme: .ambient in global.css, with 1rem = 16px. */
async function background(width: number, height: number): Promise<Buffer> {
  const css = await readFile(STYLES, 'utf8');
  const paper = `rgb(${lightColor(css, '--bg').rgb.join()})`;
  const blue = `translate(${0.08 * width} ${-0.12 * height}) scale(896 544)`;
  const violet = `translate(${0.92 * width} ${-0.06 * height}) scale(768 480)`;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
  <defs>
    ${light('blue', lightColor(css, '--aurora-1'), blue)}
    ${light('violet', lightColor(css, '--aurora-2'), violet)}
  </defs>
  <rect width="100%" height="100%" fill="${paper}"/>
  <rect width="100%" height="100%" fill="url(#violet)"/>
  <rect width="100%" height="100%" fill="url(#blue)"/>
</svg>`);
}

/** The portrait as a circle, centered on the background of the page (JPEG). */
export async function portraitCard(width: number, height: number): Promise<Buffer> {
  const source = await loadSource();
  const square = cropBox(source.width, source.height, '1x1');
  // Never upscale beyond the source.
  const d = Math.min(square.width, Math.round(height * 0.66));
  const circle = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${d}" height="${d}"><circle cx="50%" cy="50%" r="50%"/></svg>`,
  );
  const face = await sharp(source.data)
    .extract(square)
    .resize(d, d)
    .composite([{ input: circle, blend: 'dest-in' }])
    .png()
    .toBuffer();

  return sharp(await background(width, height))
    .composite([{ input: face }])
    .jpeg({ quality: 86, mozjpeg: true })
    .toBuffer();
}
