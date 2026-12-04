import { motion, AnimatePresence } from "motion/react";
import Toast from "@components/ui/Toast";
import { getContactOptions } from "@data/contact";
import { getSectionCopy } from "@data/sections";
import { rotateInUp, staggerContainer } from "@utils/animations";
import { DURATION, MAX_WIDTH_FORM } from "@/constants/theme";
import useBreakpoint from "@hooks/useBreakpoint";
import PageSection from "@components/layout/PageSection";
import ContactCard from "./ContactCard";
import ContactForm from "./ContactForm";
import SendConfirmation from "./SendConfirmation";
import useContactForm from "./useContactForm";

const Contact = () => {
   const { isMobile } = useBreakpoint();
   const contactOptions = getContactOptions();
   const { title, subtitle } = getSectionCopy("contact");

   const {
      formRef,
      formData,
      send,
      requestInFlight,
      handleChange,
      handleSubmit,
      dismissToast,
      resetConfirmation,
   } = useContactForm();

   return (
      <PageSection
         id="contact"
         title={title}
         subtitle={subtitle}
         maxWidth={MAX_WIDTH_FORM}
      >
         {/* On the Lantern layer (D-29): stone link cards, a stone form with
             Send as the violet-edged action, no lifts or springs. */}
         <motion.div
            className="lh-section lh-contact-section"
            style={{
               maxWidth: MAX_WIDTH_FORM,
               margin: "0 auto",
               display: "grid",
               gap: isMobile ? 24 : 32,
               gridTemplateColumns: isMobile ? "minmax(0, 1fr)" : "2fr 3fr",
            }}
            variants={staggerContainer}
         >
            {/* The links (spec 6.08): on desks the column stretches to the
                form's height, the three cards sharing it, so no hole is left. */}
            <motion.div
               className="lh-contact-links"
               variants={staggerContainer}
            >
               {contactOptions.map((option) => (
                  <ContactCard
                     key={option.id}
                     option={option}
                     isMobile={isMobile}
                  />
               ))}
            </motion.div>

            {/* Contact Form - Right Column */}
            <motion.div variants={rotateInUp}>
               <AnimatePresence mode="wait">
                  {send.status === "sent" ? (
                     <motion.div
                        key="confirm"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: DURATION.default }}
                     >
                        <SendConfirmation
                           onReset={resetConfirmation}
                           senderName={send.name}
                        />
                     </motion.div>
                  ) : (
                     <motion.div
                        key="form"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: DURATION.quick }}
                     >
                        <ContactForm
                           formRef={formRef}
                           locked={requestInFlight}
                           formData={formData}
                           isLoading={send.status === "sending"}
                           isMobile={isMobile}
                           fieldError={
                              send.status === "error" && send.field
                                 ? { field: send.field, message: send.message }
                                 : null
                           }
                           onChange={handleChange}
                           onSubmit={handleSubmit}
                        />
                     </motion.div>
                  )}
               </AnimatePresence>

               <Toast
                  message={send.status === "error" ? send.message : ""}
                  type="error"
                  visible={send.status === "error" && send.toast}
                  onClose={dismissToast}
               />
            </motion.div>
         </motion.div>
      </PageSection>
   );
};

export default Contact;
