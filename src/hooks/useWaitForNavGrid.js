import { useEffect, useState } from "react";
import {
  isNavGridIntroPending,
  onNavGridIntroDone,
  onNavGridIntroSettle,
} from "../constants/navGridIntro";

const HOLD_FALLBACK_MS = 700;

/** Stay false until the navbar grid intro finishes. True immediately when none is queued. */
export default function useWaitForNavGrid() {
  const [ready, setReady] = useState(() => !isNavGridIntroPending());

  useEffect(() => {
    if (!isNavGridIntroPending()) {
      setReady(true);
      return undefined;
    }

    const release = () => setReady(true);
    const stopSettle = onNavGridIntroSettle(release);
    const stopDone = onNavGridIntroDone(release);
    if (!isNavGridIntroPending()) setReady(true);
    const fallback = window.setTimeout(release, HOLD_FALLBACK_MS);

    return () => {
      stopSettle();
      stopDone();
      window.clearTimeout(fallback);
    };
  }, []);

  return ready;
}
