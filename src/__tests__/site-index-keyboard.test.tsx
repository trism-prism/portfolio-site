import { act, fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import CommandPalette from "@components/ui/CommandPalette/CommandPalette";
import { SectionNavigationContext } from "@hooks/sectionNavigationContext";
import { BreakpointProvider } from "@hooks/BreakpointProvider";
import { getExperience } from "@data/experience";

/* The Site Index tree from the keyboard (final review M2, M3): the chevron
   toggles instead of navigating, Right and Left open and close a section,
   and a section found by its own name lists everything in it. */

const ROLES = getExperience().length;

const renderPalette = () => {
   const navigateToSection = vi.fn();
   render(
      <BreakpointProvider>
         <SectionNavigationContext
            value={{
               loadThrough: 0,
               markSectionReady: () => {},
               navigateToSection,
            }}
         >
            <CommandPalette open />
         </SectionNavigationContext>
      </BreakpointProvider>,
   );
   return { navigateToSection, input: screen.getByRole("combobox") };
};

const highlighted = () =>
   document.querySelector('[cmdk-item][aria-selected="true"]')?.textContent;

const chevron = () =>
   screen.getByRole("button", { name: /^Experience entries/ });

describe("Site Index keyboard", () => {
   it("toggles a branch with Enter on its chevron, without navigating", () => {
      const { navigateToSection } = renderPalette();
      expect(chevron().getAttribute("aria-expanded")).toBe("false");
      // A real keypress on a button fires keydown, then click.
      fireEvent.keyDown(chevron(), { key: "Enter" });
      fireEvent.click(chevron());
      expect(chevron().getAttribute("aria-expanded")).toBe("true");
      expect(navigateToSection).not.toHaveBeenCalled();
      expect(screen.getByRole("dialog")).toBeTruthy();
   });

   it("hands the highlight back to the section when it collapses", () => {
      renderPalette();
      fireEvent.click(chevron());
      expect(highlighted()).not.toContain("Experience");
      fireEvent.click(chevron());
      expect(highlighted()).toContain("Experience");
   });

   it("opens, enters and closes a branch with the arrow keys", () => {
      const { input } = renderPalette();
      // About is first; Down reaches Experience.
      fireEvent.keyDown(input, { key: "ArrowDown" });
      expect(highlighted()).toContain("Experience");
      fireEvent.keyDown(input, { key: "ArrowRight" });
      expect(chevron().getAttribute("aria-expanded")).toBe("true");
      expect(highlighted()).toContain("Experience");
      fireEvent.keyDown(input, { key: "ArrowRight" });
      expect(highlighted()).not.toContain("Experience");
      fireEvent.keyDown(input, { key: "ArrowLeft" });
      expect(highlighted()).toContain("Experience");
      fireEvent.keyDown(input, { key: "ArrowLeft" });
      expect(chevron().getAttribute("aria-expanded")).toBe("false");
   });

   it("lists a section's items when the search names the section", async () => {
      const { input } = renderPalette();
      await act(async () => {
         fireEvent.change(input, { target: { value: "experience" } });
      });
      const options = screen.getAllByRole("option");
      // The section itself and every role in it.
      expect(options.length).toBeGreaterThanOrEqual(1 + ROLES);
      expect(options[0].textContent).toContain("Experience");
      // No chevron while searching: matches are already open.
      expect(
         screen.queryByRole("button", { name: /^Experience entries/ }),
      ).toBeNull();
   });
});
