import { motion, AnimatePresence } from "motion/react";
import { UserPlus } from "lucide-react";
import Toast from "@components/ui/Toast";
import { getContactOptions } from "@data/contact";
import { getSectionCopy } from "@data/sections";
import { rotateInUp, staggerContainer, staggerItem } from "@utils/animations";
import { DURATION, MAX_WIDTH_FORM } from "@/constants/theme";
import useBreakpoint from "@hooks/useBreakpoint";
import PageSection from "@components/layout/PageSection";
import ContactCard from "./ContactCard";
import ContactForm from "./ContactForm";
import SendConfirmation from "./SendConfirmation";
import useContactForm from "./useContactForm";

// Generated at the site root by the build, so it follows the deploy base path.
const VCARD_HREF = `${import.meta.env.BASE_URL}contact.vcf`;

const Contact = () => {
   const { isMobile } = useBreakpoint();
   const contactOptions = getContactOptions();
   const { title, subtitle, vcard } = getSectionCopy("contact");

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
         lantern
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
            {/* Contact Options - Left Column */}
            <motion.div
               style={{ display: "flex", flexDirection: "column", gap: 12 }}
               variants={staggerContainer}
            >
               {contactOptions.map((option) => (
                  <ContactCard
                     key={option.id}
                     option={option}
                     isMobile={isMobile}
                  />
               ))}

               {/* One tap drops a vCard into the phone's contacts app */}
               <motion.div
                  variants={staggerItem}
                  style={{
                     display: "flex",
                     flexDirection: "column",
                     alignItems: isMobile ? "stretch" : "flex-start",
                     gap: 6,
                     marginTop: 4,
                  }}
               >
                  <a
                     href={VCARD_HREF}
                     download="contact.vcf"
                     className="lh-card-link"
                     aria-describedby="contact-vcard-hint"
                  >
                     <UserPlus
                        aria-hidden="true"
                        style={{ width: 16, height: 16 }}
                     />
                     {vcard.label}
                  </a>
                  <p
                     id="contact-vcard-hint"
                     className="lh-contact-hint"
                     style={{ textAlign: isMobile ? "center" : "left" }}
                  >
                     {vcard.hint}
                  </p>
               </motion.div>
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
                           emailError={
                              send.status === "error" && send.field === "email"
                                 ? send.message
                                 : ""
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
