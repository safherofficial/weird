# HISSWIRE — GitHub Pages

The four source desk pages, shared stylesheet and immersive newsroom are built by newsroom-runtime/build.mjs. Legacy route redirects and sitemap are generated from sections.json. Approved editorial articles are rendered by ct/publish.py into the build output, not into source templates. Original scene assets remain tracked but are excluded from the web distribution when not needed. Use the root-level Actions workflows; do not deploy to Vercel.
