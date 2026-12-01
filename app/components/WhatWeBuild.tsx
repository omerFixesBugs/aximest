import Link from "next/link";
import { ArrowUpRight } from "./Icons";
import { services } from "../lib/site";
import styles from "./WhatWeBuild.module.css";

/* thin line icons, drawn like the site's arrows: currentColor, 1.2 stroke */
const ICONS: Record<string, React.ReactNode> = {
  websites: (
    <>
      <rect x="2.5" y="4.5" width="19" height="15" rx="1.5" />
      <path d="M2.5 8.5h19M5.5 6.5h.01M7.5 6.5h.01M6 12h7M6 15h4" />
    </>
  ),
  "enterprise-software": (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="13.5" y="3.5" width="7" height="7" rx="1" />
      <rect x="3.5" y="13.5" width="7" height="7" rx="1" />
      <path d="M13.5 15.5h7M13.5 18.5h5" />
    </>
  ),
  "mobile-apps": (
    <>
      <rect x="6.5" y="2.5" width="11" height="19" rx="2" />
      <path d="M10.5 18.5h3M9 7h6M9 10h4" />
    </>
  ),
  ai: (
    <>
      <path d="M12 3.5l1.9 4.6 4.6 1.9-4.6 1.9L12 16.5l-1.9-4.6-4.6-1.9 4.6-1.9z" />
      <path d="M18.5 15.5l.8 1.9 1.9.8-1.9.8-.8 1.9-.8-1.9-1.9-.8 1.9-.8z" />
    </>
  ),
  games: (
    <>
      <path d="M7 7.5h10a4.5 4.5 0 0 1 4.3 5.8l-1 3.5a2.3 2.3 0 0 1-3.9.9L14.5 15.5h-5l-1.9 2.2a2.3 2.3 0 0 1-3.9-.9l-1-3.5A4.5 4.5 0 0 1 7 7.5z" />
      <path d="M8 10.5v3M6.5 12h3M15.5 11h.01M17 13h.01" />
    </>
  ),
  "seo-marketing": (
    <>
      <circle cx="10.5" cy="10.5" r="6" />
      <path d="M15 15l5.5 5.5M8 12.5l2-2 1.5 1.5L14 9" />
    </>
  ),
};

/** Right under the hero: what we make, in six words a visitor gets at a glance. */
export default function WhatWeBuild() {
  const items = services.filter((s) => s.short);

  return (
    <nav className={styles.strip} aria-label="What we build">
      <p className={styles.label}>What we build</p>
      <ul className={styles.list}>
        {items.map((s) => (
          <li key={s.id}>
            <Link href={s.slug} className={styles.item}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={styles.icon}
                aria-hidden="true"
              >
                {ICONS[s.id]}
              </svg>
              <span className={styles.name}>{s.short}</span>
              <span className={styles.arrow} aria-hidden="true">
                <ArrowUpRight />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
