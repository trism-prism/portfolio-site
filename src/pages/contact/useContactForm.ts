import { useRef, useState, useCallback, useEffect, useReducer } from "react";
import emailjs from "@emailjs/browser";
import { playUiChime } from "@utils/cityAmbience";
import { getEmailConfig } from "@data/contact";
import { getSectionCopy } from "@data/sections";
import type { EmailConfig } from "@/types";
import type { FormData } from "./contactConstants";
import { HONEYPOT, MESSAGE_MIN } from "./contactConstants";
import { IDLE, sendReducer, type FormField } from "./sendState";

const COPY = getSectionCopy("contact").form;

// The form sends through Tristan's own EmailJS account (round 38), as
// upstream does through its owner's: the three IDs are public browser
// configuration in contact.json. Until they are filled in, a send fails
// visibly instead of pretending to succeed.
const sendForm = (
   config: EmailConfig,
   form: HTMLFormElement,
): Promise<{ status: number }> => {
   if (!config.service_id || !config.template_id || !config.public_key) {
      return Promise.reject(new Error("EmailJS is not configured"));
   }
   return emailjs.sendForm(config.service_id, config.template_id, form, {
      publicKey: config.public_key,
      blockHeadless: true,
      limitRate: { id: "contact", throttle: 10_000 },
   });
};

// EmailJS takes no abort signal, so a stalled request is raced against a
// timer: the spinner and the disabled Send button give way to a message
// instead of hanging. The request itself is left to finish or fail, and its
// real outcome replaces that message when it lands (a send that was only slow
// still ends on the confirmation). While it is unsettled it is kept in
// pendingSendRef, so a retry waits for it instead of mailing the message twice.
const SEND_TIMEOUT_MS = 15_000;
const SEND_TIMEOUT = new Error("Send timed out");

// EmailJS's own resend throttle (limitRate) rejects with this status.
const isThrottled = (error: unknown) =>
   typeof error === "object" &&
   error !== null &&
   (error as { status?: unknown }).status === 429;

const withTimeout = <T>(work: Promise<T>, ms: number): Promise<T> => {
   let timer: ReturnType<typeof setTimeout> | undefined;
   const timeout = new Promise<never>((_, reject) => {
      timer = setTimeout(() => reject(SEND_TIMEOUT), ms);
   });
   return Promise.race([work, timeout]).finally(() => clearTimeout(timer));
};

