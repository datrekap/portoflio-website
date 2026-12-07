export const NAV_GRID_INTRO_EVENT = "nav-grid-intro-done";
export const NAV_GRID_INTRO_SETTLE_EVENT = "nav-grid-intro-settle";

let pending = false;
let active = false;

/** Mark the next route change as a navbar move so the grid intro can play. */
export function armNavGridIntro() {
  pending = true;
}

/** True while a navbar grid intro is queued or still playing. */
export function isNavGridIntroPending() {
  return pending || active;
}

/** Read and clear the queued navbar-intro flag. */
export function takeNavGridIntro() {
  const armed = pending;
  pending = false;
  return armed;
}

export function beginNavGridIntro() {
  active = true;
}

/** Home starts its hero content at this same beat, while the lines are still settling. */
export function settleNavGridIntro() {
  window.dispatchEvent(new Event(NAV_GRID_INTRO_SETTLE_EVENT));
}

/** The grid intro has finished, or it will not play. */
export function finishNavGridIntro() {
  active = false;
  pending = false;
  document.documentElement.classList.remove("is-nav-grid-under");
  window.dispatchEvent(new Event(NAV_GRID_INTRO_EVENT));
}

export function onNavGridIntroDone(handler) {
  window.addEventListener(NAV_GRID_INTRO_EVENT, handler);
  return () => window.removeEventListener(NAV_GRID_INTRO_EVENT, handler);
}

export function onNavGridIntroSettle(handler) {
  window.addEventListener(NAV_GRID_INTRO_SETTLE_EVENT, handler);
  return () => window.removeEventListener(NAV_GRID_INTRO_SETTLE_EVENT, handler);
}
