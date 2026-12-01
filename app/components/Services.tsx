"use client";

import Link from "next/link";
import SectionHead from "./SectionHead";
import Button from "./Button";
import ServiceGlyph from "./ServiceGlyph";
import ScrambleText from "./Scramble";
import { ArrowRight } from "./Icons";
import { useRevealGroup } from "../hooks/useReveal";
import { homeServices, serviceDetail, services } from "../lib/site";
import styles from "./Services.module.css";

/** How many sub-services a card leads to: its own, or all of its linked services'. */
const count = (href: string, links?: { href: string }[]) =>
  (links ?? [{ href }]).reduce(
    (n, l) => n + serviceDetail[services.find((s) => s.slug === l.href)!.id].items.length,
    0,
  );

export default function Services() {
  // seven cards: the stack pins each 4em below the last, and seven still fit a laptop screen
  const shown = homeServices;

  const ref = useRevealGroup<HTMLElement>();

  return (
    <section className={styles.section} id="services" ref={ref}>
      <SectionHead
        label="Services"
        title="Tech stacks for a rapidly evolving world:"
        count={`/${String(services.length).padStart(3, "0")}`}
      />

      {/* Stacked list: every card pins at the top and is nudged down by its
          own index, so the headers pile up one under the next. */}
      <ol
        className={styles.list}
        style={{ ["--total-items" as string]: String(shown.length) }}
      >
        {shown.map((service, i) => (
          <li
            key={service.title}
            className={styles.item}
            style={{ ["--scroll-index" as string]: String(i) }}
          >
            <article className={styles.card}>
              <ScrambleText className={styles.index}>
                {`S/${String(i + 1).padStart(3, "0")}`}
              </ScrambleText>

              <h3 className={styles.title}>
                <Link href={service.href} className={styles.titleLink}>
                  <span className={styles.titleMask} data-reveal="mask">
                    <span>{service.title}</span>
                  </span>
                </Link>
              </h3>

              <div className={styles.content}>
                <p className={styles.body} data-reveal>
                  {service.description}
                </p>

                <span data-reveal>
                  <Button
                    href={service.links ? "/services" : service.href}
                    icon={<ArrowRight />}
                    className={styles.button}
                  >
                    {`Explore ${count(service.href, service.links)} Services`}
                  </Button>
                </span>

                {/* the combined card: one link per service it gathers */}
                {service.links ? (
                  <ul className={styles.links} data-reveal>
                    {service.links.map((l) => (
                      <li key={l.href}>
                        <Link href={l.href}>
                          {l.label}
                          <span className={styles.linkArrow}>
                            <ArrowRight />
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>

              <Link
                href={service.href}
                className={styles.media}
                tabIndex={-1}
                aria-hidden="true"
              >
                <span className={styles.glyph}>
                  <ServiceGlyph id={service.id} />
                </span>
              </Link>
            </article>
          </li>
        ))}
      </ol>

      <div className={styles.all}>
        <p>Every service on one page, with what each one includes.</p>
        <Button href="/services" icon={<ArrowRight />}>
          {`See all ${services.length} services`}
        </Button>
      </div>
    </section>
  );
}
