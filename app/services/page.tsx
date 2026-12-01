import type { Metadata } from "next";
import PageTheme from "../components/PageTheme";
import PageHero from "../components/PageHero";
import Accordion from "../components/Accordion";
import { serviceDetail, services, site } from "../lib/site";
// same spacing as the projects list
import styles from "../projects/projects.module.css";

export const metadata: Metadata = {
  title: "Services",
  description: `Websites, business software, mobile apps, AI, games and digital marketing: every service ${site.name} offers.`,
};

/** Every service in one list; the home page stack only has room for six. */
export default function ServicesPage() {
  return (
    <>
      <PageTheme base="dark" />

      <PageHero
        title="Services"
        statement="What we build, in plain words."
        note={`${services.length} services, from your first website to the systems that run your business.`}
        rule={false}
      />

      <section className={styles.list}>
        <Accordion
          rows={services.map((s) => ({
            n: s.index.slice(2),
            name: s.title,
            kind: `${serviceDetail[s.id].items.length} services`,
            body: s.description,
            link: { href: s.slug, label: `Explore ${serviceDetail[s.id].items.length} services` },
          }))}
        />
      </section>
    </>
  );
}
