import { Send } from "lucide-react";
import { getSectionCopy } from "@data/sections";
import { DURATION } from "@/constants/theme";
import { HONEYPOT, MESSAGE_MIN, type FormData } from "./contactConstants";
import type { FormField } from "./sendState";
import "./contact-form.css";

const COPY = getSectionCopy("contact").form;

interface ContactFormProps {
   // Callback ref from useContactForm: it also moves focus to the name field
   // when the form remounts after "Send another message".
   formRef: React.Ref<HTMLFormElement>;
   formData: FormData;
   isLoading: boolean;
   /** True while a send request is unsettled (it can outlive the
    *  timeout); the fields are read-only so no edit goes unsent. */
   locked?: boolean;
   isMobile: boolean;
   /** The error under one field (a blank name, a bad email, a short
    *  message); null when none. */
   fieldError: { field: FormField; message: string } | null;
   onChange: (
      e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
   ) => void;
   onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

/* On the Lantern layer (D-29) the form is one stone plate: mono labels in
   sentence case (T-1), stone fields whose edge lights lilac while typing (as
   Projects' search), an error in the light's peach, and Send as the
   violet-edged stone action, with no press shrink or arrow nudge (M-4). */

const ContactForm = ({
   formRef,
   formData,
   isLoading,
   locked = false,
   isMobile,
   fieldError,
   onChange,
   onSubmit,
}: ContactFormProps) => {
   const errorOf = (field: FormField) =>
      fieldError?.field === field ? fieldError.message : "";
   const errorProps = (field: FormField) =>
      errorOf(field)
         ? {
              "aria-invalid": true,
              "aria-describedby": `contact-${field}-error`,
           }
         : {};
   const inputClass = (field: FormField) =>
      `form-input${errorOf(field) ? " form-input--error" : ""}`;
   const errorLine = (field: FormField) =>
      errorOf(field) && (
         <p
            id={`contact-${field}-error`}
            role="alert"
            className="lh-form-error"
         >
            {errorOf(field)}
         </p>
      );
   return (
      <form
         ref={formRef}
         onSubmit={onSubmit}
         className="lh-plate lh-form"
         style={{
            padding: isMobile ? "20px 18px" : "32px 28px",
            display: "flex",
            flexDirection: "column",
            gap: 16,
         }}
      >
         {/* Honeypot -- hidden from humans, bots fill it */}
         <div style={{ display: "none" }} aria-hidden="true">
            <label htmlFor="hp-check">Leave this empty</label>
            <input
               id="hp-check"
               type="text"
               name={HONEYPOT}
               tabIndex={-1}
               autoComplete="off"
            />
         </div>

         <div>
            <label htmlFor="contact-name" className="lh-form-label">
               {COPY.name}
            </label>
            <div className="form-field">
               <input
                  id="contact-name"
                  type="text"
                  name="name"
                  placeholder={COPY.name_placeholder}
                  value={formData.name}
                  onChange={onChange}
                  readOnly={locked}
                  autoComplete="name"
                  maxLength={100}
                  required
                  className={inputClass("name")}
                  {...errorProps("name")}
               />
            </div>
            {errorLine("name")}
         </div>

         <div>
            <label htmlFor="contact-email" className="lh-form-label">
               {COPY.email}
            </label>
            <div className="form-field">
               <input
                  id="contact-email"
                  type="email"
                  name="email"
                  placeholder={COPY.email_placeholder}
                  value={formData.email}
                  onChange={onChange}
                  readOnly={locked}
                  autoComplete="email"
                  maxLength={254}
                  required
                  className={inputClass("email")}
                  {...errorProps("email")}
               />
            </div>
            {errorLine("email")}
         </div>

         <div>
            <label htmlFor="contact-message" className="lh-form-label">
               {COPY.message}
            </label>
            <div className="form-field">
               <textarea
                  id="contact-message"
                  name="message"
                  rows={isMobile ? 4 : 5}
                  placeholder={COPY.message_placeholder}
                  value={formData.message}
                  onChange={onChange}
                  readOnly={locked}
                  minLength={MESSAGE_MIN}
                  maxLength={5000}
                  required
                  className={inputClass("message")}
                  style={{ resize: "vertical" }}
                  {...errorProps("message")}
               />
            </div>
            {errorLine("message")}
         </div>

         <button
            type="submit"
            disabled={isLoading}
            className="lh-prism lh-btn lh-form-send"
            aria-label={isLoading ? COPY.sending_label : COPY.send_label}
            aria-busy={isLoading}
         >
            {isLoading ? (
               <span
                  style={{
                     display: "inline-flex",
                     alignItems: "center",
                     gap: 8,
                  }}
               >
                  <span
                     aria-hidden="true"
                     className="lh-form-spinner"
                     style={{ animationDuration: `${DURATION.slow}s` }}
                  />
                  <span>{COPY.sending_label}</span>
               </span>
            ) : (
               <>
                  <Send aria-hidden="true" style={{ width: 16, height: 16 }} />
                  {COPY.send}
               </>
            )}
         </button>
      </form>
   );
};

export default ContactForm;
