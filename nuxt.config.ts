export default defineNuxtConfig({
  compatibilityDate: "2025-01-01",
  devtools: { enabled: false },

  runtimeConfig: {
    adminPassword: process.env.ADMIN_PASSWORD || "admin123",
    sessionSecret: process.env.SESSION_SECRET || "mosby-secret-key-change-me",
  },

  css: [
    "~/assets/css/mosby-exact.css",
    "~/assets/css/custom-theme.css",
  ],

  app: {
    head: {
      htmlAttrs: { lang: "en" },
      bodyAttrs: { class: "__body" },
      title: "Dzul's Files—Unspoken Archives",
      meta: [
        { charset: "utf-8" },
        { name: "viewport", content: "width=device-width, initial-scale=1" },
        { property: "og:url", content: "https://unspoken.arxenovasocial.com" },
        { property: "og:site_name", content: "Dzul's Files — Unspoken Archives" },
      ],
      link: [
        {
          rel: "icon",
          type: "image/png",
          href: "https://a.storyblok.com/f/290489675855311/96x96/1651f017d9/favicon-96x96.png",
          sizes: "96x96",
        },
        {
          rel: "preload",
          href: "/fonts/signifier-light.woff2",
          as: "font",
          type: "font/woff2",
          crossorigin: "",
        },
        {
          rel: "preload",
          href: "/fonts/founders-grotesk-x-condensed-bold.woff2",
          as: "font",
          type: "font/woff2",
          crossorigin: "",
        },
        {
          rel: "stylesheet",
          href: "https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;700&display=swap",
        },
      ],
    },
    pageTransition: false,
  },
});
