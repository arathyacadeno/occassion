
"use client";

import { useLayoutEffect } from "react";

let lockCount = 0;
let savedScrollY = 0;

let originalBodyStyles: {
  position: string;
  top: string;
  left: string;
  width: string;
  overflow: string;
  paddingRight: string;
} | null = null;

let originalHtmlScrollBehavior = "";

/**
 * Lock background scrolling while preserving the exact page position.
 */
export function lockBackgroundScroll() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  // Only save the scroll position on the first lock.
  if (lockCount === 0) {
    savedScrollY =
      window.scrollY || document.documentElement.scrollTop || 0;

    const body = document.body;
    const html = document.documentElement;

    const scrollbarWidth =
      window.innerWidth - html.clientWidth;

    originalBodyStyles = {
      position: body.style.position,
      top: body.style.top,
      left: body.style.left,
      width: body.style.width,
      overflow: body.style.overflow,
      paddingRight: body.style.paddingRight,
    };

    originalHtmlScrollBehavior = html.style.scrollBehavior;

    // Prevent smooth scrolling from interfering with restoration.
    html.style.scrollBehavior = "auto";

    // Freeze the page at its current position.
    body.style.position = "fixed";
    body.style.top = `-${savedScrollY}px`;
    body.style.left = "0";
    body.style.width = "100%";
    body.style.overflow = "hidden";

    if (scrollbarWidth > 0) {
      body.style.paddingRight = `${scrollbarWidth}px`;
    }
  }

  lockCount++;
}

/**
 * Restore the exact background page position after closing the modal.
 */
export function unlockBackgroundScroll() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  if (lockCount === 0) return;

  lockCount--;

  // Restore only after the final modal has closed.
  if (lockCount === 0 && originalBodyStyles) {
    const body = document.body;
    const html = document.documentElement;

    const {
      position,
      top,
      left,
      width,
      overflow,
      paddingRight,
    } = originalBodyStyles;

    // Restore original body styles.
    body.style.position = position;
    body.style.top = top;
    body.style.left = left;
    body.style.width = width;
    body.style.overflow = overflow;
    body.style.paddingRight = paddingRight;

    // Restore scroll position immediately, without smooth animation.
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, savedScrollY);

    // Restore original scroll behaviour.
    html.style.scrollBehavior = originalHtmlScrollBehavior;

    originalBodyStyles = null;
  }
}

/**
 * React hook for modal background scroll locking.
 */
export function useScrollLock(isLocked: boolean) {
  useLayoutEffect(() => {
    if (!isLocked) return;

    lockBackgroundScroll();

    return () => {
      unlockBackgroundScroll();
    };
  }, [isLocked]);
}