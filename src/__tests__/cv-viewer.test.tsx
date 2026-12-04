import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import CvDocument from "@components/ui/CvViewerModal/CvDocument";
import { MotionPreferenceProvider } from "@hooks/MotionPreferenceProvider";
import { getUiCopy } from "@data/ui";

const copy = getUiCopy().cv;
const manifest = { pages: 1, width: 1200, height: 1600 };
const cv = {
   version: "v1",
   header: { name: "Test CV", tagline: [], links: [] },
   sections: [],
};

function renderViewer(web: Response, pages: Response) {
   vi.spyOn(globalThis, "fetch").mockImplementation(async (url) =>
      String(url).endsWith("/cv.json") ? web : pages,
   );
   // The download is a prism action (round 39); PrismField reads the
   // motion preference.
   render(
      <MotionPreferenceProvider>
         <CvDocument isMobile={false} unavailable={<p>Unavailable</p>} />
      </MotionPreferenceProvider>,
   );
}

afterEach(() => vi.restoreAllMocks());

it("zooms the PDF page up to the viewer's full width and no further (S-6)", async () => {
   renderViewer(Response.json(cv), Response.json(manifest));
   fireEvent.click(screen.getByRole("button", { name: copy.view_pages }));
   const page = await screen.findByRole("img");
   expect(page.style.width).toBe("80%");
   const zoomIn = screen.getByRole<HTMLButtonElement>("button", {
      name: copy.zoom_in,
   });
   fireEvent.click(zoomIn);
   expect(page.style.width).toBe("100%");
   expect(zoomIn.disabled).toBe(true);
   fireEvent.click(screen.getByRole("button", { name: copy.zoom_out }));
   fireEvent.click(screen.getByRole("button", { name: copy.zoom_out }));
   expect(page.style.width).toBe("60%");
});

it("returns to the working web CV when a PDF page image fails", async () => {
   renderViewer(Response.json(cv), Response.json(manifest));
   await screen.findByRole("article");
   fireEvent.click(screen.getByRole("button", { name: copy.view_pages }));
   fireEvent.error(await screen.findByRole("img"));
   expect((await screen.findByRole("article")).textContent).toContain(
      "Test CV",
   );
   expect(screen.queryByRole("button", { name: copy.view_pages })).toBeNull();
});

it("keeps the PDF usable when only the web CV fails", async () => {
   renderViewer(new Response(null, { status: 404 }), Response.json(manifest));
   expect(await screen.findByRole("img")).toBeTruthy();
   expect(screen.queryByRole("button", { name: copy.view_web })).toBeNull();
});

it("shows the download fallback when both CV sources fail", async () => {
   renderViewer(
      new Response(null, { status: 404 }),
      new Response(null, { status: 404 }),
   );
   expect(await screen.findByText("Unavailable")).toBeTruthy();
});
