"use client";

import Link from "next/link";
import {
  Suspense, lazy, useCallback, useEffect, useRef, useState,
  type ComponentType, type LazyExoticComponent,
} from "react";
import type { DemoProps } from "./demos/kit";
import { cardGrids } from "../lib/site";
import ScrambleText from "./Scramble";
import { ArrowRight, ArrowUpRight } from "./Icons";
import styles from "./ProductDemo.module.css";

/** The products section's own cards, so the tabs follow any rename there. */
const PRODUCTS = cardGrids.find((g) => g.id === "products")!.items;

/** How long each product stays up before the next one fades in. */
const SLIDE_MS = 6500;

/**
 * One entry per product, in the products list's order. Each demo is its own
 * chunk, loaded only when its tab is shown; its sample data sits in demos/data.
 * `own` demos draw their own navigation (Aximest One's top bar, BashaScan's site).
 */
const SCREENS: {
  Screen: LazyExoticComponent<ComponentType<DemoProps>>;
  url: string;
  nav: string[];
  own?: boolean;
  /** One thing to try, shown beside the window on the home page. */
  hint: string;
}[] = [
  {
    Screen: lazy(() => import("./demos/Erp")),
    url: "erp.demo.aximest.app/overview",
    hint: "Open Orders, click an order to see what is in it, then mark it as shipped.",
    nav: ["Overview", "Orders", "Inventory", "Customers", "Automations", "Reports"],
  },
  {
    Screen: lazy(() => import("./demos/Crm")),
    url: "crm.demo.aximest.app/pipeline",
    hint: "Click a deal on the board and move it to the next stage.",
    nav: ["Pipeline", "Contacts", "Companies", "Tasks", "Sequences", "Reports"],
  },
  {
    Screen: lazy(() => import("./demos/Pulse")),
    url: "pulse.demo.aximest.app/regions",
    hint: "Pick a region to filter the numbers, then click an account.",
    nav: ["Overview", "Regions", "Products", "Customers", "Sources", "Alerts"],
  },
  {
    Screen: lazy(() => import("./demos/Inbox")),
    url: "inbox.demo.aximest.app/support",
    hint: "Click an email to read the reply the AI drafted, then approve it.",
    nav: ["Support", "Sales", "Billing", "Escalated", "Rules", "Analytics"],
  },
  {
    Screen: lazy(() => import("./demos/One")),
    url: "one.demo.aximest.app",
    hint: "Go to Register, add a few products and complete a sale. Then check how the stock went down.",
    nav: ["Overview", "Register", "Inventory", "Outlets", "Suppliers", "Reports"],
    own: true,
  },
  {
    Screen: lazy(() => import("./demos/School")),
    url: "school.demo.aximest.app",
    hint: "Open Fees and mark a fee as paid, or open Exams and click a student for their marksheet.",
    nav: ["Overview", "Students", "Fees", "Exams", "Attendance"],
  },
  {
    Screen: lazy(() => import("./demos/Travel")),
    url: "travel.demo.aximest.app",
    hint: "Open Leads and move a client to the next stage, or open Accounts to mark an invoice paid.",
    nav: ["Overview", "Leads", "Bookings", "Accounts"],
  },
  {
    Screen: lazy(() => import("./demos/Basha")),
    url: "basha-scan.netlify.app",
    hint: "This is the live site, not a mock. Describe the flat you want and try a search.",
    nav: [],
    own: true,
  },
];

/** Mounts with the demo's code (inside its Suspense), then arms the entry animations a frame later. */
function Arm({ onArm }: { onArm: () => void }) {
  useEffect(() => {
    const raf = requestAnimationFrame(onArm);
    return () => cancelAnimationFrame(raf);
  }, [onArm]);
  return null;
}

/** The active product's screen: its nav, its views and the entry animations. */
function Slide({
  index,
  ready,
  view,
  go,
  toast,
}: {
  index: number;
  ready: boolean;
  view: number;
  go: (v: number) => void;
  toast: () => void;
}) {
  const { Screen, nav, own } = SCREENS[index];
  const [armed, setArmed] = useState(false);
  const arm = useCallback(() => setArmed(true), []);
  const on = ready && armed;

  return (
    <div className={styles.body} data-on={on || undefined} data-own={own || undefined}>
      {own ? null : (
        <nav className={styles.nav} aria-label={`${PRODUCTS[index].title} views`}>
          <span className={styles.navTitle}>{PRODUCTS[index].title}</span>
          {nav.map((n, j) => (
            <button key={n} type="button" aria-current={j === view ? "page" : undefined} onClick={() => go(j)}>
              {n}
            </button>
          ))}
        </nav>
      )}
      <div className={styles.main}>
        <Suspense fallback={<p className={styles.loading}>Loading demo…</p>}>
          <Screen on={on} view={view} go={go} toast={toast} />
          <Arm onArm={arm} />
        </Suspense>
      </div>
    </div>
  );
}

/**
 * Our products, one after another, in the same app window. Every number is
 * sample data; the caption and the tag in the window bar say so. A progress
 * line under the active tab times each slide, and its animationend moves on.
 * With `only`, it shows that one product and no tabs (the product pages).
 */
