# Verification evidence

Verified on 30 December 2026 on Windows using Node.js 24.20.0, Python 3.12, Playwright, Chromium and Firefox. The final browser run uses the production build served locally at http://127.0.0.1:4174. Exact timestamps and browser results are in [evidence/browser-results.json](evidence/browser-results.json).

## Passed command checks

- `npm.cmd ci` successfully reinstalls dependencies from the lockfile.
- `npm.cmd run lint` completes without warnings.
- `npm.cmd test` passes six tests covering closing time, reservation overlap, adjacent appointments, invalid/past dates and Sunday closure, duplicate booking validation and storage errors.
- `npm.cmd run build` passes TypeScript checking and produces the static site.

The first clean-install attempt encountered a Windows dependency lock while the development server was running. Stopping this project's servers released the lock, and the clean install and subsequent checks passed.

## Browser coverage

The browser script checks widths of 320, 390, 768, 1024 and 1440 CSS pixels for horizontal overflow. It checks a 720px viewport as a desktop 200% zoom reflow equivalent. This does not replace manual native browser zoom testing.

The tested journeys cover gallery filtering, keyboard comparison adjustment, service preselection, closed dates, service duration constraints, missing-time validation, successful booking, persistence after reload, starting a new booking after confirmation, corrupt-storage recovery, changing services and clearing stale selections, and mobile navigation with Escape focus return.

Both browser engines are checked for page errors and failed HTTP responses. Axe is run at mobile and desktop widths using WCAG A/AA tags through WCAG 2.2. See the JSON evidence for actual results. Automated checks cannot establish full accessibility conformance.

Desktop and mobile screenshots are saved in `evidence/`. The desktop hero and full mobile screenshots were visually inspected during implementation.

## Review and asset evidence

Antigravity provided a design opinion and a static code review in plan mode. It did not implement the site or execute tests. Its code review identified stale confirmation after external service selection, mismatched slider movement, hidden storage recovery details and mobile-menu dismissal behavior. These were corrected and the affected journeys were retested. A request revision also prevents an old selection from returning when inputs change quickly.

The generated comparison asset was encoded as WebP, reducing its file size from 2,320,387 bytes to 172,172 bytes. Photographs are stored locally, the hero loads eagerly and below-the-fold photos load lazily. Image dimensions reserve space, and the site makes no runtime requests to external font or image servers.

## Not yet verified

- NVDA or another assistive technology used by a human tester.
- Native 200% browser zoom and physical touch devices.
- Safari/WebKit, Windows High Contrast Mode and older browser versions.
- Lighthouse performance scores, throttled network/device behavior and real-user Core Web Vitals.
- Public hosting, live metadata previews and a deployed repository subpath.
- Real appointments or synchronization across browser sessions and devices.

The source repository is [TahaSoumbate/barber-house-react](https://github.com/TahaSoumbate/barber-house-react). Website deployment has not been performed.
