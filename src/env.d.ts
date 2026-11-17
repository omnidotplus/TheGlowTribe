/// <reference types="astro/client" />

/* The one environment variable this site reads. Declared so that a typo in
   `import.meta.env.WIX_CLIENT_ID` is a type error rather than a silent
   `undefined` that quietly drops the shop back to its fallback catalogue
   and looks like Wix being down. */
interface ImportMetaEnv {
  /** Wix Headless OAuth app client ID. Visitor scope; no secret, which is
      why it is safe to read during a static build. Unset locally -> the
      shop builds from FALLBACK_PRODUCTS in src/data/merch.ts. */
  readonly WIX_CLIENT_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
