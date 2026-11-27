/* Shape of public/resume-pages/cv.json, written by scripts/build-resume.js from
   Tristan's resume .tex (scripts/lib/resume-tex.js parses it). */

export type CvInline =
   | string
   | { t: "b" | "i" | "code"; c: CvInline[] }
   | { t: "a"; href: string; c: CvInline[] }
   | { t: "icon"; name: string }
   | { t: "br" };

/* A bullet, with the sub-bullets nested under it (empty when there are none). */
type CvBullet = { text: CvInline[]; sub: CvInline[][] };

export type CvBlock =
   | {
        t: "entry";
        title: CvInline[];
        subtitle: CvInline[];
        date: CvInline[];
        meta: CvInline[];
        items: CvBullet[];
     }
   | { t: "list"; items: (CvBullet & { aside?: CvInline[] })[] }
   | { t: "rows"; rows: CvInline[][] }
   | { t: "para"; c: CvInline[] };

export interface CvJson {
   version: string | null;
   /* the source's last commit date (YYYY-MM-DD), shown as "Updated ..." */
   updated?: string;
   header: { name: string; tagline: string[]; links: CvInline[][] };
   sections: { title: string; blocks: CvBlock[] }[];
}
