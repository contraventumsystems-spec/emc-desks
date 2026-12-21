import {useRef, type ComponentPropsWithoutRef, type ElementType} from 'react';
import {gsap, ScrollTrigger, useGSAP, MOTION_OK, REDUCED} from '~/lib/motion';

type RevealProps<T extends ElementType> = {as?: T} & ComponentPropsWithoutRef<T>;

/**
 * One GSAP context per section; transform + opacity only.
 *  [data-split]     headings: rise 40px
 *  [data-fade]      blocks: rise 20px, batched (one trigger per batch, not per element)
 *  [data-count]     number counts up once
 *  [data-parallax]  inner [data-parallax-inner] drifts a few % while scrolling
 *  [data-delay]     seconds
 */
export function Reveal<T extends ElementType = 'section'>({as, children, ...rest}: RevealProps<T>) {
  const Tag = (as ?? 'section') as ElementType;
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const root = ref.current;
      if (!root) return;
      const q = (s: string) => Array.from(root.querySelectorAll<HTMLElement>(s));
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const items = q('[data-split], [data-fade]');
        items.forEach((el) => {
          gsap.set(el, {y: el.hasAttribute('data-split') ? 40 : 20});
        });
        ScrollTrigger.batch(items, {
          start: 'top 90%',
          once: true,
          onEnter: (batch) => {
            gsap.to(batch, {
              opacity: 1,
              y: 0,
              duration: 1,
              ease: 'expo.out',
              stagger: 0.07,
              delay: (_i: number, el: HTMLElement) => parseFloat(el.dataset.delay || '0'),
              overwrite: true,
            });
          },
        });

        q('[data-count]').forEach((el) => {
          const end = parseFloat(el.dataset.count || '0');
          const decimals = (el.dataset.count || '').split('.')[1]?.length ?? 0;
          const obj = {v: 0};
          const fmt = (v: number) =>
            v.toLocaleString('ro-RO', {minimumFractionDigits: decimals, maximumFractionDigits: decimals});
          el.textContent = fmt(0);
          gsap.to(obj, {
            v: end,
            duration: 1.4,
            ease: 'power2.out',
            scrollTrigger: {trigger: el, start: 'top 90%', once: true},
            onUpdate: () => {
              el.textContent = fmt(obj.v);
            },
          });
        });

        q('[data-parallax]').forEach((el) => {
          const inner = el.querySelector('[data-parallax-inner]');
          if (!inner) return;
          const amt = parseFloat(el.dataset.parallax || '6');
          gsap.fromTo(
            inner,
            {yPercent: -amt},
            {
              yPercent: amt,
              ease: 'none',
              scrollTrigger: {trigger: el, start: 'top bottom', end: 'bottom top', scrub: true},
            },
          );
        });
      });

      mm.add(REDUCED, () => {
        gsap.set(q('[data-split], [data-fade]'), {opacity: 1, y: 0});
      });
    },
    {scope: ref},
  );

  return (
    <Tag ref={ref} {...rest}>
      {children}
    </Tag>
  );
}
