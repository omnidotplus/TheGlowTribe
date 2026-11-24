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
  /** Apps Script web app URL that starts a Paystack transaction. PUBLIC_
      because the browser posts to it; it holds no secret of its own —
      the Paystack secret key lives in the script's properties. */
  readonly PUBLIC_PAY_ENDPOINT?: string;
  /* WIX_API_KEY and WIX_SITE_ID are deliberately NOT declared here. They
     are admin credentials used only by scripts/wix-seed.mjs and the Apps
     Script endpoint -- never by anything Astro builds. Leaving them out
     means a stray import.meta.env.WIX_API_KEY in page code is a type
     error rather than a secret inlined into a static page. */
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
