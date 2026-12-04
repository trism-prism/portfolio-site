import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BreakpointProvider } from "@hooks/BreakpointProvider";
import { MotionPreferenceProvider } from "@hooks/MotionPreferenceProvider";
import type { EmailConfig } from "@/types";

// Round 38: the form sends through EmailJS on Tristan's own account. It must
// never show "sent" without a real send, and it must send with his IDs.
const sendForm = vi.fn();
vi.mock("@emailjs/browser", () => ({ default: { sendForm } }));

const config: EmailConfig = {
   public_key: "",
   service_id: "",
   template_id: "",
   validation_pattern: "^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$",
};
vi.mock("@data/contact", async (importOriginal) => ({
   ...(await importOriginal<typeof import("@data/contact")>()),
   getEmailConfig: () => config,
}));

const MESSAGE = "Hello, this is Ada with a question.";

const fillAndSend = async (
   values: Partial<
      Record<"name" | "email" | "message" | "hp_check", string>
   > = {},
) => {
   const { default: Contact } = await import("@pages/contact/Contact");
   const { container } = render(
      <BreakpointProvider>
         <MotionPreferenceProvider>
            <Contact />
         </MotionPreferenceProvider>
      </BreakpointProvider>,
   );
   const field = (name: string) =>
      container.querySelector<HTMLInputElement>(`[name="${name}"]`)!;
   const filled = {
      name: "Ada",
      email: "ada@example.org",
      message: MESSAGE,
      ...values,
   };
   for (const [name, value] of Object.entries(filled))
      fireEvent.change(field(name), { target: { value } });
   fireEvent.submit(container.querySelector("form")!);
   return field;
};

const configure = () =>
   Object.assign(config, {
      public_key: "pk",
      service_id: "svc",
      template_id: "tpl",
   });

// The toast's words are announced from its persistent alert region.
const alertText = () => screen.getByRole("alert").textContent ?? "";

describe("contact form send", () => {
   afterEach(() => {
      vi.useRealTimers();
      sendForm.mockReset();
      Object.assign(config, {
         public_key: "",
         service_id: "",
         template_id: "",
      });
   });

   it("fails visibly, and calls nothing, while the EmailJS IDs are empty", async () => {
      await fillAndSend();
      await waitFor(() =>
         expect(alertText()).toMatch(/Failed to send message/),
      );
      expect(sendForm).not.toHaveBeenCalled();
      expect(screen.queryByText(/Message sent/)).toBeNull();
   });

   it("sends the form through EmailJS with the configured IDs", async () => {
      configure();
      sendForm.mockResolvedValue({ status: 200, text: "OK" });
      await fillAndSend();
      await waitFor(() => expect(sendForm).toHaveBeenCalledTimes(1));
      const [service, template, form, options] = sendForm.mock.calls[0];
      expect([service, template]).toEqual(["svc", "tpl"]);
      expect(form).toBeInstanceOf(HTMLFormElement);
      expect(options).toMatchObject({ publicKey: "pk", blockHeadless: true });
      await waitFor(() =>
         expect(screen.getByText(/Message sent/)).toBeTruthy(),
      );
   });

   // Final review M7: spaces pass the browser's required and minLength.
   it("rejects a name or a message of only spaces, under its field", async () => {
      configure();
      const field = await fillAndSend({ name: "   " });
      expect(await screen.findByText(/Please enter your name/)).toBeTruthy();
      expect(field("name").getAttribute("aria-invalid")).toBe("true");
      fireEvent.change(field("name"), { target: { value: "Ada" } });
      fireEvent.change(field("message"), {
         target: { value: "   short    " },
      });
      fireEvent.submit(field("name").form!);
      expect(await screen.findByText(/at least 10 characters/)).toBeTruthy();
      expect(sendForm).not.toHaveBeenCalled();
   });

   it("sends the trimmed values", async () => {
      configure();
      sendForm.mockResolvedValue({ status: 200, text: "OK" });
      await fillAndSend({ name: "  Ada  ", message: `  ${MESSAGE}  ` });
      await waitFor(() => expect(sendForm).toHaveBeenCalledTimes(1));
      const form = sendForm.mock.calls[0][2] as HTMLFormElement;
      expect(new FormData(form).get("name")).toBe("Ada");
      expect(new FormData(form).get("message")).toBe(MESSAGE);
   });

   it("sends nothing when the honeypot is filled", async () => {
      configure();
      await fillAndSend({ hp_check: "https://spam.example" });
      await new Promise((resolve) => setTimeout(resolve, 50));
      expect(sendForm).not.toHaveBeenCalled();
      expect(screen.queryByText(/Message sent/)).toBeNull();
   });

   it("asks to wait when EmailJS throttles a resend", async () => {
      configure();
      sendForm.mockRejectedValue({ status: 429, text: "Too Many Requests" });
      await fillAndSend();
      await waitFor(() =>
         expect(alertText()).toMatch(/Please wait a few seconds/),
      );
   });

   it("ends on the confirmation when a timed-out send lands late", async () => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      configure();
      let land: (value: { status: number; text: string }) => void = () => {};
      sendForm.mockReturnValue(
         new Promise((resolve) => {
            land = resolve;
         }),
      );
      await fillAndSend();
      await waitFor(() => expect(sendForm).toHaveBeenCalledTimes(1));
      await vi.advanceTimersByTimeAsync(15_100);
      await waitFor(() => expect(alertText()).toMatch(/taking too long/));
      land({ status: 200, text: "OK" });
      expect(await screen.findByText(/Message sent/)).toBeTruthy();
      expect(sendForm).toHaveBeenCalledTimes(1);
   });
});
