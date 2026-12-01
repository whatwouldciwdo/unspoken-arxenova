import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import Lenis from "lenis";

export default defineNuxtPlugin(() => {
  gsap.registerPlugin(ScrollTrigger, Flip);

  const lenis = new Lenis({
    lerp: 0.075,
    smoothWheel: true,
    autoRaf: false,
  });

  lenis.on("scroll", ScrollTrigger.update);

  gsap.ticker.add((time) => {
    lenis.raf(time * 1000);
  });
  gsap.ticker.lagSmoothing(0);

  return {
    provide: {
      gsap,
      ScrollTrigger,
      Flip,
      lenis,
    },
  };
});
