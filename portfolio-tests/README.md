# Release verification

The redesigned portfolio is served from `portfolio/`. The original Next.js source is retained in the repository to preserve the old version and its history. GitHub Actions validates and deploys only the static portfolio directory.

Local verification on 22 December 2026: Chromium same-origin iframe assertions passed at 320, 390, 768, 1024, 1440 and 1920 pixels for overflow, internal links, interactive software layers, mobile menus, project galleries and disclosure controls. Verified the project index visually. Native canvas rendering uses reduced-motion preference and offscreen suspension. No paid dependencies or tracking. The WebP previews total 110 KB approximately, with the original gallery assets available on request. The résumé remains unpublished.

Reproduce static checks with `python3 portfolio-tests/validate.py` and `node --check portfolio/main.js`. Serve `portfolio/` to inspect the project in a browser. Run Lighthouse and real-device testing separately to obtain independent accessibility and mobile performance scores.

Domain: the intended custom domain is vedanthq.is-a.dev. Configure GitHub Pages custom domain after is-a.dev DNS is confirmed, then enable HTTPS when available.
