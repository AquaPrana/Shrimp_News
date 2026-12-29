import Link from "next/link";
import { Crumbs } from "@/components/structure/page-parts";
import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_LINK } from "@/data/contact-details";

/** Privacy Policy (prototype `#info?page=privacy`). */
export default function PrivacyPolicyPage() {
  return (
    <>
      <Crumbs items={[{ label: "Privacy Policy" }]} />
      <article className="approved-policy article-copy" lang="en">
        <header className="page-title">
          <h2>Privacy Policy</h2>
          <p>Shrimp.News</p>
        </header>
        <p className="policy-effective">{"Effective date: 23 December 2026"}</p>
        <p>{"This Privacy Policy describes how information is handled when you visit Shrimp.News or contact us. We aim to handle personal information responsibly, transparently and in accordance with applicable law."}</p>
        <h3>{"1. Scope of This Policy"}</h3>
        <p>{"This Privacy Policy explains how the website operator handles information in connection with your visit to this website and your communications with us. It applies to the website on which it is published. It should be read together with any notices shown when you use a particular website feature."}</p>
        <h3>{"2. Information You Provide"}</h3>
        <p>{"You may choose to provide personal information when you contact us, submit a query or feedback, send a news tip, or subscribe to a newsletter if that feature is available. Depending on the feature, this may include your name, email address, phone number and the information you include in your message. Please do not send sensitive personal information unless it is necessary for your enquiry."}</p>
        <h3>{"3. Information Collected Through Website Use"}</h3>
        <p>{"When you visit the website, certain technical information may be recorded by the website or its hosting systems, such as your IP address, browser and device information, pages requested, date and time of access, and basic usage or diagnostic logs. Cookies or similar technologies may also be used where enabled. The precise information collected depends on the website configuration and services in use."}</p>
        <h3>{"4. Cookies and Similar Technologies"}</h3>
        <p>{"Cookies are small files that may be stored on your device. A website may use essential cookies to support basic functions, remember preferences, help protect the site or understand how pages are used. The cookies and similar technologies actually deployed on this website, their purposes and any available controls should be identified in the website's cookie notice or settings. You can also manage cookies through your browser, although disabling some cookies may affect website functionality."}</p>
        <h3>{"5. How We Use Information"}</h3>
        <p>{"Information may be used to respond to your messages and enquiries; review feedback, corrections or news submissions; deliver a newsletter or update you requested; operate, maintain and secure the website; understand website performance and improve content and user experience; prevent misuse or investigate technical issues; and meet applicable legal obligations. We will not use information for a materially different purpose without an appropriate legal basis or notice where required."}</p>
        <h3>{"6. Newsletters and Communications"}</h3>
        <p>{"If you subscribe to a newsletter or other email update, your email address and any subscription preferences may be used to send that communication. You should be able to unsubscribe using the link in the email, where provided, or by contacting us at the address listed in this policy. We may retain a limited record of your request to stop receiving such communications so that we can respect it."}</p>
        <h3>{"7. Sharing and Disclosure"}</h3>
        <p>{"We do not sell or rent your personal information. Information may be made available to service providers who help operate or support the website, such as hosting, technical maintenance, security, email delivery or analytics providers, but only where those services are used and to the extent needed for their work. Such providers should be subject to appropriate confidentiality and data-protection obligations. We may also disclose information where required by applicable law, regulation, court order or lawful government request, or where necessary to protect the website, its users or our legal rights."}</p>
        <h3>{"8. External Websites and Embedded Content"}</h3>
        <p>{"Our articles or pages may link to external websites or include content provided by third parties. Those websites and services may collect information under their own privacy policies. We do not control their practices and encourage you to review their privacy notices before interacting with them."}</p>
        <h3>{"9. Data Security"}</h3>
        <p>{"We take reasonable technical and organisational measures, appropriate to the nature of the information and the systems used, to protect information against unauthorised access, alteration, disclosure or loss. No method of internet transmission or electronic storage can be guaranteed to be completely secure."}</p>
        <h3>{"10. Data Retention"}</h3>
        <p>{"We retain personal information only for as long as reasonably necessary for the purpose for which it was collected, to respond to your request, maintain relevant records, resolve disputes, protect our legal interests or comply with applicable law. Retention periods may differ depending on the type of information and the reason it is held."}</p>
        <h3>{"11. Your Requests and Choices"}</h3>
        <p>{"Subject to applicable law, you may contact us to request access to or correction of personal information you have provided, withdraw a consent where processing is based on consent, unsubscribe from communications, or raise a privacy concern. We may need to verify your identity before acting on a request and may retain information where the law permits or requires us to do so."}</p>
        <h3>{"12. Children's Privacy"}</h3>
        <p>{"This website is intended for a general audience interested in fisheries, aquaculture, seafood and related industry information; it is not designed specifically for children. If you believe a child has provided personal information to us, please contact us so that we can review the matter and take appropriate action in accordance with applicable law."}</p>
        <h3>{"13. Changes to This Policy"}</h3>
        <p>{"We may revise this Privacy Policy to reflect changes to the website, the services we use or applicable legal requirements. The updated version will be published on this page with a revised effective date. We encourage visitors to review this page periodically."}</p>
        <h3>{"14. Contact Us About Privacy"}</h3>
        <p>{"For questions, requests or concerns about this Privacy Policy or the handling of personal information, contact us using the email address and postal address shown below."}</p>
        <h3>{"Website Operator and Privacy Contact"}</h3>
        <p>
          Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
        </p>
        <p>
          Phone: <a href={`tel:${CONTACT_PHONE_LINK}`}>{CONTACT_PHONE}</a>
        </p>
        <p>{"Address: Myrah Avenue, 4D, Siddhi Vinayak Nagar, Ayyappa Society, Madhapur, Hyderabad, Telangana 500081, India."}</p>
        <Link className="outline-action" href="/contact">
          Contact Us
        </Link>
      </article>
    </>
  );
}
