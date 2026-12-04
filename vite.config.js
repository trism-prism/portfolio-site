import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parse, resolve } from "node:path";
import { copyFileSync, mkdirSync, readdirSync, writeFileSync } from "node:fs";
import { PRIVATE_DATA_FILES, contentDir } from "./scripts/lib/data-files.js";
import { buildMachineFiles } from "./scripts/machine-view.js";
import copyShell from "./src/data/copyShellPlugin.js";
import sectionPresence from "./src/data/sectionPresencePlugin.js";

// Publish data/*.json as static files (build/data/), so other tools can read the same
// source of truth at /data/<name>.json. contact.json is the one file left out
// of /data/ (PRIVATE_DATA_FILES). It is not secret: src/data/contact.ts bundles
// it into the app.
function publishData() {
   return {
      name: "publish-data",
      apply: "build",
      closeBundle() {
         const src = pathToFileURL(
            `${contentDir(fileURLToPath(new URL(".", import.meta.url)))}/`,
         );
         const out = new URL("./build/data/", import.meta.url);
         mkdirSync(out, { recursive: true });
         for (const file of readdirSync(src)) {
            const { name, ext } = parse(file);
            if (ext === ".json" && !PRIVATE_DATA_FILES.includes(name)) {
               copyFileSync(new URL(file, src), new URL(file, out));
            }
         }
      },
   };
}

// Machine view (llms.txt, index.md, rss.xml) generated from data/*.json. Written
// into build/ on build; in dev, served fresh per request so data edits show live.
const MACHINE_TYPES = new Map([
   ["llms.txt", "text/plain; charset=utf-8"],
   ["index.md", "text/markdown; charset=utf-8"],
   ["rss.xml", "application/rss+xml; charset=utf-8"],
]);
function machineView() {
   const root = fileURLToPath(new URL(".", import.meta.url));
   let config;
   return {
      name: "machine-view",
      configResolved(resolved) {
         config = resolved;
      },
      closeBundle() {
         if (config.command !== "build") return;
         const out = resolve(config.root, config.build.outDir);
         for (const [file, body] of buildMachineFiles(root)) {
            writeFileSync(resolve(out, file), body);
         }
      },
      configureServer(server) {
         // Registered directly (not a returned post hook) so it runs before
         // the SPA fallback rewrites these paths to index.html.
         server.middlewares.use((req, res, next) => {
            const path = req.url?.split("?")[0] ?? "";
            const file = path.slice(config.base.length);
            if (!path.startsWith(config.base) || !MACHINE_TYPES.has(file)) {
               return next();
            }
            res.setHeader("Content-Type", MACHINE_TYPES.get(file));
            res.end(buildMachineFiles(root).get(file));
         });
      },
   };
}

// Preload the two faces first paint needs: Young Serif sets the hero lockup
// and headings, and Atkinson Hyperlegible Next sets the reading body. Without
// this the latin files are found only once the CSS has parsed and the text is
// laid out. Build only: dev serves the fonts unhashed and needs no hint.
const PRELOAD_FONTS = [
   "young-serif-latin-400-normal.woff2",
   "atkinson-hyperlegible-next-latin-wght-normal.woff2",
];
function preloadFonts() {
   let base = "/";
   return {
      name: "preload-fonts",
      apply: "build",
      configResolved(resolved) {
         base = resolved.base;
      },
      transformIndexHtml(_html, { bundle = {} }) {
         const assets = Object.values(bundle).filter(
            (output) => output.type === "asset",
         );
         return PRELOAD_FONTS.map((name) => {
            const asset = assets.find((output) => output.names.includes(name));
            if (!asset) {
               throw new Error(`preload-fonts: ${name} is not in the bundle`);
            }
            return {
               tag: "link",
               attrs: {
                  rel: "preload",
                  as: "font",
                  type: "font/woff2",
                  href: base + asset.fileName,
                  crossorigin: true,
               },
               injectTo: "head",
            };
         });
      },
   };
}

