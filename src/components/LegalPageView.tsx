import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import type { LegalContentBlock, LegalPageContent } from "@/lib/legalPageContent";
import styles from "@/app/privacy-policy/privacy.module.css";

function ContactBlock({ block }: { block: Extract<LegalContentBlock, { type: "contact" }> }) {
  const phoneHref = `tel:${block.phone.replace(/[^\d+]/g, "")}`;
  const emailHref = `mailto:${encodeURIComponent(block.email)}`;

  if (block.style === "inline") {
    const whatsappHref = `https://wa.me/${block.phone.replace(/\D/g, "")}`;
    return (
      <p className={styles.paragraph}>
        <strong>{block.brandName}</strong>
        <br />
        {block.address}
        <br />
        Phone / WhatsApp:{" "}
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "#db2777", fontWeight: 600 }}
        >
          {block.phone}
        </a>
        <br />
        Email:{" "}
        <a href={emailHref} style={{ color: "#db2777", fontWeight: 600 }}>
          {block.email}
        </a>
      </p>
    );
  }

  const whatsappHref = `https://wa.me/${block.whatsapp.replace(/\D/g, "")}`;

  return (
    <>
      <h3 className={styles.brandName}>{block.brandName}</h3>
      <div className={styles.contactRow} aria-label="Contact Channels">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className={styles.contactLink}
          aria-label={`WhatsApp: ${block.whatsapp}`}
        >
          <span className={styles.contactIcon} aria-hidden="true">
            <svg width="19" height="19" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M13.6687 2.32548C12.9307 1.58618 12.0526 0.99997 11.0854 0.600797C10.1181 0.201625 9.08084 -0.00257541 8.03371 2.45181e-05C3.64281 2.45181e-05 0.0683305 3.55665 0.0665557 7.92847C0.0665557 9.32569 0.433055 10.6893 1.12967 11.8923L0 16L4.22318 14.8969C5.39162 15.5291 6.7002 15.8609 8.03016 15.8622H8.03371C12.4237 15.8622 15.9982 12.3056 16 7.93377C16.0028 6.89206 15.7982 5.86011 15.3981 4.89751C14.998 3.93491 14.4102 3.06074 13.6687 2.32548ZM8.03371 14.5242H8.03104C6.84506 14.5241 5.68093 14.2066 4.66067 13.6048L4.41929 13.4617L1.91325 14.1161L2.58147 11.6847L2.4244 11.4356C1.76141 10.385 1.4104 9.16916 1.41187 7.92847C1.41364 4.29501 4.3838 1.33895 8.03637 1.33895C8.90635 1.33639 9.76816 1.5059 10.5718 1.83764C11.3754 2.16938 12.1047 2.65673 12.7174 3.27138C13.3339 3.88259 13.8224 4.60933 14.1549 5.4096C14.4875 6.20986 14.6573 7.06778 14.6547 7.93377C14.6529 11.5672 11.6827 14.5242 8.03371 14.5242ZM11.6659 9.588C11.4662 9.4882 10.4883 9.00951 10.3055 8.94327C10.1227 8.87703 9.99133 8.84435 9.85822 9.04218C9.72511 9.24002 9.34352 9.68603 9.22727 9.81851C9.11102 9.95099 8.99477 9.96689 8.79599 9.86797C8.59721 9.76905 7.95562 9.55974 7.19511 8.88497C6.6032 8.35947 6.20387 7.71121 6.08762 7.51249C5.97137 7.31377 6.0752 7.2069 6.17547 7.10798C6.2651 7.01967 6.37425 6.87659 6.47364 6.76089C6.57303 6.64519 6.60587 6.56305 6.67242 6.43057C6.73898 6.29809 6.70614 6.18239 6.65556 6.08348C6.60587 5.98368 6.20742 5.00863 6.04148 4.61207C5.88085 4.22788 5.71668 4.27911 5.59422 4.27381C5.46739 4.26874 5.34046 4.26639 5.21352 4.26674C5.11262 4.26951 5.01337 4.29289 4.92193 4.33544C4.83049 4.37798 4.74881 4.43877 4.68197 4.51404C4.49916 4.71276 3.98535 5.19145 3.98535 6.1665C3.98535 7.14155 4.69883 8.08392 4.79822 8.2164C4.89761 8.34888 6.2021 10.3493 8.19876 11.2078C8.67442 11.4118 9.04535 11.5337 9.33376 11.6255C9.8103 11.7766 10.2442 11.7545 10.5877 11.7041C10.9701 11.6476 11.7653 11.2254 11.9312 10.7626C12.0971 10.2999 12.0971 9.9033 12.0475 9.82028C11.9978 9.73726 11.8638 9.68692 11.6659 9.588Z"
                fillRule="evenodd"
                clipRule="evenodd"
                fill="#086123"
              />
            </svg>
          </span>
          <span>{block.whatsapp}</span>
        </a>

        <a
          href={phoneHref}
          className={styles.contactLink}
          aria-label={`Call: ${block.phone}`}
        >
          <span className={styles.contactIcon} aria-hidden="true">
            <svg width="17" height="17" viewBox="0 0 14 14" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M4.50898 0.673273C4.29844 0.164679 3.74336 -0.106024 3.21289 0.0388978L0.806641 0.695148C0.330859 0.826398 0 1.25843 0 1.75062C0 8.51546 5.48516 14.0006 12.25 14.0006C12.7422 14.0006 13.1742 13.6698 13.3055 13.194L13.9617 10.7877C14.1066 10.2573 13.8359 9.70218 13.3273 9.49163L10.7023 8.39788C10.2566 8.21194 9.73984 8.34046 9.43633 8.71507L8.33164 10.0631C6.40664 9.15257 4.84805 7.59398 3.9375 5.66898L5.28555 4.56702C5.66016 4.26077 5.78867 3.74671 5.60273 3.30101L4.50898 0.676007V0.673273Z"
                fill="#086123"
              />
            </svg>
          </span>
          <span>{block.phone}</span>
        </a>

        <a
          href={emailHref}
          className={styles.contactLink}
          aria-label={`Email: ${block.email}`}
        >
          <span className={styles.contactIcon} aria-hidden="true">
            <svg
              width="19"
              height="19"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#16a34a"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="20" height="16" x="2" y="4" rx="2" />
              <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
            </svg>
          </span>
          <span>{block.email}</span>
        </a>
      </div>
    </>
  );
}

