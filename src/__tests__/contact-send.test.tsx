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

const fillAndSend = async () => {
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
   fireEvent.change(field("name"), { target: { value: "Ada" } });
   fireEvent.change(field("email"), { target: { value: "ada@example.org" } });
   fireEvent.change(field("message"), { target: { value: "Hello" } });
   fireEvent.submit(container.querySelector("form")!);
};

describe("contact form send", () => {
   afterEach(() => {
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
         expect(screen.getByText(/Failed to send message/)).toBeTruthy(),
      );
      expect(sendForm).not.toHaveBeenCalled();
      expect(screen.queryByText(/Message sent/)).toBeNull();
   });

   it("sends the form through EmailJS with the configured IDs", async () => {
      Object.assign(config, {
         public_key: "pk",
         service_id: "svc",
         template_id: "tpl",
      });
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
});
