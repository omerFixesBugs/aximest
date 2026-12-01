"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Button from "./Button";
import Media from "./Media";
import ScrambleText from "./Scramble";
import { ArrowRight } from "./Icons";
import { cardGrids, projects } from "../lib/site";
import styles from "./WorkTornado.module.css";

const products = cardGrids.find((g) => g.id === "products")!;

/**
 * Live work people can open: products flagged `selectedWork` (BashaScan),
 * then every project with a live site (the websites and games). The other
 * products already have the demo above; projects without a site stay on
 * /projects. Each card opens its own page, which links on to the live site.
 */
const work = [
  ...products.items
    .filter((p) => p.selectedWork)
    .map((p) => ({ name: p.title, kind: p.tag ?? p.category ?? "", body: p.body, image: p.image, href: `${products.base}/${p.slug}` })),
  ...projects
    .filter((p) => p.url)
    .map((p) => ({ name: p.name, kind: p.kind, body: p.body, image: p.image, href: `/work/${p.slug}` })),
].map((w, i) => ({ ...w, n: String(i + 1).padStart(2, "0") }));

const COUNT = `/${String(work.length).padStart(3, "0")}`;

/* ------------------------------------------------------------------
   Helix geometry. Each card sits ROTATION_ANGLE further around a
   vertical axis than the one below it and CARD_Y_SPACING of a card
   height higher. Radius and card size are both in `em` off the stage's
   font-size, so the whole thing scales from one clamp().
   ------------------------------------------------------------------ */
const ROTATION_ANGLE = 40;
const CARD_Y_SPACING = 0.35;
const EDGE_OFFSET = 2;
const ORBIT_DEPTH = 45;
const EDGE_FADE = 0.5;
const BACK_DARKNESS = 0.75;
const BACK_BLUR = 0.5;

/** Viewport heights of scroll per step of the rotation. */
const SCROLL_PER_CARD = 0.33;
/**
 * Viewport heights the last card holds fully in front once the rotation has
 * finished. Without it the climb would begin on the very frame the rotation
 * ends — and because the helix eases toward its target rather than snapping to
 * it, the last card is still settling at that point. This is the beat where it
 * sits square to the viewer before anything rises over it.
 */
const HOLD = 0.5;
/**
 * Viewport heights of section left over after the hold. The next section is
 * pulled up by exactly this much (see `.climb` in page.module.css), so it rides
 * up over the pinned stage instead of the stage scrolling away to an empty
 * screen — and it costs the page no extra length.
 */
const CLIMB = 1;
/** How far the helix lags its scrubbed target each frame. */
const FOLLOW_EASE = 0.16;
/** Same, while a finger or mouse is holding it: close enough to feel direct. */
const DRAG_EASE = 0.45;

/* Grab-and-spin, layered over the scrubbed position as an offset. The stack
   moves with the pointer (one card per card gap dragged), then coasts on the
   release speed. */
const FLING_FRICTION = 0.9;
const MAX_FLING = 0.4;
const DRAG_MINIMUM = 6;

const MIN_BATCHES = 2;
const MAX_BATCHES = 4;

