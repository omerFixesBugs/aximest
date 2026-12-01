"use client";

import Link from "next/link";
import SectionHead from "./SectionHead";
import ScrambleText, { scrambleWithin } from "./Scramble";
import { ArrowRight } from "./Icons";
import { useInView } from "../hooks/useInView";
import { useRevealGroup } from "../hooks/useReveal";
import type { ReactNode } from "react";
import { cardGrids } from "../lib/site";
import styles from "./CardGrid.module.css";

/**
 * Section head over a three-up grid of grey cards. The cards rise in by
 * column once the grid reaches the viewport; hovering re-shuffles the label.
 */
/** Our own products and client work, for industry cards that point to them. */
const products = cardGrids.find((g) => g.id === "products")!;
const work = cardGrids.find((g) => g.id === "clients")!;

export default function CardGrid({
  grid,
  children,
}: {
  grid: (typeof cardGrids)[number];
  /** Shown between the head and the cards. */
  children?: ReactNode;
}) {
  const ref = useRevealGroup<HTMLElement>();
  const list = useInView<HTMLOListElement>();

  return (
    <section className={styles.section} id={grid.id} ref={ref}>
      <SectionHead
        label={grid.label}
        title={grid.title}
        aside={<span className={styles.aside}>{grid.aside}</span>}
      />

      {children}

      <ol className={styles.list} ref={list} data-wide={grid.wide || undefined}>
        {grid.items.map((item, i) => {
          const product = item.product ? products.items.find((p) => p.slug === item.product) : undefined;
          const project = item.project ? work.items.find((p) => p.slug === item.project) : undefined;
          return (
          <li
            key={item.title}
            className={styles.item}
            style={{ ["--stagger" as string]: `${(i % (grid.wide ? 4 : 3)) * 0.08}s` }}
          >
            <article
              className={styles.card}
              data-own={product ? true : undefined}
              onMouseEnter={(e) => scrambleWithin(e.currentTarget)}
            >
              <Link href={`${grid.base}/${item.slug}`} className={styles.link} aria-label={item.title} />
              <div className={styles.header}>
                <p className={styles.label}>
                  <ScrambleText>{grid.code}</ScrambleText>
                  <span>{String(i + 1).padStart(3, "0")}</span>
                </p>
                {product ? (
                  <span className={styles.badge}>Our product</span>
                ) : (
                  <i className={styles.indicator} aria-hidden="true" />
                )}
              </div>
              <div className={styles.content}>
                <h3 className={styles.title}>{item.title}</h3>
                <p className={styles.body}>{item.body}</p>
              </div>
              {product ? (
                <Link href={`${products.base}/${product.slug}`} className={styles.product}>
                  <span>Our product: {product.title}</span>
                  <span className={styles.arrow}>
                    <ArrowRight />
                  </span>
                </Link>
              ) : null}
              {project ? (
                <Link href={`${work.base}/${project.slug}`} className={styles.product}>
                  <span>Our project: {project.title}</span>
                  <span className={styles.arrow}>
                    <ArrowRight />
                  </span>
                </Link>
              ) : null}
              <div className={styles.footer} aria-hidden="true">
                <ScrambleText>Explore</ScrambleText>
                <span className={styles.arrow}>
                  <ArrowRight />
                </span>
              </div>
            </article>
          </li>
          );
        })}
      </ol>
    </section>
  );
}
