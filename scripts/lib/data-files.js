import { join, resolve } from "node:path";

// The data/*.json files, by name (without ".json"). validate-data.js checks all
// of them, the machine view reads the public ones, and the build publishes
// every file except the private ones at /data/<name>.json.

// Published, and listed in llms.txt in this order.
export const PUBLIC_DATA_FILES = [
   "personal",
   "experience",
   "projects",
   "skills",
   "achievements",
   "education",
   "news",
   "services",
   "sections",
   "glossary",
   "annotations",
   "ui",
];

// Kept out of /data/. It is not secret (src/data/contact.ts bundles it into
// the app); the machine view reads only the email and the booking link from it.
export const PRIVATE_DATA_FILES = ["contact"];

export const DATA_FILES = [...PUBLIC_DATA_FILES, ...PRIVATE_DATA_FILES];

// The folder the content files are read from: data/, or CONTENT_DIR when set
// (the count fixtures in tools/review/fixtures). The Vite alias @content and
// every script that reads content use this one rule.
export const contentDir = (root) =>
   process.env.CONTENT_DIR
      ? resolve(root, process.env.CONTENT_DIR)
      : join(root, "data");