// Content Security Policy as a meta tag, for hosts that cannot send headers.
// Two third-party origins: EmailJS, which the contact form posts to (round
// 38), and the public contributions API the Stats heatmap reads live, as
// upstream's does (round 48); everything else is 'self'. Build only: the dev
// server's React Refresh preamble is an inline script.
const CSP = [
   "default-src 'self'",
   "script-src 'self'",
   "style-src 'self' 'unsafe-inline'",
   "img-src 'self' data:",
   "font-src 'self'",
   "connect-src 'self' https://api.emailjs.com https://github-contributions-api.jogruber.de",
   "object-src 'none'",
   "base-uri 'self'",
   "form-action 'self'",
].join("; ");
function contentSecurityPolicy() {
   return {
      name: "content-security-policy",
      apply: "build",
      transformIndexHtml: () => [
         {
            tag: "meta",
            attrs: { "http-equiv": "Content-Security-Policy", content: CSP },
            injectTo: "head-prepend",
         },
      ],
   };
}

export default defineConfig(() => ({
   plugins: [
      tailwindcss(),
      react(),
      publishData(),
      machineView(),
      preloadFonts(),
      contentSecurityPolicy(),
      copyShell(),
      sectionPresence(),
   ],
   base: "/",
   resolve: {
      alias: {
         "@": fileURLToPath(new URL("./src", import.meta.url)),
         "@components": fileURLToPath(
            new URL("./src/components", import.meta.url),
         ),
         "@pages": fileURLToPath(new URL("./src/pages", import.meta.url)),
         "@assets": fileURLToPath(new URL("./src/assets", import.meta.url)),
         "@utils": fileURLToPath(new URL("./src/utils", import.meta.url)),
         "@hooks": fileURLToPath(new URL("./src/hooks", import.meta.url)),
         "@data": fileURLToPath(new URL("./src/data", import.meta.url)),
         // The content files. CONTENT_DIR swaps in another set (the count
         // fixtures in tools/review/fixtures) without touching data/.
         "@content": contentDir(fileURLToPath(new URL(".", import.meta.url))),
      },
   },
   server: {
      port: 3000,
      open: true,
   },
   build: {
      outDir: "build",
      sourcemap: false,
      // Vite's default target: browsers in Baseline Widely Available.
      target: "baseline-widely-available",
      cssCodeSplit: true,
      // Fonts always ship as files, never as data: URLs, however small (a
      // fontsource subset such as JetBrains Mono's cyrillic-ext is under the
      // 4 KB inline limit): the CSP's font-src is 'self' alone.
      assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined),
      rollupOptions: {
         // The app, and the page a missing address lands on (404.html,
         // served by Vercel for any path the build has no file for).
         input: {
            main: fileURLToPath(new URL("./index.html", import.meta.url)),
            notFound: fileURLToPath(new URL("./404.html", import.meta.url)),
         },
         output: {
            // Function form -- Vite 8's Rolldown bundler dropped object-form
            // manualChunks. Group heavy vendors into stable cacheable chunks.
            // Icons are left out on purpose: each icon lands with the chunk
            // that imports it, so the entry carries only the handful the
            // first screen draws and the skill registry's glyphs stay in its
            // lazy chunk.
            manualChunks(id) {
               if (!id.includes("node_modules")) return;
               if (id.includes("/motion/") || id.includes("framer-motion"))
                  return "animations";
               if (
                  id.includes("/node_modules/react/") ||
                  id.includes("/node_modules/react-dom/")
               )
                  return "vendor";
            },
         },
      },
      chunkSizeWarningLimit: 1000,
   },
   test: {
      environment: "jsdom",
      globals: true,
      setupFiles: ["./src/__tests__/setup.ts"],
      // The Lantern layer's drift test reads its CSS as text (lantern-layer.test.ts).
      css: { include: [/styles\/lantern\.css/] },
      // Several navigation tests wait up to 5 s inside a test, so the 5 s default test limit trips them under load.
      testTimeout: 15000,
   },
}));
