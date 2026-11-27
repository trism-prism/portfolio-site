import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

// The browser-tab icons, from the mark (round 53: "TM" in holographic foil
// with the sword's colours on the mascot's plum tile). tools/brand/mark.py
// draws public/favicon_io/mark.svg from Young Serif's outlines; this renders
// it to the PNG and ICO sizes. The app icons (apple-touch, android-chrome)
// are the avatar, cut by tools/brand/avatar.py: never written here.
const output = new URL("../public/favicon_io/", import.meta.url);
const mark = await readFile(new URL("mark.svg", output));

// Rendered large and scaled down, so the gradients and curves stay smooth.
const render = (size) =>
   sharp(mark, { density: 72 * 8 })
      .resize(size, size)
      .png()
      .toBuffer();

await Promise.all(
   [
      ["favicon-16x16.png", 16],
      ["favicon-32x32.png", 32],
   ].map(async ([name, size]) =>
      writeFile(new URL(name, output), await render(size)),
   ),
);

// ICO supports PNG payloads. Keep 16/32/48px entries for older browser shells.
const sizes = [16, 32, 48];
const images = await Promise.all(sizes.map(render));
const header = Buffer.alloc(6 + sizes.length * 16);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(sizes.length, 4);
let offset = header.length;
images.forEach((image, index) => {
   const entry = 6 + index * 16;
   header[entry] = sizes[index];
   header[entry + 1] = sizes[index];
   header.writeUInt16LE(1, entry + 4);
   header.writeUInt16LE(32, entry + 6);
   header.writeUInt32LE(image.length, entry + 8);
   header.writeUInt32LE(offset, entry + 12);
   offset += image.length;
});
await writeFile(
   new URL("../public/favicon.ico", import.meta.url),
   Buffer.concat([header, ...images]),
);
console.log("Generated the tab icons from the mark.");
