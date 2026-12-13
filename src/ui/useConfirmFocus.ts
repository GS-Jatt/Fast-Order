import { useEffect, useRef } from "react";

/**
 * Focus for a confirm that replaces its trigger in place: when `confirming`
 * turns on, focus moves to the safe choice (`keepRef`), and when it is
 * dismissed, back to the button that opened it (`triggerRef`). Without this
 * the focused button unmounts and keyboard and screen reader users are
 * dropped at the top of the page.
 */
export function useConfirmFocus(confirming: boolean) {
  const keepRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const wasConfirming = useRef(false);

  useEffect(() => {
    if (confirming) keepRef.current?.focus();
    else if (wasConfirming.current) triggerRef.current?.focus();
    wasConfirming.current = confirming;
  }, [confirming]);

  return { keepRef, triggerRef };
}
