import { pdf } from "file:///C:/Studio/code/web/portfolio-site/node_modules/pdf-to-img/dist/index.js";
import { writeFileSync } from "node:fs";
let i = 0;
const doc = await pdf(process.argv[2], { scale: 0.6 });
console.log("pages", doc.length);
for await (const img of doc) { i++; if (i <= 12) writeFileSync(`print-${String(i).padStart(2,"0")}.png`, img); }
