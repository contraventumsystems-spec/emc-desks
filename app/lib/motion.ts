import {gsap} from 'gsap';
import {ScrollTrigger} from 'gsap/ScrollTrigger';
import {useGSAP} from '@gsap/react';

/**
 * Motion foundation (GSAP + ScrollTrigger). Plugins register on the client only.
 * Rule of the house: animate transform and opacity, nothing else.
 */
let registered = false;
if (typeof window !== 'undefined' && !registered) {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
  ScrollTrigger.config({ignoreMobileResize: true});
  registered = true;
}

export {gsap, ScrollTrigger, useGSAP};

export const ease = {
  out: 'expo.out',
  inOut: 'power3.inOut',
  soft: 'power2.out',
} as const;

export const REDUCED = '(prefers-reduced-motion: reduce)';
export const MOTION_OK = '(prefers-reduced-motion: no-preference)';
export const DESKTOP = '(min-width: 64em)';

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia(REDUCED).matches;

/** Phones and tablets: native scrolling, swipe-first controls. */
export const TOUCH = '(hover: none) and (pointer: coarse)';
/** Below the desktop layout, with motion allowed: where the homepage plays as a story. */
export const STORY = '(max-width: 63.99em) and (prefers-reduced-motion: no-preference)';

/**
 * A tick under the finger on a snap or a switch. Android only (iOS has no
 * Vibration API); browsers ignore it until the user has touched the page.
 */
export function haptic(ms = 6) {
  if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
  // Chrome refuses (and logs an error) until the page has had a tap
  const activation = (navigator as Navigator & {userActivation?: {hasBeenActive: boolean}}).userActivation;
  if (activation && !activation.hasBeenActive) return;
  if (prefersReducedMotion()) return;
  try {
    navigator.vibrate(ms);
  } catch {
    /* blocked without user activation: ignore */
  }
}
