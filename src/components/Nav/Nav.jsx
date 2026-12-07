import { useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { gsap } from "gsap";
import { useLenis } from "@studio-freight/react-lenis";
import { useLenisScroll } from "../../hooks/useLenisScroll";
import {
  NAV_REVEAL_DELAY_MS,
  NAV_REVEAL_DURATION,
  NAV_REVEAL_TIMEOUT_MS,
  onNavReveal,
} from "../../constants/navTiming";
import { isHomePath } from "../../constants/homeRoutes";
import { armNavGridIntro } from "../../constants/navGridIntro";
import { MOTION_PATH } from "../../data/motionWork";
import DarkDKLogo from "../../assets/img/DarkDKLogo.png";
import "./Nav.css";

const NAV_LINKS = [
  { label: "Work", href: "/" },
  { label: "Video", href: MOTION_PATH },
  { label: "Play", href: "/play" },
  { label: "About", href: "/about" },
];

const Nav = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const lenis = useLenis();
  const { scrollToTop } = useLenisScroll();
  const navRef = useRef(null);

  const armIfLeaving = (event, href) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    if (location.pathname !== href) armNavGridIntro();
  };

  const handleWorkClick = (event) => {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return;
    }
    event.preventDefault();
    if (location.pathname === "/") {
      if (location.hash) window.history.pushState(null, "", "/");
      scrollToTop({ duration: 1.05, force: true });
      return;
    }
    navigate("/");
  };

  const handleLogoClick = (event) => {
    if (isHomePath(location.pathname)) {
      event.preventDefault();
      window.history.pushState(null, "", location.pathname);
      scrollToTop({ duration: 1.2 });
      return;
    }
    event.preventDefault();
    armNavGridIntro();
    navigate("/");
    window.setTimeout(() => scrollToTop({ duration: 1.2 }), 100);
  };

  // The nav is the last thing to appear: pages with an intro timeline call
  // revealNav() when they finish, everything else reveals it shortly after mount.
  useEffect(() => {
    const nav = navRef.current;
    if (!nav) return undefined;

    const path = location.pathname;
    const runsIntroTimeline =
      isHomePath(path) ||
      path === "/work" ||
      path === "/play" ||
      path === "/about" ||
      path === MOTION_PATH;

    let tween = null;
    let revealed = false;

    gsap.killTweensOf(nav);
    nav.classList.remove("is-revealed");
    gsap.set(nav, {
      y: -110,
      opacity: 0,
      pointerEvents: "none",
    });
    lenis?.start();

    const reveal = () => {
      if (revealed) return;
      revealed = true;
      tween = gsap.to(nav, {
        y: 0,
        opacity: 1,
        duration: NAV_REVEAL_DURATION,
        ease: "power2.out",
        overwrite: "auto",
        onStart() {
          nav.style.pointerEvents = "auto";
        },
        onComplete() {
          nav.classList.add("is-revealed");
          nav.style.transform = "none";
        },
      });
    };

    const stopListening = onNavReveal(reveal);
    const fallback = window.setTimeout(
      reveal,
      runsIntroTimeline ? NAV_REVEAL_TIMEOUT_MS : NAV_REVEAL_DELAY_MS,
    );

    return () => {
      stopListening();
      window.clearTimeout(fallback);
      tween?.kill();
    };
  }, [location.pathname, lenis]);

  return (
    <nav ref={navRef} className="site-nav" aria-label="Primary">
      <div className="page-content-shell site-nav-inner">
        <Link to="/" className="site-nav-link" onClick={handleWorkClick}>
          Work
        </Link>
        <Link
          to={MOTION_PATH}
          className="site-nav-link"
          onClick={(event) => armIfLeaving(event, MOTION_PATH)}
        >
          Video
        </Link>
        <Link
          to="/"
          className="site-nav-logo"
          aria-label="Home"
          onClick={handleLogoClick}
        >
          <img src={DarkDKLogo} alt="" />
        </Link>
        {NAV_LINKS.slice(2).map((item) => (
          <Link
            key={item.href}
            to={item.href}
            className="site-nav-link"
            onClick={(event) => armIfLeaving(event, item.href)}
          >
            {item.label}
          </Link>
        ))}
      </div>
    </nav>
  );
};

export default Nav;
