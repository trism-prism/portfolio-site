const BASE = process.env.BASE || "http://localhost:3217/";

const waitForIntroReady = (page) =>
   page.waitForFunction(
      () =>
         (typeof window.__introClock === "function" &&
            window.__introClock() > 0) ||
         (document.readyState === "complete" &&
            (!!document.querySelector(".intro-splash") ||
               !!document.querySelector(".hero-mascot[data-ready]"))),
      null,
      { timeout: 30000, polling: 20 },
   );

module.exports = { BASE, waitForIntroReady };
