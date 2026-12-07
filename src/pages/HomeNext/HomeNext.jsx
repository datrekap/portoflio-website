import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { useLenis } from "@studio-freight/react-lenis";
import PageShell from "../../components/PageShell/PageShell";
import HomePublications from "../../components/Publications/HomePublications";
import WorkProjectGrid from "../../components/Work/WorkProjectGrid";
import { revealNav } from "../../constants/navTiming";
import { useLenisScroll } from "../../hooks/useLenisScroll";
import HomeHeroWalk from "../Home/HomeHeroWalk";
import "../Home/Home.css";
import "./HomeNext.css";

export const HOME_NEXT_PATH = "/";

const HOME_NEXT_EXCLUDED_WORK = ["photovoice", "mossbuds"];

const HOME_NEXT_WORK_ORDER = [
  "soundclouds",
  "trojanstep",
  "public-future-arts-lab",
  "sitehub-2",
  "parkwise",
  "puffer",
];

const HOME_NEXT_WORK_CATEGORIES = [
  { id: "all", label: "All" },
  { id: "engineering", label: "Creative Tech" },
  { id: "research", label: "Research" },
  { id: "product-design", label: "Product Design" },
];

const GRID_BOLD_SCALE = 1.5;
const GRID_BOLD_OPACITY = 1;
const GRID_BOLD_COLOR = "#000000";
const GRID_REST_COLOR = "#333333";
const GRID_REST_OPACITY = 0.05;
const DRAW_EASE = "back.out(1.6)";
const BOLD_EASE = "back.out(1.4)";
const FADE_EASE = "power2.out";
const ENTER_EASE = "back.out(1.8)";
const GRID_DRAW_DUR = 0.62;
const GRID_SETTLE_DUR = 0.68;
const GRID_STAGGER = 0.014;
const GRID_SETTLE_STAGGER = 0.02;
const TEXT_EASE = "power3.out";
const LETTER_EASE = "back.out(2.6)";
const HOME_TITLE = "DAKSH KAPOOR";
/* Slower than the floor (140px/s) so the city sits farther back. */
const SKYLINE_DRIFT = 56;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function buildGridLines(root) {
  const size =
    parseFloat(getComputedStyle(root).getPropertyValue("--home-grid-size")) ||
    60;
  const width = root.offsetWidth;
  const height = root.offsetHeight;
  return {
    v: Array.from({ length: Math.ceil(width / size) + 1 }, (_, i) => i * size),
    h: Array.from({ length: Math.ceil(height / size) + 1 }, (_, i) => i * size),
  };
}

function gridLinesKey(lines) {
  return `${lines.v.length}:${lines.v[lines.v.length - 1] ?? 0}|${lines.h.length}:${lines.h[lines.h.length - 1] ?? 0}`;
}

function settleGridLines(root) {
  if (!root) return;
  const vertical = root.querySelectorAll(".home-grid-line--v");
  const horizontal = root.querySelectorAll(".home-grid-line--h");
  gsap.killTweensOf(vertical);
  gsap.killTweensOf(horizontal);
  gsap.set(root, { opacity: GRID_REST_OPACITY });
  if (vertical.length) {
    gsap.set(vertical, {
      scaleX: 1,
      scaleY: 1,
      backgroundColor: GRID_REST_COLOR,
    });
  }
  if (horizontal.length) {
    gsap.set(horizontal, {
      scaleX: 1,
      scaleY: 1,
      backgroundColor: GRID_REST_COLOR,
    });
  }
}

