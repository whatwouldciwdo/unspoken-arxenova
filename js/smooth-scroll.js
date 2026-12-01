// ============================================================================
// REAL LENIS SMOOTH SCROLL (EXACT 1:1 CONFIG: lerp: 0.075) + OVERSCROLL
// ============================================================================

import Lenis from "./vendor/lenis.mjs";

export class SmoothScroll {
  constructor() {
    this.lenis = new Lenis({
      lerp: 0.075,
      smoothWheel: true,
      autoRaf: true,
    });

    this.overscrollEnabled = false;
    this.overscrollAmount = 0;
    this.overscrollMax = 1800;
    this.overscrollDecayTimer = null;
    this.onScrollListeners = new Set();
    this.onOverscrollListeners = new Set();

    this.lenis.on("scroll", ({ scroll }) => {
      this.onScrollListeners.forEach(fn => fn(scroll));
      // If user scrolled away from bottom, clear overscroll immediately
      if (this.overscrollAmount > 0 && scroll < this.lenis.limit - 10) {
        this.resetOverscroll();
      }
    });

    // Passive wheel listener for overscroll ONLY when already at the very bottom
    window.addEventListener(
      "wheel",
      (e) => {
        if (!this.overscrollEnabled || window.innerWidth < 1025) return;
        if (document.body.style.overflow === "hidden") return;

        const atBottom = this.lenis.limit > 0 && this.lenis.scroll >= this.lenis.limit - 4;
        if (atBottom && e.deltaY > 0) {
          this.overscrollAmount = Math.min(this.overscrollMax, this.overscrollAmount + e.deltaY);
          this._emitOverscroll(this.overscrollAmount, true);

          clearTimeout(this.overscrollDecayTimer);
          this.overscrollDecayTimer = setTimeout(() => {
            if (this.overscrollAmount < this.overscrollMax) {
              this.resetOverscroll();
            }
          }, 900);
        } else if (this.overscrollAmount > 0 && e.deltaY < 0) {
          this.overscrollAmount = Math.max(0, this.overscrollAmount + e.deltaY * 1.5);
          this._emitOverscroll(this.overscrollAmount, this.overscrollAmount > 0);
        }
      },
      { passive: true }
    );
  }

  onScroll(fn) {
    this.onScrollListeners.add(fn);
    return () => this.onScrollListeners.delete(fn);
  }

  onOverscroll(fn) {
    this.onOverscrollListeners.add(fn);
    return () => this.onOverscrollListeners.delete(fn);
  }

  setOverscrollEnabled(enabled) {
    this.overscrollEnabled = !!enabled;
    this.resetOverscroll();
  }

  resetOverscroll() {
    if (this.overscrollAmount !== 0) {
      this.overscrollAmount = 0;
      this._emitOverscroll(0, false);
    }
  }

  scrollTo(y = 0, immediate = false) {
    this.lenis.scrollTo(y, { force: true, immediate });
  }

  resize() {
    this.lenis.resize();
  }

  stop() {
    this.lenis.stop();
  }

  start() {
    this.lenis.start();
  }

  _emitOverscroll(amount, active) {
    const progress = Math.max(0, Math.min(1, amount / this.overscrollMax));
    this.onOverscrollListeners.forEach(fn => fn({ progress, active, amount }));
  }
}

export const smoothScroll = new SmoothScroll();
