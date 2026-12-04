import { describe, expect, it } from "vitest";
import { IDLE, sendReducer } from "@pages/contact/sendState";

/* Round 12 verdict: an error that sits under its field doesn't also toast;
   a failed send, which has no field to sit under, still does. */
describe("contact send state", () => {
   const sending = sendReducer(IDLE, { type: "submit" });

   it("shows the email error under its field only, with no toast", () => {
      const state = sendReducer(sending, {
         type: "fail",
         message: "Please enter a valid email address.",
         field: "email",
      });
      expect(state).toMatchObject({
         status: "error",
         field: "email",
         toast: false,
      });
   });

   it("toasts a failed send, which has no field", () => {
      const state = sendReducer(sending, {
         type: "fail",
         message: "Couldn't send.",
      });
      expect(state).toMatchObject({ status: "error", toast: true });
   });

   it("clears a field error when the visitor edits", () => {
      const error = sendReducer(sending, {
         type: "fail",
         message: "Please enter a valid email address.",
         field: "email",
      });
      expect(sendReducer(error, { type: "edit" })).toEqual(IDLE);
   });
});