function HomeGridOverlay({ overlayRef }) {
  const rootRef = useRef(null);
  const [lines, setLines] = useState({ v: [], h: [] });
  const initializedRef = useRef(false);
  const lenis = useLenis();

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    overlayRef.current = root;

    const syncLines = () => {
      const next = buildGridLines(root);
      setLines((prev) =>
        gridLinesKey(prev) === gridLinesKey(next) ? prev : next,
      );
    };

    syncLines();
    const observer = new ResizeObserver(syncLines);
    observer.observe(root);

    return () => {
      observer.disconnect();
      overlayRef.current = null;
    };
  }, [overlayRef]);

  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root || (!lines.v.length && !lines.h.length)) return;

    if (!initializedRef.current) {
      initializedRef.current = true;
      return;
    }

    settleGridLines(root);
  }, [lines]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const hero = root.closest(".hn-hero");
    const reduced = prefersReducedMotion();

    const apply = () => {
      if (reduced || !hero) {
        root.style.setProperty("--home-grid-parallax-y", "0px");
        return;
      }
      const scrolled = Math.min(
        Math.max(-hero.getBoundingClientRect().top, 0),
        hero.offsetHeight,
      );
      root.style.setProperty(
        "--home-grid-parallax-y",
        `${scrolled * 0.32}px`,
      );
    };

    apply();

    if (reduced) return undefined;

    if (lenis) {
      lenis.on("scroll", apply);
      return () => lenis.off("scroll", apply);
    }

    window.addEventListener("scroll", apply, { passive: true });
    return () => window.removeEventListener("scroll", apply);
  }, [lenis, lines]);

  return (
    <div className="hn-grid-clip">
      <div ref={rootRef} className="home-grid-overlay" aria-hidden="true">
        {lines.v.map((x, index) => (
          <span
            key={`v-${index}`}
            className="home-grid-line home-grid-line--v"
            style={{ left: `${x}px` }}
          />
        ))}
        {lines.h.map((y, index) => (
          <span
            key={`h-${index}`}
            className="home-grid-line home-grid-line--h"
            style={{ top: `${y}px` }}
          />
        ))}
      </div>
    </div>
  );
}

