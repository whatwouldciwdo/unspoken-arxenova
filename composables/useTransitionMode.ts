export type TransitionMode = "default" | "folder-open" | "folder-next" | "folder-close" | "page-turn" | "about-to-case";

export function useTransitionMode() {
  return useState<TransitionMode>("mosby-transition-mode", () => "default");
}

export function useTransitionGroupIdx() {
  return useState<number>("mosby-transition-group-idx", () => 0);
}

export function useAboutReturnState() {
  return useState<{ path: string; scrollY: number }>("mosby-about-return", () => ({ path: "/", scrollY: 0 }));
}

// Shared 1:1 FolderCloseLeave (Rct in DwAQhwlc.js):
// Closes the 3D cover while rotating the folder -90deg via GSAP Flip back into the horizontal stack!
export function runFolderCloseToHome(groupIdx: number, onDone: () => void) {
  const { $gsap, $Flip, $lenis } = useNuxtApp() as any;
  const transitionMode = useTransitionMode();
  const transitionGroupIdx = useTransitionGroupIdx();
  transitionGroupIdx.value = groupIdx;

  const contentInner = document.querySelector(".case-content__inner") as HTMLElement | null;
  const folder = document.querySelector(".case-folder") as HTMLElement | null;
  const folderInner = document.querySelector(".case-folder__inner") as HTMLElement | null;
  const cover = document.querySelector(".case-folder__cover") as HTMLElement | null;
  const frontShadow = document.querySelector(".case-folder__cover__front__shadow") as HTMLElement | null;
  const tempInner = document.querySelector(".case-temp__inner") as HTMLElement | null;

  if (!$gsap || !$Flip || !folder || !tempInner || !contentInner) {
    transitionMode.value = "folder-close";
    onDone();
    return;
  }

  $lenis?.stop?.();

  const startFlip = () => {
    const state = $Flip.getState(folder);
    $gsap.set(contentInner, { height: folder.offsetHeight });
    tempInner.appendChild(folder);

    const defaults = { duration: 1.5, ease: "power3.inOut" };

    const closeTl = $gsap.timeline({ defaults, paused: true });
    if (cover) {
      closeTl.to(
        cover,
        {
          rotateY: 0,
          duration: 1.5,
          onComplete: () => {
            if (folderInner) $gsap.set(folderInner, { backgroundColor: "transparent" });
          },
        },
        0
      );
    }
    closeTl.to(".case-hero-title .gsap-char", { xPercent: -150, opacity: 0, duration: 1.15, stagger: 0.035, ease: "power2.inOut" }, 0);
    if (frontShadow) {
      closeTl.to(frontShadow, { opacity: 1, duration: 1 }, 0);
      closeTl.to(frontShadow, { opacity: 0, duration: 0.4 }, 1);
    }
    closeTl.to(".case-folder-scrapbook", { opacity: 0, duration: 0.75 }, 0);
    closeTl.to(".case-next-widget", { opacity: 0, duration: 0.3 }, 0);
    closeTl.to(".case-next-folder", { opacity: 0, duration: 0.3 }, 0);

    const flipAnim = $Flip.from(state, {
      ...defaults,
      paused: true,
      onStart: () => {
        folder.classList.add("is-frozen");
        $lenis?.scrollTo?.(0, { duration: 1.5, force: true });
        closeTl.play();
      },
      onComplete: () => {
        transitionMode.value = "folder-close";
        onDone();
      },
    });

    const sbItems = document.querySelectorAll(".scrapbook-item");
    if (sbItems.length) {
      $gsap.to(sbItems, {
        y: "45vh",
        opacity: 0,
        duration: 0.2,
        ease: "power2.in",
        onComplete: () => flipAnim.play(),
      });
    } else {
      flipAnim.play();
    }
  };

  startFlip();
}
