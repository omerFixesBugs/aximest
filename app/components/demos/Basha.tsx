"use client";

import { useEffect, useState } from "react";
import styles from "../ProductDemo.module.css";
import type { DemoProps } from "./kit";

export const BASHA_URL = "https://basha-scan.netlify.app/";

/** How long to wait for the live site before showing the fallback. */
const TIMEOUT_MS = 8000;

/**
 * BashaScan is live, so instead of a mock we frame the real site: a browser
 * window on desktop, a phone below 700px. If it doesn't load, visitors get a
 * message and a link to open it in a new tab.
 */
export default function Basha({ on }: DemoProps) {
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    const id = window.setTimeout(() => setState((s) => (s === "loading" ? "failed" : s)), TIMEOUT_MS);
    return () => window.clearTimeout(id);
  }, []);

  const open = (
    <a href={BASHA_URL} target="_blank" rel="noopener" className={styles.openSite}>
      Open full site ↗
    </a>
  );

  return (
    <div className={styles.basha}>
      <div className={styles.bashaBar}>
        <span>Live site, not sample data. Try a search right here.</span>
        {open}
      </div>
      <div className={styles.frame} data-state={state}>
        {state === "failed" ? (
          <div className={styles.frameNote}>
            <p>The live site didn&apos;t load here. It may be blocked on your network.</p>
            {open}
          </div>
        ) : (
          <>
            {state === "loading" ? (
              <p className={styles.frameNote} role="status">
                Loading BashaScan…
              </p>
            ) : null}
            {on ? (
              <iframe
                src={BASHA_URL}
                title="BashaScan live site"
                loading="lazy"
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                referrerPolicy="strict-origin-when-cross-origin"
                onLoad={() => setState("ready")}
              />
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