export default function ProductDemo({ only }: { only?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(only ?? 0);
  const [view, setView] = useState(0);
  // bumping it remounts the demo, which puts its sample data back
  const [reset, setReset] = useState(0);
  // once someone uses a demo, the slideshow stops so it never switches under them
  const [held, setHeld] = useState(false);
  const [toast, setToast] = useState(false);
  const toastTimer = useRef(0);
  const count = Math.min(PRODUCTS.length, SCREENS.length);
  const tabs = useRef<HTMLDivElement>(null);

  const pick = (i: number) => {
    setActive(i);
    setView(0);
  };
  const showToast = useCallback(() => {
    setToast(true);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(false), 2600);
  }, []);
  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  // the tab bar scrolls sideways when the tabs don't fit; keep the active one in view
  useEffect(() => {
    const bar = tabs.current;
    const tab = bar?.children[active] as HTMLElement | undefined;
    if (!bar || !tab || bar.scrollWidth <= bar.clientWidth) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    bar.scrollTo({ left: tab.offsetLeft, behavior: still ? "auto" : "smooth" });
  }, [active]);

  // the slideshow starts the first time the window scrolls into view
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setReady(true);
        io.disconnect();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const title = PRODUCTS[active].title;

  return (
    <div
      className={styles.demo}
      ref={ref}
      data-ready={ready}
      data-auto={(ready && !held) || undefined}
      style={{ ["--slide" as string]: `${SLIDE_MS}ms` }}
    >
      <p className={styles.caption}>
        <span>Product demo</span>
        <span>
          {only === undefined
            ? `${String(count).padStart(2, "0")} products. Click around: it's sample data`
            : "Click around: it's sample data"}
        </span>
      </p>

      {only === undefined ? (
        <div className={styles.tabs} ref={tabs} role="tablist" aria-label="Product demos">
          {PRODUCTS.slice(0, count).map((p, i) => (
            <button
              key={p.title}
              type="button"
              role="tab"
              id={`demo-tab-${i}`}
              aria-selected={i === active}
              aria-controls="demo-window"
              className={styles.tab}
              onClick={() => {
                setHeld(true);
                pick(i);
              }}
            >
              <span className={styles.tabIndex}>
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className={styles.tabName}>{p.title}</span>
              <i
                className={styles.progress}
                onAnimationEnd={() => pick((active + 1) % count)}
              />
            </button>
          ))}
        </div>
      ) : null}

      <div className={styles.stage} data-split={only === undefined || undefined}>
      <div
        className={styles.app}
        id="demo-window"
        role={only === undefined ? "tabpanel" : "region"}
        aria-labelledby={only === undefined ? `demo-tab-${active}` : undefined}
        aria-label={only === undefined ? undefined : `${title} demo`}
        onPointerDown={() => setHeld(true)}
        onKeyDown={() => setHeld(true)}
      >
        <div className={styles.bar}>
          <span className={styles.dots} aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          <ScrambleText key={SCREENS[active].url} className={styles.url}>
            {SCREENS[active].url}
          </ScrambleText>
          {SCREENS[active].nav.length ? (
            <button
              type="button"
              className={styles.reset}
              onClick={() => {
                setReset((r) => r + 1);
                setView(0);
              }}
            >
              Reset demo
            </button>
          ) : null}
          <span className={styles.live}>{SCREENS[active].nav.length ? "Sample data" : "Live site"}</span>
        </div>

        <div className={styles.slides}>
          <Slide
            key={`${active}-${reset}`}
            index={active}
            ready={ready}
            view={view}
            go={setView}
            toast={showToast}
          />
          <p className={styles.toast} role="status" data-show={toast || undefined}>
            {toast ? "This is a demo with sample data." : ""}
          </p>
        </div>
      </div>

      {/* home page: what the product is and what to try, beside the window */}
      {only === undefined ? <About key={active} index={active} /> : null}
      </div>
    </div>
  );
}

/**
 * The panel beside the window. It is keyed by product, so every switch plays
 * the site's own entrances again: mono labels scramble, the name rises out of
 * its mask, the copy fades up and the features slide in with their rules
 * drawing across, a beat apart.
 */
function About({ index }: { index: number }) {
  const p = PRODUCTS[index];
  const [shown, setShown] = useState(false);
  // a frame after mount, so the transitions run from their hidden state
  useEffect(() => {
    const raf = requestAnimationFrame(() => setShown(true));
    return () => cancelAnimationFrame(raf);
  }, []);
  const d = (n: number) => ({ ["--d" as string]: `${n * 0.08}s` });

  return (
    <aside className={styles.about} data-in={shown || undefined} aria-label={`About ${p.title}`}>
      <p className={styles.aboutCode}>
        <ScrambleText>{`PRD ${String(index + 1).padStart(3, "0")}`}</ScrambleText>
        {p.tag ? <ScrambleText delay={0.1}>{p.tag}</ScrambleText> : null}
      </p>
      <h3 className={styles.aboutTitle}>
        <span>{p.title}</span>
      </h3>
      <p className={styles.aboutLead} data-rise style={d(2)}>
        {p.headline ?? p.body}
      </p>
      <p className={styles.aboutBody} data-rise style={d(3)}>
        {p.intro}
      </p>
      <ol className={styles.aboutPoints}>
        {p.points.map((point, i) => (
          <li key={point} style={d(4 + i)}>
            <ScrambleText delay={0.3 + i * 0.08}>{String(i + 1).padStart(2, "0")}</ScrambleText>
            {point}
          </li>
        ))}
      </ol>
      <p className={styles.aboutHint} data-rise style={d(8)}>
        <ScrambleText delay={0.5}>Try it</ScrambleText>
        {SCREENS[index].hint}
      </p>
      <div className={styles.aboutLinks} data-rise style={d(9)}>
        <Link href={`/products/${p.slug}`}>
          Explore {p.title}
          <span className={styles.aboutIcon}>
            <ArrowRight />
          </span>
        </Link>
        {p.url ? (
          <a href={p.url} target="_blank" rel="noopener">
            Visit live site
            <span className={styles.aboutIcon}>
              <ArrowUpRight />
            </span>
          </a>
        ) : null}
      </div>
    </aside>
  );
}