function ContentBlock({ block }: { block: LegalContentBlock }) {
  if (block.type === "paragraph") {
    return <p className={styles.paragraph}>{block.text}</p>;
  }
  if (block.type === "subheading") {
    return <h3 className={styles.subsectionHeading}>{block.text}</h3>;
  }
  if (block.type === "list") {
    return (
      <ul className={styles.bulletList}>
        {block.items.map((item, index) => (
          <li className={styles.bulletItem} key={index}>
            {item.label && (
              <>
                <strong className={styles.bulletLabel}>{item.label}:</strong>{" "}
              </>
            )}
            {item.text}
          </li>
        ))}
      </ul>
    );
  }
  return <ContactBlock block={block} />;
}

export default function LegalPageView({ content }: { content: LegalPageContent }) {
  return (
    <div className={styles.pageWrapper}>
      <Navbar />
      <main className={styles.mainContent}>
        <header className={styles.headerSection}>
          <h1 className={styles.pageTitle}>{content.title}</h1>
        </header>
        <div className={styles.contentContainer}>
          {content.sections.map((section, index) => (
            <section
              key={index}
              className={styles.policySection}
              aria-labelledby={`section-${index + 1}`}
            >
              <h2 id={`section-${index + 1}`} className={styles.sectionHeading}>
                {section.heading}
              </h2>
              {section.blocks.map((block, blockIndex) => (
                <ContentBlock key={`${index}-${blockIndex}`} block={block} />
              ))}
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
