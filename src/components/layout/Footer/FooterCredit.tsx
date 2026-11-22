/* The GPL-3.0 credit for the code this site is based on. Keep it in the
   footer: the license and NOTICE.md require the attribution to stay visible. */
const FooterCredit = () => (
   <p className="footer-credit">
      Based on{" "}
      <a
         href="https://github.com/Sagargupta16/portfolio-react"
         target="_blank"
         rel="noopener noreferrer"
      >
         portfolio-react
      </a>{" "}
      by Sagar Gupta &middot;{" "}
      <a href={`${import.meta.env.BASE_URL}LICENSE.txt`}>GPL-3.0</a>
   </p>
);

export default FooterCredit;
