import { useLayoutEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { gsap } from "gsap";
import {
  beginNavGridIntro,
  finishNavGridIntro,
  settleNavGridIntro,
  takeNavGridIntro,
} from "../../constants/navGridIntro";
import "./NavGridIntro.css";

const GRID_BOLD_SCALE = 1.5;
const GRID_BOLD_COLOR = "#000000";
const GRID_REST_COLOR = "#333333";
const DRAW_EASE = "back.out(1.6)";
const BOLD_EASE = "back.out(1.4)";
const FADE_EASE = "power2.out";
const GRID_DRAW_DUR = 0.62;
const GRID_SETTLE_DUR = 0.68;
const GRID_STAGGER = 0.014;
const GRID_SETTLE_STAGGER = 0.02;

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function buildLines(root) {
  const size =
    parseFloat(getComputedStyle(root).getPropertyValue("--site-grid-size")) ||
    60;
  const width = root.offsetWidth || window.innerWidth;
  const height = root.offsetHeight || window.innerHeight;
  const vertical = [];
  const horizontal = [];

  root.replaceChildren();

  const vCount = Math.ceil(width / size) + 1;
  const hCount = Math.ceil(height / size) + 1;

  for (let index = 0; index < vCount; index += 1) {
    const line = document.createElement("span");
    line.className = "nav-grid-line nav-grid-line--v";
    line.style.left = `${index * size}px`;
    root.appendChild(line);
    vertical.push(line);
  }

  for (let index = 0; index < hCount; index += 1) {
    const line = document.createElement("span");
    line.className = "nav-grid-line nav-grid-line--h";
    line.style.top = `${index * size}px`;
    root.appendChild(line);
    horizontal.push(line);
  }

  return { vertical, horizontal };
}

function playGrid(root) {
  const { vertical, horizontal } = buildLines(root);
  root.classList.add("is-on");

  gsap.set(root, { opacity: 1 });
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

  return gsap.timeline({
    onComplete() {
      root.classList.remove("is-on");
      gsap.set(root, { opacity: 0 });
      root.replaceChildren();
      finishNavGridIntro();
    },
  })
    .to(
      vertical,
      {
        scaleY: 1,
        duration: GRID_DRAW_DUR,
        ease: DRAW_EASE,
        stagger: { each: GRID_STAGGER, from: "center" },
      },
      0,
    )
    .to(
      horizontal,
      {
        scaleX: 1,
        duration: GRID_DRAW_DUR,
        ease: DRAW_EASE,
        stagger: { each: GRID_STAGGER, from: "center" },
      },
      0,
    )
    .addLabel("settle", GRID_DRAW_DUR * 0.45)
    .call(settleNavGridIntro, null, "settle")
    .to(
      vertical,
      {
        scaleX: 1,
        backgroundColor: GRID_REST_COLOR,
        duration: GRID_SETTLE_DUR,
        ease: BOLD_EASE,
        stagger: { each: GRID_SETTLE_STAGGER, from: "center" },
      },
      "settle",
    )
    .to(
      horizontal,
      {
        scaleY: 1,
        backgroundColor: GRID_REST_COLOR,
        duration: GRID_SETTLE_DUR,
        ease: BOLD_EASE,
        stagger: { each: GRID_SETTLE_STAGGER, from: "center" },
      },
      "settle",
    )
    .to(root, { opacity: 0, duration: GRID_SETTLE_DUR, ease: FADE_EASE }, "settle");
}

const NavGridIntro = () => {
  const { pathname } = useLocation();
  const rootRef = useRef(null);
  const replayPathRef = useRef(null);

  useLayoutEffect(() => {
    const root = rootRef.current;
    const strictReplay = replayPathRef.current === pathname;
    replayPathRef.current = null;
    const shouldPlay = takeNavGridIntro() || strictReplay;

    if (!root || !shouldPlay || pathname === "/" || prefersReducedMotion()) {
      finishNavGridIntro();
      return undefined;
    }

    beginNavGridIntro();
    const contentUnderGrid = pathname === "/about" || pathname === "/motion";
    if (contentUnderGrid) {
      document.documentElement.classList.add("is-nav-grid-under");
    }

    let timeline = null;
    const frame = requestAnimationFrame(() => {
      timeline = playGrid(root);
    });

    return () => {
      cancelAnimationFrame(frame);
      timeline?.kill();
      root.classList.remove("is-on");
      gsap.set(root, { opacity: 0 });
      root.replaceChildren();
      document.documentElement.classList.remove("is-nav-grid-under");
      replayPathRef.current = pathname;
    };
  }, [pathname]);

  return <div ref={rootRef} className="nav-grid-intro" aria-hidden="true" />;
};

export default NavGridIntro;