const clamp = (min: number, max: number, v: number) =>
  Math.max(min, Math.min(max, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** power2.inOut, for the edge fade. */
const easeInOut = (t: number) =>
  t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

export default function WorkTornado() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [batches, setBatches] = useState(MIN_BATCHES);

  useEffect(() => {
    const sectionEl = section.current;
    const stageEl = stage.current;
    if (!sectionEl || !stageEl) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const blur = window.matchMedia("(min-width: 1024px) and (pointer: fine)").matches;

    const cards = Array.from(
      stageEl.querySelectorAll<HTMLElement>("[data-card]"),
    );
    if (!cards.length) return;

    const state = {
      amount: cards.length,
      progress: 0,
      /** Where scroll position alone says the helix should be. */
      scrollTarget: 0,
      /** What dragging has added to that. Persists on release. */
      dragOffset: 0,
      /** Cards per frame left over from a fling. */
      dragVelocity: 0,
      dragging: false,
      cardHeight: 0,
      cardGap: 0,
      em: 16,
      stageHeight: 0,
      /** The card nearest the front; its Explore is the one that can be clicked. */
      front: cards[0],
    };

    function measure() {
      state.em = parseFloat(getComputedStyle(stageEl!).fontSize) || 16;
      state.cardHeight = cards[0].offsetHeight || state.em * 37.5;
      state.cardGap = state.cardHeight * CARD_Y_SPACING;
      state.stageHeight = stageEl!.offsetHeight;
      state.amount = cards.length;
    }

    /** How many repeats of the deck it takes to cover the stage plus run-off. */
    function neededBatches() {
      if (!state.cardGap) return MIN_BATCHES;
      const half = state.stageHeight * 0.5;
      const needed = half + state.cardHeight * (EDGE_OFFSET + EDGE_FADE);
      const perSide = Math.ceil(needed / state.cardGap) + 1;
      return clamp(
        MIN_BATCHES,
        MAX_BATCHES,
        Math.ceil((perSide * 2 + 1) / work.length),
      );
    }

    /** Cards past the edge shrink away rather than being clipped mid-frame. */
    function edgeScale(y: number) {
      const half = state.stageHeight * 0.5;
      const fadeStart = half + state.cardHeight * EDGE_OFFSET;
      const distance = state.cardHeight * EDGE_FADE;
      return easeInOut(clamp(0, 1, (fadeStart - Math.abs(y)) / distance));
    }

    function render() {
      const radius = ORBIT_DEPTH * state.em;
      let nearest = Infinity;

      cards.forEach((card, slot) => {
        // Wrap each slot into [-amount/2, amount/2] so the helix is endless:
        // a card walking off the top re-enters at the bottom.
        const loop =
          (((slot + state.progress) % state.amount) + state.amount) %
          state.amount;
        const index = loop > state.amount * 0.5 ? loop - state.amount : loop;

        const deg = index * ROTATION_ANGLE;
        const rad = (deg * Math.PI) / 180;
        const centre = 1 - Math.min(Math.abs(index) / (state.amount * 0.5), 1);
        const y = index * state.cardGap;
        const scale = edgeScale(y);
        const back = clamp(0, 1, (1 - Math.cos(rad)) * 0.5);

        card.style.transform =
          `translate(-50%, -50%) translate3d(${Math.sin(rad) * radius}px, ${y}px, ` +
          `${(Math.cos(rad) - 1) * radius}px) rotateY(${deg}deg) scale(${scale})`;
        // blur on every card each frame is too heavy for phones; dimming alone
        // still sinks the back of the helix
        card.style.filter = blur
          ? `brightness(${1 - back * BACK_DARKNESS}) blur(${back * BACK_BLUR}em)`
          : `brightness(${1 - back * BACK_DARKNESS})`;
        card.style.zIndex = String(Math.round(centre * 1000));
        card.style.visibility = "visible";
        if (Math.abs(index) < nearest) {
          nearest = Math.abs(index);
          state.front = card;
        }
      });
    }

    measure();
    render();

    const wanted = neededBatches();
    if (wanted !== batches) {
      setBatches(wanted);
      return;
    }

    const travel = work.length - 1;

    const readScroll = () => {
      const rect = sectionEl.getBoundingClientRect();
      // The rotation owns only the first stretch of the section; HOLD and
      // CLIMB follow it. Measuring against the rotation's own distance rather
      // than the section's keeps those two out of the scrub.
      const distance = state.stageHeight * travel * SCROLL_PER_CARD;
      if (distance <= 0) return;
      state.scrollTarget = -clamp(0, 1, -rect.top / distance) * travel;
    };

    let frame = 0;
    const tick = () => {
      if (!state.dragging && state.dragVelocity) {
        state.dragOffset += state.dragVelocity;
        state.dragVelocity *= FLING_FRICTION;
        if (Math.abs(state.dragVelocity) < 0.0005) state.dragVelocity = 0;
      }
      const target = state.scrollTarget + state.dragOffset;
      const next = lerp(state.progress, target, state.dragging ? DRAG_EASE : FOLLOW_EASE);
      if (Math.abs(next - state.progress) > 0.0001) {
        state.progress = next;
        render();
      }
      frame = requestAnimationFrame(tick);
    };

    // ---- grab and spin -------------------------------------------------
    let pointerId: number | null = null;
    let lastX = 0;
    let lastY = 0;
    let lastTime = 0;
    let travelled = 0;

    // Inside a preserve-3d stage the browser hit-tests to the stage, never the
    // transformed card, so the front card's Explore is hit-tested by hand.
    const ctaAt = (x: number, y: number) => {
      const cta = state.front.querySelector<HTMLElement>(`.${styles.cardCta}`);
      if (!cta) return null;
      const r = cta.getBoundingClientRect();
      return x >= r.left && x <= r.right && y >= r.top && y <= r.bottom ? cta : null;
    };

    const onHover = (e: PointerEvent) => {
      if (pointerId !== null) return;
      const over = Boolean(ctaAt(e.clientX, e.clientY));
      stageEl.style.cursor = over ? "pointer" : "grab";
      // lets the custom cursor grow as it does over any other link
      if (over) stageEl.dataset.cursor = "hover";
      else delete stageEl.dataset.cursor;
    };

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      pointerId = e.pointerId;
      lastX = e.clientX;
      lastY = e.clientY;
      lastTime = e.timeStamp;
      travelled = 0;
      state.dragVelocity = 0;
      stageEl.style.cursor = "grabbing";
    };

    const onMove = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      // Down and right both spin it forward. On a phone a vertical swipe is
      // the page's scroll, so sideways is how a finger spins it.
      const delta = e.pointerType === "touch" || Math.abs(dx) > Math.abs(dy) ? dx : dy;
      const dt = Math.max(1, e.timeStamp - lastTime);
      lastX = e.clientX;
      lastY = e.clientY;
      lastTime = e.timeStamp;
      travelled += Math.abs(delta);
      // A press that never travels DRAG_MINIMUM is a click, not a drag, so
      // the Explore links still work.
      if (travelled < DRAG_MINIMUM) return;
      state.dragging = true;
      const cards = delta / (state.cardGap || 1);
      state.dragOffset += cards;
      // release speed, in cards per 60fps frame
      state.dragVelocity = clamp(-MAX_FLING, MAX_FLING, (cards / dt) * 16.7);
    };

    const onUp = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      pointerId = null;
      state.dragging = false;
      // a pointer that stopped before letting go doesn't fling
      if (e.timeStamp - lastTime > 80) state.dragVelocity = 0;
      stageEl.style.cursor = "grab";
      // a press that never became a drag is a click; a touch the browser took
      // over for scrolling (pointercancel) is neither
      if (e.type === "pointerup" && travelled < DRAG_MINIMUM) {
        ctaAt(e.clientX, e.clientY)?.click();
      }
    };

    const onScroll = () => readScroll();

    let resizeTimer: ReturnType<typeof setTimeout>;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        measure();
        const next = neededBatches();
        if (next !== batches) setBatches(next);
        else {
          readScroll();
          render();
        }
      }, 150);
    };

    readScroll();
    state.progress = state.scrollTarget;
    render();

    stageEl.addEventListener("pointerdown", onDown);
    stageEl.addEventListener("pointermove", onHover);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    frame = requestAnimationFrame(tick);

    return () => {
      clearTimeout(resizeTimer);
      cancelAnimationFrame(frame);
      stageEl.removeEventListener("pointerdown", onDown);
      stageEl.removeEventListener("pointermove", onHover);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    };
  }, [batches]);

  const deck = Array.from({ length: batches }, () => work).flat();

  return (
    <>
      <section
        ref={section}
        id="work"
        className={styles.section}
        style={{
          height: `${
            (1 + (work.length - 1) * SCROLL_PER_CARD + HOLD + CLIMB) * 100
          }svh`,
        }}
      >
        <div className={styles.sticky}>
          <div className={styles.head}>
            <span className={styles.slash}>/</span>
            <ScrambleText className={styles.label} delay={0.1}>
              Selected Work
            </ScrambleText>
            <ScrambleText className={styles.count} delay={0.3}>
              {COUNT}
            </ScrambleText>
          </div>

          <h2 className={styles.title}>
            Real problems.
            <br />
            Systems that hold.
          </h2>

          <p className={styles.note}>
            Drag the stack, or keep scrolling — every project comes round.
          </p>

          {/* 3D stage. Card size, orbit radius and perspective all key off this
              one font-size, so the helix scales with the viewport. Inside a
              preserve-3d context the browser hit-tests to this container
              rather than the transformed card under the cursor, so the stage
              takes every press and ctaAt() works out whether it landed on the
              front card's Explore. */}
          <div className={styles.stage} ref={stage}>
            {deck.map((project, i) => {
              // The deck repeats to fill the stage; only the first pass is in
              // the accessibility tree, so each project is announced once.
              const repeat = i >= work.length;
              return (
                <div
                  key={i}
                  data-card
                  aria-hidden={repeat}
                  className={styles.card}
                >
                  <article className={styles.cardInner}>
                    <figure className={styles.media}>
                      <Media src={project.image} seed={i % work.length} dark />
                    </figure>

                    <div className={styles.body}>
                      <p className={styles.cardMeta}>
                        <span className={styles.cardIndex}>W/{project.n}</span>
                        <span>{project.kind}</span>
                      </p>

                      <h3 className={styles.cardTitle}>{project.name}</h3>
                      <p className={styles.cardText}>{project.body}</p>

                      <Button
                        href={project.href}
                        color="red"
                        icon={<ArrowRight />}
                        className={styles.cardCta}
                        tabIndex={repeat ? -1 : undefined}
                        draggable={false}
                      >
                        Explore
                      </Button>
                    </div>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Wherever motion is turned down, the same projects as a plain list. */}
      <section className={styles.fallback}>
        <div className={styles.head}>
          <span className={styles.slash}>/</span>
          <span className={styles.label}>Selected Work</span>
          <span className={styles.count}>{COUNT}</span>
        </div>

        <h2 className={styles.title}>Real problems. Systems that hold.</h2>

        <ul className={styles.grid}>
          {work.map((project, i) => (
            <li key={project.n}>
              <Link href={project.href} className={styles.cardInner}>
                <figure className={styles.media}>
                  <Media src={project.image} seed={i} dark />
                </figure>
                <div className={styles.body}>
                  <p className={styles.cardMeta}>
                    <span className={styles.cardIndex}>W/{project.n}</span>
                    <span>{project.kind}</span>
                  </p>
                  <h3 className={styles.cardTitle}>{project.name}</h3>
                  <p className={styles.cardText}>{project.body}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
