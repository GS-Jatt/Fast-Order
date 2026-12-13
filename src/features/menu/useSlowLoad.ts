import { useEffect, useState } from "react";

/** How long a load may take before we explain that the demo server may be waking up. */
export const SLOW_LOAD_MS = 4000;

/** True once `isLoading` has stayed true for `ms`; resets when loading stops. */
export function useSlowLoad(isLoading: boolean, ms = SLOW_LOAD_MS) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    if (!isLoading) return;
    const timer = setTimeout(() => setSlow(true), ms);
    return () => {
      clearTimeout(timer);
      setSlow(false);
    };
  }, [isLoading, ms]);

  return isLoading && slow;
}
