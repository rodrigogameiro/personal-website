import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { describe, test } from 'node:test';
import sharp from 'sharp';
import * as portrait from '../src/lib/portrait.ts';

describe('lightColor', () => {
  const css = `:root {
    --bg: light-dark(oklch(0.985 0.004 255), oklch(0.165 0.012 265));
    --aurora-2: light-dark(oklch(0.89 0.07 300 / 0.5), oklch(0.4 0.11 300 / 0.32));
    --tile: light-dark(#fff, oklch(1 0 0 / 0.06));
  }`;

  test('reads the light value of a token, in the sRGB color that browsers show', () => {
    assert.deepEqual(portrait.lightColor(css, '--bg'), { rgb: [248, 250, 253], opacity: 1 });
  });

  test('keeps the opacity', () => {
    const light = portrait.lightColor(css, '--aurora-2');
    assert.deepEqual(light, { rgb: [225, 209, 255], opacity: 0.5 });
  });

  test('stops the build if the token is missing or is written in another way', () => {
    assert.throws(() => portrait.lightColor(css, '--aurora-3'), /--aurora-3/);
    assert.throws(() => portrait.lightColor(css, '--tile'), /--tile/);
  });
});

describe('portraitCard', () => {
  test('shows the portrait on the background of the page, with nothing around it', async () => {
    const [width, height] = [1200, 630];
    const pixels = await sharp(await portrait.portraitCard(width, height))
      .raw()
      .toBuffer();
    const pixel = (x, y) => [...pixels.subarray((y * width + x) * 3, (y * width + x) * 3 + 3)];
    const css = await readFile('src/styles/global.css', 'utf8');
    const paper = portrait.lightColor(css, '--bg').rgb;

    // Beside and below the portrait, and in the lower corners. JPEG can be off by a little.
    const around = [
      [372, 315],
      [828, 315],
      [600, 543],
      [600, 620],
      [9, 620],
      [1190, 620],
    ];
    for (const [x, y] of around) {
      const difference = Math.max(...pixel(x, y).map((value, i) => Math.abs(value - paper[i])));
      assert.ok(difference <= 2, `${pixel(x, y)} at ${x}, ${y} is not the paper color ${paper}`);
    }
    // The blue light, top left, holds back red; the violet one, top right, holds back green.
    assert.ok(pixel(9, 9)[0] < paper[0] - 20);
    assert.ok(pixel(1190, 9)[1] < paper[1] - 8);
  });
});
