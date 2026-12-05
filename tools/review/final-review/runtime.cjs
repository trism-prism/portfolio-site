// Orchestrator runtime QA against a running server. node runtime.cjs <base>
const { chromium } = require("C:/Studio/code/web/kiln/node_modules/playwright");
const BASE = process.argv[2] || "http://localhost:3257/";
const OUT = __dirname;
const log = (k, v) => console.log(`## ${k}: ${typeof v === "string" ? v : JSON.stringify(v)}`);

async function settle(p, ms = 6000) {
   await p.waitForTimeout(ms);
}

(async () => {
   const b = await chromium.launch();

   // 1. Console errors + network failures on a full scroll, desktop, Full motion.
   {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
      const p = await ctx.newPage();
      const errs = [];
      const fails = [];
      const external = new Set();
      p.on("pageerror", (e) => errs.push("pageerror " + String(e)));
      p.on("console", (m) => m.type() === "error" && errs.push("console " + m.text()));
      p.on("requestfailed", (r) => fails.push(r.url() + " " + r.failure()?.errorText));
      p.on("request", (r) => {
         const u = new URL(r.url());
         if (!u.host.startsWith("localhost")) external.add(u.host + u.pathname.slice(0, 40));
      });
      await p.goto(BASE, { waitUntil: "load" });
      await settle(p, 7000);
      for (let y = 0; y < 60; y++) {
         const done = await p.evaluate(() => {
            window.scrollBy(0, innerHeight * 0.8);
            return innerHeight + scrollY >= document.documentElement.scrollHeight - 2;
         });
         await p.waitForTimeout(250);
         if (done) break;
      }
      await settle(p, 3000);
      const metrics = await p.evaluate(() => ({
         scrollHeight: document.documentElement.scrollHeight,
         canvases: [...document.querySelectorAll("canvas")].map((c) => ({
            w: c.width,
            h: c.height,
            px: c.width * c.height,
            cls: (c.className && String(c.className).slice(0, 40)) || c.parentElement?.className?.slice?.(0, 40),
         })),
         undefinedVars: (() => {
            const probe = document.createElement("div");
            document.body.appendChild(probe);
            const out = {};
            for (const v of ["--lh-ink-dim", "--lh-lilac-line", "--lh-ink", "--lh-lilac"]) {
               out[v] = getComputedStyle(document.documentElement).getPropertyValue(v).trim() || "(undefined)";
            }
            probe.remove();
            return out;
         })(),
      }));
      const big = metrics.canvases.filter((c) => c.px > 4e6 || c.h > 8000);
      log("1 errors", errs);
      log("1 failed requests", fails);
      log("1 external hosts", [...external]);
      log("1 scrollHeight", metrics.scrollHeight);
      log("1 canvas count", metrics.canvases.length);
      log("1 total canvas px (M)", (metrics.canvases.reduce((a, c) => a + c.px, 0) / 1e6).toFixed(1));
      log("1 big canvases", big);
      log("1 css vars", metrics.undefinedVars);
      await ctx.close();
   }

   // 2. Reload semantics: deep link keeps, reload clears.
   {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
      const p = await ctx.newPage();
      await p.goto(BASE + "#contact", { waitUntil: "load" });
      await settle(p, 4000);
      const a = await p.evaluate(() => ({ href: location.href, y: Math.round(scrollY) }));
      await p.reload({ waitUntil: "load" });
      await settle(p, 1500);
      const bb = await p.evaluate(() => ({ href: location.href, y: Math.round(scrollY) }));
      await settle(p, 4000);
      const c = await p.evaluate(() => ({ href: location.href, y: Math.round(scrollY), lock: document.documentElement.className }));
      log("2 deep link #contact", a);
      log("2 after reload 1.5s", bb);
      log("2 after reload 5.5s", c);
      // query deep link
      await p.goto(BASE + "?project=does-not-exist#projects", { waitUntil: "load" });
      await settle(p, 4000);
      const d = await p.evaluate(() => ({ href: location.href, dialogs: document.querySelectorAll('[role="dialog"]').length }));
      log("2 unknown project slug", d);
      await ctx.close();
   }

   // 3. Site Index keyboard: Ctrl+K open, arrows, Enter on chevron, Escape focus return.
   {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
      const p = await ctx.newPage();
      await p.goto(BASE + "#about", { waitUntil: "load" });
      await settle(p, 4000);
      await p.keyboard.press("Control+k");
      await p.waitForTimeout(800);
      const open = await p.evaluate(() => ({
         dialog: !!document.querySelector("[cmdk-dialog], [role=dialog]"),
         active: document.activeElement?.tagName + "." + document.activeElement?.getAttribute("cmdk-input"),
         items: [...document.querySelectorAll("[cmdk-item]")].map((e) => e.textContent.trim().slice(0, 24)),
         describedby: [...document.querySelectorAll("[cmdk-item]")].slice(0, 1).map((e) => e.getAttribute("aria-describedby")),
         detail: !!document.getElementById("palette-detail"),
      }));
      log("3 palette open", open);
      // tab to first chevron and press Enter
      const chevrons = await p.$$("[cmdk-dialog] button[aria-expanded], [role=dialog] button[aria-expanded]");
      log("3 chevrons", chevrons.length);
      if (chevrons.length) {
         // Find the Experience chevron if possible, else the first
         await chevrons[0].focus();
         const before = await p.evaluate(() => ({ href: location.href, label: document.activeElement?.getAttribute("aria-label"), exp: document.activeElement?.getAttribute("aria-expanded") }));
         await p.keyboard.press("Enter");
         await p.waitForTimeout(900);
         const after = await p.evaluate(() => ({
            href: location.href,
            paletteOpen: !!document.querySelector("[cmdk-dialog]"),
            exp: document.querySelector("[cmdk-dialog] button[aria-expanded]")?.getAttribute("aria-expanded"),
         }));
         log("3 Enter on chevron before", before);
         log("3 Enter on chevron after", after);
      }
      // Ctrl+Shift+K
      await p.keyboard.press("Escape");
      await p.waitForTimeout(500);
      await p.keyboard.press("Control+Shift+K");
      await p.waitForTimeout(500);
      log("3 ctrl+shift+k opens palette", await p.evaluate(() => !!document.querySelector("[cmdk-dialog]")));
      await p.keyboard.press("Escape");
      await p.waitForTimeout(500);
      // search "experience" -> are children reachable?
      await p.keyboard.press("Control+k");
      await p.waitForTimeout(600);
      await p.keyboard.type("experience");
      await p.waitForTimeout(500);
      log("3 search experience", await p.evaluate(() => [...document.querySelectorAll("[cmdk-item]")].map((e) => e.textContent.trim().slice(0, 30))));
      await p.keyboard.press("Escape");
      await ctx.close();
   }

   // 4. Twilight + Reduced persisted: first-paint attributes (flash check).
   {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
      await ctx.addInitScript(() => {
         try {
            localStorage.setItem("portfolio-watch-mode", "twilight");
         } catch { /* storage blocked: the probe still runs */ }
         // record attribute timeline
         window.__watchLog = [];
         const mo = new MutationObserver(() => window.__watchLog.push([Math.round(performance.now()), document.documentElement.dataset.watch, document.documentElement.dataset.motion]));
         document.addEventListener("DOMContentLoaded", () => {});
         mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-watch", "data-motion"] });
      });
      const p = await ctx.newPage();
      await p.goto(BASE, { waitUntil: "load" });
      const fcp = await p.evaluate(() => performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? null);
      await settle(p, 2000);
      log("4 watch attr timeline", await p.evaluate(() => window.__watchLog));
      log("4 first-contentful-paint ms", fcp);
      log("4 motion storage key", await p.evaluate(() => Object.keys(localStorage)));
      await ctx.close();
   }

   // 5. Print emulation without scrolling: blank reveal sections?
   {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
      const p = await ctx.newPage();
      await p.goto(BASE + "#about", { waitUntil: "load" });
      await settle(p, 4000);
      await p.emulateMedia({ media: "print" });
      await p.waitForTimeout(500);
      const r = await p.evaluate(() => {
         const hidden = [];
         for (const el of document.querySelectorAll("main *")) {
            const cs = getComputedStyle(el);
            if (cs.display === "none") continue;
            if (parseFloat(cs.opacity) < 0.05 && el.textContent.trim().length > 20) {
               hidden.push((el.id || el.className || el.tagName).toString().slice(0, 50) + " :: " + el.textContent.trim().slice(0, 40));
            }
         }
         const sections = [...document.querySelectorAll("main section[id], section[id]")].map((s) => [s.id, getComputedStyle(s).display, s.getBoundingClientRect().height | 0]);
         return { hiddenCount: hidden.length, hidden: hidden.slice(0, 15), sections };
      });
      log("5 print invisible text blocks", r.hiddenCount);
      log("5 print invisible samples", r.hidden);
      log("5 print sections", r.sections);
      await p.pdf({ path: OUT + "/print.pdf", format: "Letter" }).catch((e) => log("5 pdf", String(e)));
      await ctx.close();
   }

   // 6. Audio: turn ambience on via settings, toggle off, check context state.
   {
      const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
      await ctx.addInitScript(() => {
         const Orig = window.AudioContext;
         window.__ctxs = [];
         window.AudioContext = class extends Orig {
            constructor(...a) {
               super(...a);
               window.__ctxs.push(this);
            }
         };
      });
      const p = await ctx.newPage();
      await p.goto(BASE + "#about", { waitUntil: "load" });
      await settle(p, 4000);
      const radios = await p.evaluate(() =>
         [...document.querySelectorAll('[role="radio"]')].map((r) => r.textContent.trim()),
      );
      log("6 radios before opening settings", radios);
      // open settings
      const gear = await p.$('button[aria-label*="etting" i], button[aria-haspopup][aria-label*="ettings" i]');
      if (gear) {
         await gear.click();
         await p.waitForTimeout(600);
         const r2 = await p.evaluate(() =>
            [...document.querySelectorAll('[role="radio"]')].map((r) => r.textContent.trim() + ":" + r.getAttribute("aria-checked")),
         );
         log("6 radios in settings", r2);
         const on = await p.$('[role="radio"]:has-text("On")');
         if (on) {
            await on.click();
            await p.waitForTimeout(1200);
            log("6 ctx after On", await p.evaluate(() => window.__ctxs.map((c) => c.state)));
            const off = await p.$('[role="radio"]:has-text("Off")');
            await off.click();
            await p.waitForTimeout(2000);
            log("6 ctx 2s after Off", await p.evaluate(() => window.__ctxs.map((c) => c.state)));
         } else log("6", "no On radio");
      } else log("6", "no settings button found");
      await ctx.close();
   }

   await b.close();
})().catch((e) => {
   console.error("FATAL", e);
   process.exit(1);
});
