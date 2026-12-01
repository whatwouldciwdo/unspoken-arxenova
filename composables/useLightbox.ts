export interface LightboxPayload {
  kind: "photo" | "video" | "pdf";
  image?: string;
  alt?: string;
  embed?: string;
  title?: string;
  pdfLink?: string;
  popup?: {
    title?: string;
    desc?: string;
    source?: string;
  } | null;
}

export function useLightbox() {
  const isOpen = useState<boolean>("lightbox-open", () => false);
  const payload = useState<LightboxPayload | null>("lightbox-payload", () => null);

  function openLightbox(item: LightboxPayload) {
    payload.value = item;
    isOpen.value = true;
    if (import.meta.client) {
      document.body.style.overflow = "hidden";
      const { $lenis } = useNuxtApp();
      ($lenis as any)?.stop?.();
    }
  }

  function closeLightbox() {
    isOpen.value = false;
    if (import.meta.client) {
      document.body.style.overflow = "";
      const { $lenis } = useNuxtApp();
      ($lenis as any)?.start?.();
    }
    setTimeout(() => {
      if (!isOpen.value) payload.value = null;
    }, 300);
  }

  return { isOpen, payload, openLightbox, closeLightbox };
}