const useContactForm = () => {
   const formElementRef = useRef<HTMLFormElement>(null);
   // Armed by resetConfirmation, consumed the next time the form mounts. The
   // form only remounts after the confirmation's exit animation (AnimatePresence
   // mode="wait"), so an effect keyed on the "sent" state would run while the
   // form is still absent; the ref callback is the one hook that fires on mount.
   const focusFirstFieldOnMountRef = useRef(false);
   const formRef = useCallback((node: HTMLFormElement | null) => {
      formElementRef.current = node;
      if (!node || !focusFirstFieldOnMountRef.current) return;
      focusFirstFieldOnMountRef.current = false;
      node
         .querySelector<HTMLInputElement>('input[name="name"]')
         ?.focus({ preventScroll: true });
   }, []);
   const clearTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(
      undefined,
   );
   const pendingSendRef = useRef<Promise<void> | null>(null);
   // The request's own lifecycle, independent of SendState: it outlives the
   // timeout, and a retry waits on it, so the fields are read-only meanwhile
   // (an edit made then would never be sent, yet be cleared on success).
   const [requestInFlight, setRequestInFlight] = useState(false);
   const emailConfig = getEmailConfig();

   const [formData, setFormData] = useState<FormData>({
      name: "",
      email: "",
      message: "",
   });
   // One value for the whole lifecycle (sendState.ts). The sent state keeps
   // the sender's name, so the confirmation still greets them after the
   // fields are cleared.
   const [send, dispatch] = useReducer(sendReducer, IDLE);

   // Success is shown via the SendConfirmation screen, not a toast, and the
   // email error sits under its field, so the only toast is a failed send's.
   // It stays until the user dismisses it or edits a field -- no auto-dismiss
   // timer.
   const showError = useCallback((message: string, field?: FormField) => {
      dispatch({ type: "fail", message, field });
   }, []);

   useEffect(() => () => clearTimeout(clearTimerRef.current), []);

   const handleChange = useCallback(
      (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
         const { name, value } = e.target;
         setFormData((prev) => ({ ...prev, [name]: value }));
         dispatch({ type: "edit" });
      },
      [],
   );

   const handleSubmit = useCallback(
      async (e: React.FormEvent<HTMLFormElement>) => {
         e.preventDefault();

         const honeypot =
            formElementRef.current?.querySelector<HTMLInputElement>(
               `[name="${HONEYPOT}"]`,
            );
         if (honeypot?.value) return;
         if (!formElementRef.current) return;

         // Spaces count for the browser's required and minLength, so the
         // checks run on the trimmed values (final review M7).
         const trimmed = {
            name: formData.name.trim(),
            email: formData.email.trim(),
            message: formData.message.trim(),
         };
         if (!trimmed.name) {
            showError(COPY.name_required, "name");
            return;
         }
         // type="email" has already applied the WHATWG rule. The pattern keeps
         // that rule's characters and adds one check: a dotted domain, so a
         // typo like john@gmail is caught before it costs a reply.
         if (emailConfig.validation_pattern) {
            const pattern = new RegExp(emailConfig.validation_pattern);
            if (!pattern.test(trimmed.email)) {
               showError(COPY.invalid_email, "email");
               return;
            }
         }
         if (trimmed.message.length < MESSAGE_MIN) {
            showError(COPY.message_short, "message");
            return;
         }

         dispatch({ type: "submit" });

         const form = formElementRef.current;
         // EmailJS reads the form itself: send the trimmed values.
         for (const [field, value] of Object.entries(trimmed)) {
            const element = form.elements.namedItem(field);
            if (
               element instanceof HTMLInputElement ||
               element instanceof HTMLTextAreaElement
            )
               element.value = value;
         }
         setFormData(trimmed);
         const senderName = trimmed.name;
         let request = pendingSendRef.current;
         if (!request) {
            // The outcome is applied by the send itself, not by the race below,
            // so it still lands if the timer has already given up on it.
            request = sendForm(emailConfig, form)
               .then(
                  (result) => {
                     if (result.status === 200) {
                        playUiChime("send");
                        dispatch({ type: "sent", name: senderName });
                        setFormData({ name: "", email: "", message: "" });
                        form.reset();
                     } else {
                        // The send resolved with a non-200 status -- surface it
                        // instead of silently doing nothing.
                        showError(COPY.send_failed);
                     }
                  },
                  (error: unknown) =>
                     showError(
                        isThrottled(error)
                           ? COPY.send_throttled
                           : COPY.send_failed,
                     ),
               )
               .finally(() => {
                  pendingSendRef.current = null;
                  setRequestInFlight(false);
               });
            pendingSendRef.current = request;
            setRequestInFlight(true);
         }

         try {
            await withTimeout(request, SEND_TIMEOUT_MS);
         } catch (error) {
            showError(
               error === SEND_TIMEOUT ? COPY.send_timeout : COPY.send_failed,
            );
         } finally {
            dispatch({ type: "settle" });
         }
      },
      [emailConfig, formData, showError],
   );

   // The reducer only clears an error whose toast is already dismissed, so
   // this timer cannot wipe a newer error.
   const dismissToast = useCallback(() => {
      dispatch({ type: "dismiss" });
      clearTimeout(clearTimerRef.current);
      clearTimerRef.current = setTimeout(
         () => dispatch({ type: "clear" }),
         300,
      );
   }, []);

   const resetConfirmation = useCallback(() => {
      focusFirstFieldOnMountRef.current = true;
      dispatch({ type: "reset" });
   }, []);

   return {
      formRef,
      formData,
      send,
      requestInFlight,
      handleChange,
      handleSubmit,
      dismissToast,
      resetConfirmation,
   };
};

export default useContactForm;
