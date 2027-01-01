import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

const root = process.cwd();
const rawBrand = path.join(root, 'raw-assets', 'brand');
const rawShots = path.join(root, 'raw-assets', 'screenshots');
const outBrand = path.join(root, 'public', 'brand');
const outShots = path.join(root, 'public', 'screenshots');

await fs.mkdir(outBrand, { recursive: true });
await fs.mkdir(outShots, { recursive: true });

// 1. Optimize app icon into multiple sizes + favicons
const iconSrc = path.join(rawBrand, 'SideClick-AppIcon-1024.png');
await sharp(iconSrc).resize(128, 128).webp({ quality: 92 }).toFile(path.join(outBrand, 'app-icon-128.webp'));
await sharp(iconSrc).resize(256, 256).webp({ quality: 92 }).toFile(path.join(outBrand, 'app-icon-256.webp'));
await sharp(iconSrc).resize(512, 512).webp({ quality: 92 }).toFile(path.join(outBrand, 'app-icon-512.webp'));
await sharp(iconSrc).resize(32, 32).png().toFile(path.join(root, 'public', 'favicon.png'));
await sharp(iconSrc).resize(180, 180).png().toFile(path.join(root, 'public', 'apple-touch-icon.png'));

// 2. Optimize wordmarks (trim extra whitespace gently if transparent, preserve aspect ratio)
for (const [srcName, outName] of [
  ['SideClick-wordmark-for-dark-bg.png', 'wordmark-dark.webp'],
  ['SideClick-wordmark-for-light-bg.png', 'wordmark-light.webp'],
]) {
  const src = path.join(rawBrand, srcName);
  const meta = await sharp(src).metadata();
  await sharp(src)
    .resize({ width: Math.min(meta.width ?? 640, 640), withoutEnlargement: true })
    .webp({ quality: 94, alphaQuality: 96 })
    .toFile(path.join(outBrand, outName));
}

// 3. Optimize all 11 screenshots to WebP (max width 1400px)
const shotFiles = (await fs.readdir(rawShots)).filter((f) => f.endsWith('.png')).sort();
for (const file of shotFiles) {
  const src = path.join(rawShots, file);
  const out = path.join(outShots, file.replace(/\.png$/, '.webp'));
  await sharp(src)
    .resize({ width: 1400, withoutEnlargement: true })
    .webp({ quality: 84 })
    .toFile(out);
}

// 4. Generate 1200x630 Open Graph social card with official SideClick AppIcon
const iconForOg = await sharp(iconSrc)
  .resize(260, 260)
  .png()
  .toBuffer();

const ogSvg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="glow1" cx="22%" cy="28%" r="55%">
      <stop offset="0%" stop-color="#6D4AFF" stop-opacity="0.46"/>
      <stop offset="100%" stop-color="#111216" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow2" cx="84%" cy="74%" r="48%">
      <stop offset="0%" stop-color="#4ADE80" stop-opacity="0.16"/>
      <stop offset="100%" stop-color="#111216" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow3" cx="68%" cy="18%" r="40%">
      <stop offset="0%" stop-color="#C8C0FF" stop-opacity="0.22"/>
      <stop offset="100%" stop-color="#111216" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1200" height="630" fill="#111216"/>
  <rect width="1200" height="630" fill="url(#glow1)"/>
  <rect width="1200" height="630" fill="url(#glow2)"/>
  <rect width="1200" height="630" fill="url(#glow3)"/>
  <rect x="28" y="28" width="1144" height="574" rx="34" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="1.5"/>

  <rect x="82" y="132" width="236" height="38" rx="19" fill="rgba(139,110,255,0.16)" stroke="rgba(200,192,255,0.35)" stroke-width="1"/>
  <circle cx="104" cy="151" r="5" fill="#4ADE80"/>
  <text x="119" y="156" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="14" font-weight="600" fill="#C8C0FF" letter-spacing="1.2">FREE · MIT · MACOS 13+</text>

  <text x="80" y="268" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif" font-size="88" font-weight="700" fill="#F2F3F7" letter-spacing="-3.5">SideClick</text>
  <text x="82" y="330" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif" font-size="30" font-weight="500" fill="rgba(242,243,247,0.78)" letter-spacing="-0.6">All-in-One Native macOS</text>
  <text x="82" y="370" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif" font-size="30" font-weight="500" fill="#C8C0FF" letter-spacing="-0.6">Productivity Suite.</text>

  <text x="82" y="438" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif" font-size="20" fill="rgba(242,243,247,0.58)">11 Workspaces  ·  120 Hz Scroll  ·  Window Manager  ·  Cmd+Tab  ·  App Wheel</text>
  <text x="82" y="468" font-family="-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Segoe UI', sans-serif" font-size="20" fill="rgba(242,243,247,0.58)">100% Local Processing  ·  Zero Telemetry  ·  Apple Silicon</text>

  <rect x="82" y="510" width="218" height="44" rx="22" fill="#4ADE80" stroke="#0A0A0A" stroke-width="2"/>
  <text x="191" y="538" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="15" font-weight="700" fill="#0A0A0A">100% OPEN SOURCE</text>
</svg>
`;

await sharp(Buffer.from(ogSvg))
  .composite([{ input: iconForOg, left: 840, top: 185 }])
  .png({ compressionLevel: 9 })
  .toFile(path.join(root, 'public', 'og-image.png'));

console.log(`Optimized brand icons, wordmarks, ${shotFiles.length} screenshots, and og-image.png`);
