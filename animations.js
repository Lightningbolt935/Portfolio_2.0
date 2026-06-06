/**
 * animations.js
 * ─────────────────────────────────────────────
 * GSAP + ScrollTrigger animations for every section.
 */

import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function initAnimations() {
  /* ─────────────────────────────────────────────
     HERO ENTRANCE SEQUENCE
     ───────────────────────────────────────────── */
  const heroTl = gsap.timeline({ delay: 2 }); // After loader finishes

  heroTl
    .to('#hero-badge', {
      opacity: 1,
      y: 0,
      duration: 0.7,
      ease: 'power3.out',
    })
    .to('.hero-line-inner', {
      opacity: 1,
      y: 0,
      duration: 0.9,
      stagger: 0.12,
      ease: 'power3.out',
    }, '-=0.3')
    .to('#hero-subtitle', {
      opacity: 1,
      y: 0,
      duration: 0.7,
      ease: 'power3.out',
    }, '-=0.4')
    .to('#hero-cta', {
      opacity: 1,
      y: 0,
      duration: 0.7,
      ease: 'power3.out',
    }, '-=0.3');

  /* ─────────────────────────────────────────────
     GENERIC REVEAL ANIMATIONS (scroll-triggered)
     ───────────────────────────────────────────── */

  /* Reveal text blocks */
  gsap.utils.toArray('.reveal-text').forEach((el) => {
    gsap.to(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 88%',
        toggleActions: 'play none none none',
      },
      opacity: 1,
      y: 0,
      duration: 0.9,
      ease: 'power3.out',
    });
  });

  /* Reveal cards / items */
  gsap.utils.toArray('.reveal-up').forEach((el, i) => {
    gsap.to(el, {
      scrollTrigger: {
        trigger: el,
        start: 'top 90%',
        toggleActions: 'play none none none',
      },
      opacity: 1,
      y: 0,
      duration: 0.8,
      delay: i * 0.05,
      ease: 'power3.out',
    });
  });

  /* ─────────────────────────────────────────────
     STATS — Counter animation
     ───────────────────────────────────────────── */
  gsap.utils.toArray('.stat-number').forEach((el) => {
    const target = parseInt(el.dataset.target, 10);

    ScrollTrigger.create({
      trigger: el,
      start: 'top 90%',
      onEnter: () => {
        gsap.to(el, {
          innerText: target,
          duration: 1.8,
          snap: { innerText: 1 },
          ease: 'power2.out',
          onUpdate: function () {
            el.textContent = Math.round(parseFloat(el.textContent));
          },
        });
      },
      once: true,
    });
  });

  /* ─────────────────────────────────────────────
     SKILL BARS — Width fill
     ───────────────────────────────────────────── */
  gsap.utils.toArray('.skill-fill').forEach((bar) => {
    const level = bar.dataset.level;
    ScrollTrigger.create({
      trigger: bar,
      start: 'top 92%',
      onEnter: () => {
        gsap.to(bar, {
          width: level + '%',
          duration: 1.2,
          ease: 'power3.out',
        });
      },
      once: true,
    });
  });

  /* ─────────────────────────────────────────────
     TIMELINE LINE — Grow on scroll
     ───────────────────────────────────────────── */
  const timelineLine = document.getElementById('timeline-line');
  if (timelineLine) {
    gsap.fromTo(
      timelineLine,
      { scaleY: 0, transformOrigin: 'top center' },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '.timeline',
          start: 'top 70%',
          end: 'bottom 70%',
          scrub: 0.5,
        },
      }
    );
  }

  /* ─────────────────────────────────────────────
     SECTION LABELS — Line grow
     ───────────────────────────────────────────── */
  gsap.utils.toArray('.label-line').forEach((line) => {
    gsap.from(line, {
      scrollTrigger: {
        trigger: line,
        start: 'top 90%',
        toggleActions: 'play none none none',
      },
      width: 0,
      duration: 0.8,
      ease: 'power3.out',
    });
  });

  /* ─────────────────────────────────────────────
     PROJECT CARDS — 3D tilt on hover (CSS-driven)
     ───────────────────────────────────────────── */
  document.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const rotateX = ((y - centerY) / centerY) * -4;
      const rotateY = ((x - centerX) / centerX) * 4;

      gsap.to(card, {
        rotateX,
        rotateY,
        transformPerspective: 800,
        duration: 0.4,
        ease: 'power2.out',
      });
    });

    card.addEventListener('mouseleave', () => {
      gsap.to(card, {
        rotateX: 0,
        rotateY: 0,
        duration: 0.6,
        ease: 'power3.out',
      });
    });
  });

  /* ─────────────────────────────────────────────
     NAV SCROLL INDICATOR FADE-OUT
     ───────────────────────────────────────────── */
  const scrollIndicator = document.getElementById('scroll-indicator');
  if (scrollIndicator) {
    ScrollTrigger.create({
      start: 100,
      onUpdate: (self) => {
        gsap.to(scrollIndicator, {
          opacity: self.progress > 0 ? 0 : 1,
          duration: 0.3,
        });
      },
    });
  }
}