const HomeNext = () => {
  const heroRef = useRef(null);
  const overlayRef = useRef(null);
  const heroTitleRef = useRef(null);
  const walkerRef = useRef(null);
  const [introDone, setIntroDone] = useState(false);
  const { scrollToElement } = useLenisScroll();

  useEffect(() => {
    const skyline = heroRef.current?.querySelector(".hn-skyline");
    if (!skyline) return undefined;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let raf = 0;
    let last = performance.now();
    let x = 0;

    const paint = (now) => {
      if (reduced.matches) {
        skyline.style.setProperty("--hn-skyline-x", "0px");
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      x += SKYLINE_DRIFT * dt;
      skyline.style.setProperty("--hn-skyline-x", `${-x}px`);
      raf = requestAnimationFrame(paint);
    };

    const onMotionChange = () => {
      cancelAnimationFrame(raf);
      last = performance.now();
      raf = requestAnimationFrame(paint);
    };

    reduced.addEventListener("change", onMotionChange);
    raf = requestAnimationFrame(paint);
    return () => {
      cancelAnimationFrame(raf);
      reduced.removeEventListener("change", onMotionChange);
    };
  }, []);

  useLayoutEffect(() => {
    const hero = heroRef.current;
    const overlay = overlayRef.current;
    const titleEl = heroTitleRef.current;
    if (!hero || !titleEl) return undefined;

    const titleLetters = titleEl.querySelectorAll(".home-hero-letter");
    const bioLines = hero.querySelectorAll(".home-bio-line-inner");
    if (!titleLetters.length || !bioLines.length) return undefined;

    const reduced = prefersReducedMotion();
    const openOnWork = window.location.hash === "#work";
    setIntroDone(false);

    if (openOnWork) {
      hero.classList.add("is-grid-rest");
      const section = document.getElementById("work");
      if (section) {
        scrollToElement(section, { offset: -80, immediate: true, force: true });
      }
    }

    let attempts = 0;
    let frame = 0;
    let tl = null;

    const finish = () => {
      walkerRef.current?.startIdleSpeech?.();
      setIntroDone(true);
      revealNav();
    };

    const clip = overlay?.parentElement;

    const restGridMask = () => {
      hero.classList.add("is-grid-rest");
      if (clip) gsap.set(clip, { clearProps: "clipPath" });
    };

    const settleInstantly = ({ vertical, horizontal, floor, figure }) => {
      restGridMask();
      if (overlay) gsap.set(overlay, { opacity: GRID_REST_OPACITY });
      if (vertical?.length) {
        gsap.set(vertical, {
          scaleX: 1,
          scaleY: 1,
          backgroundColor: GRID_REST_COLOR,
        });
      }
      if (horizontal?.length) {
        gsap.set(horizontal, {
          scaleX: 1,
          scaleY: 1,
          backgroundColor: GRID_REST_COLOR,
        });
      }
      gsap.set(titleLetters, {
        y: 0,
        x: 0,
        scale: 1,
        rotation: 0,
        opacity: 1,
        filter: "blur(0px)",
      });
      gsap.set(bioLines, { y: 0 });
      if (floor) gsap.set(floor, { opacity: 1, y: 0 });
      if (figure) gsap.set(figure, { opacity: 1, y: 0 });
      const skyline = hero.querySelector(".hn-skyline");
      if (skyline) gsap.set(skyline, { opacity: 1, y: 0 });
      finish();
    };

    const run = () => {
      const vertical = overlay?.querySelectorAll(".home-grid-line--v") ?? [];
      const horizontal = overlay?.querySelectorAll(".home-grid-line--h") ?? [];
      const floor = hero.querySelector(".home-hero-floor");
      const figure = hero.querySelector(".home-hero-walker-slot");
      const skyline = hero.querySelector(".hn-skyline");

      if (!vertical.length || !horizontal.length) {
        attempts += 1;
        if (attempts < 30) {
          frame = requestAnimationFrame(run);
          return;
        }
        settleInstantly({ floor, figure });
        return;
      }

      if (reduced || openOnWork) {
        settleInstantly({ vertical, horizontal, floor, figure });
        return;
      }

      gsap.set(overlay, { opacity: GRID_BOLD_OPACITY });
      if (clip) gsap.set(clip, { clipPath: "inset(0px 0px 0px 0px)" });
      gsap.set(vertical, {
        scaleX: GRID_BOLD_SCALE,
        scaleY: 0,
        backgroundColor: GRID_BOLD_COLOR,
      });
      gsap.set(horizontal, {
        scaleX: 0,
        scaleY: GRID_BOLD_SCALE,
        backgroundColor: GRID_BOLD_COLOR,
      });
      gsap.set(titleLetters, {
        y: "1.05em",
        scale: 0.4,
        opacity: 0,
        rotation: (i) => (i % 2 === 0 ? -12 : 12),
        transformOrigin: "50% 100%",
      });
      gsap.set(bioLines, { y: "100%" });
      if (floor) gsap.set(floor, { opacity: 0, y: 64 });
      if (figure) gsap.set(figure, { opacity: 0, y: 44 });
      if (skyline) gsap.set(skyline, { opacity: 0, y: 36 });

      tl = gsap.timeline({ onComplete: finish });

      tl.to(
        vertical,
        {
          scaleY: 1,
          duration: GRID_DRAW_DUR,
          ease: DRAW_EASE,
          stagger: { each: GRID_STAGGER, from: "center" },
        },
        0,
      );
      tl.to(
        horizontal,
        {
          scaleX: 1,
          duration: GRID_DRAW_DUR,
          ease: DRAW_EASE,
          stagger: { each: GRID_STAGGER, from: "center" },
        },
        0,
      );

      tl.addLabel("settle", GRID_DRAW_DUR * 0.45);

      tl.to(
        vertical,
        {
          scaleX: 1,
          backgroundColor: GRID_REST_COLOR,
          duration: GRID_SETTLE_DUR,
          ease: BOLD_EASE,
          stagger: { each: GRID_SETTLE_STAGGER, from: "center" },
        },
        "settle",
      );
      tl.to(
        horizontal,
        {
          scaleY: 1,
          backgroundColor: GRID_REST_COLOR,
          duration: GRID_SETTLE_DUR,
          ease: BOLD_EASE,
          stagger: { each: GRID_SETTLE_STAGGER, from: "center" },
        },
        "settle",
      );
      tl.to(
        overlay,
        { opacity: GRID_REST_OPACITY, duration: GRID_SETTLE_DUR, ease: FADE_EASE },
        "settle",
      );

      if (floor) {
        tl.to(floor, { opacity: 1, y: 0, duration: 1, ease: ENTER_EASE }, "settle");
      }
      if (clip && floor) {
        tl.to(
          clip,
          {
            clipPath: () => {
              const ground = hero.querySelector(".home-hero-ground");
              const rawY = gsap.getProperty(floor, "y");
              const moved = typeof rawY === "number" ? rawY : parseFloat(rawY) || 0;
              const bottom = ground
                ? ground.getBoundingClientRect().bottom - moved
                : floor.getBoundingClientRect().bottom - moved;
              const insetBottom = Math.max(0, window.innerHeight - bottom);
              return `inset(0px 0px ${insetBottom}px 0px)`;
            },
            duration: 0.95,
            ease: "power2.inOut",
            onComplete: restGridMask,
          },
          "settle",
        );
      } else {
        tl.call(restGridMask, null, "settle");
      }
      if (skyline) {
        tl.to(
          skyline,
          { opacity: 1, y: 0, duration: 1.15, ease: ENTER_EASE },
          "settle",
        );
      }
      tl.to(
        titleLetters,
        {
          y: 0,
          scale: 1,
          opacity: 1,
          rotation: 0,
          duration: 0.9,
          ease: LETTER_EASE,
          stagger: 0.045,
        },
        "settle+=0.05",
      );
      tl.to(bioLines, { y: 0, duration: 1.05, ease: TEXT_EASE }, "settle+=0.12");
      if (figure) {
        tl.to(
          figure,
          { opacity: 1, y: 0, duration: 1.05, ease: ENTER_EASE },
          "settle+=0.08",
        );
      }
    };

    frame = requestAnimationFrame(run);

    return () => {
      cancelAnimationFrame(frame);
      tl?.kill();
      hero.classList.remove("is-grid-rest");
    };
  }, []);

  return (
    <PageShell className="home home-next" style={{ backgroundColor: "#f3f3f3" }}>
      <section ref={heroRef} className="hn-hero" aria-label="Introduction">
        <HomeGridOverlay overlayRef={overlayRef} />
        <div className={`page-content-shell hn-copy${introDone ? " is-intro-done" : ""}`}>
          <div className="hn-copy-row">
            <div className="hn-copy-main">
              <p className={`home-bio${introDone ? " is-intro-done" : ""}`}>
                <span className="home-bio-line">
                  <span className="home-bio-line-inner">
                    <button
                      type="button"
                      className="home-bio-hotspot"
                      onClick={() => walkerRef.current?.playDesignEng()}
                    >
                      Design Engineer
                    </button>{" "}
                    <span className="home-bio-ampersand">&amp;</span>{" "}
                    <button
                      type="button"
                      className="home-bio-hotspot"
                      onClick={() => walkerRef.current?.playResearcher()}
                    >
                      Researcher
                    </button>
                  </span>
                </span>
              </p>
              <h1
                ref={heroTitleRef}
                className="home-hero home-hero--letters home-hero--trial-elastic-pop"
                aria-label={HOME_TITLE}
              >
                <span className="home-hero-line" aria-hidden="true">
                  <span className="home-hero-line-inner">
                    {HOME_TITLE.split(" ").map((word, wordIndex) => (
                      <span className="home-hero-word" key={word}>
                        {Array.from(word).map((char, index) => (
                          <span
                            key={`${wordIndex}-${char}-${index}`}
                            className="home-hero-letter"
                          >
                            {char}
                          </span>
                        ))}
                      </span>
                    ))}
                  </span>
                </span>
              </h1>
            </div>
            <p className="home-role-line">
              <span className="home-bio-line">
                <span className="home-bio-line-inner">
                  Building &amp; Researching{" "}
                  <span className="home-role-accent">apps, games, and</span>
                  <br />
                  <span className="home-role-accent">installations</span>{" "}
                  to make technology playful.
                </span>
              </span>
            </p>
          </div>
        </div>
        <div className="hn-stage">
          <div className="hn-skyline" aria-hidden="true" />
          <HomeHeroWalk ref={walkerRef} />
        </div>
      </section>

      <section id="work" className="home-selected-work" aria-label="Work">
        <div className="page-content-shell">
          <WorkProjectGrid
            showFilter
            appear
            excludeIds={HOME_NEXT_EXCLUDED_WORK}
            orderIds={HOME_NEXT_WORK_ORDER}
            categories={HOME_NEXT_WORK_CATEGORIES}
            filterPlacement="side"
          />
        </div>
      </section>

      <HomePublications />
    </PageShell>
  );
};

export default HomeNext;
