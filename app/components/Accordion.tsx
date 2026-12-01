"use client";

import Link from "next/link";
import { useState } from "react";
import { useInView } from "../hooks/useInView";
import ScrambleText from "./Scramble";
import { ArrowRight } from "./Icons";
import styles from "./Accordion.module.css";

export type AccordionRow = {
  n: string;
  name: string;
  kind: string;
  body: string;
  /** Shown under the text once the row is open. */
  link?: { href: string; label: string };
};

/** Numbered rows separated by dashed rules; each opens in place. */
export default function Accordion({
  rows,
  compact,
}: {
  rows: AccordionRow[];
  compact?: boolean;
}) {
  const [open, setOpen] = useState<string | null>(null);
  const ref = useInView<HTMLOListElement>();

  return (
    <ol className={styles.list} ref={ref} data-compact={compact || undefined}>
      {rows.map((row, i) => {
        const isOpen = open === row.n;
        return (
          <li
            key={row.n}
            className={styles.row}
            style={{ ["--index" as string]: String(i) }}
          >
            <button
              type="button"
              className={styles.head}
              aria-expanded={isOpen}
              aria-controls={`acc-${row.n}`}
              onClick={() => setOpen(isOpen ? null : row.n)}
            >
              <span className={styles.mask}>
                <span className={styles.num}>{row.n}</span>
              </span>
              <span className={styles.mask}>
                <span className={styles.name}>{row.name}</span>
              </span>
              <ScrambleText className={styles.kind} delay={i * 0.06 + 0.1}>
                {row.kind}
              </ScrambleText>
              <span className={styles.plus} data-open={isOpen} aria-hidden="true">
                <i />
                <i />
              </span>
            </button>

            <div className={styles.panel} data-open={isOpen} id={`acc-${row.n}`}>
              <div className={styles.panelInner}>
                <p>{row.body}</p>
                {row.link ? (
                  <Link href={row.link.href} className={styles.link} tabIndex={isOpen ? undefined : -1}>
                    {row.link.label}
                    <span className={styles.linkIcon}>
                      <ArrowRight />
                    </span>
                  </Link>
                ) : null}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
