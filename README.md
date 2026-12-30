# The Barber House

A responsive English-language barbershop concept for men to explore grooming services, see style inspiration and try an appointment flow.

Created by **[Taha Soumbate](https://github.com/TahaSoumbate)** using React, TypeScript, Vite and plain CSS.

I created The Barber House to explore a refined charcoal-and-gold visual identity and build an interactive grooming website with service selection, hairstyle inspiration and a browser-based booking demo.

![The Barber House desktop homepage with a charcoal background, gold accents and barber photography](evidence/chromium-hero.png)

## Features

- Charcoal-and-gold design with original decorative barber-tool artwork.
- Four sample services with prices and durations.
- Haircut and beard gallery filters.
- Illustrative before-and-after style comparison with a keyboard-accessible range control.
- Appointment demo with date selection, availability, validation and confirmation.
- Browser persistence, unavailable-day feedback, loading and storage recovery states.
- Responsive navigation with Escape, outside-click and focus-exit dismissal.
- Reduced-motion support, semantic sections, native controls and visible focus.

## Try the main journey

Choose a service using its “Make it yours” link. In booking, choose a future Monday through Saturday, select a time and reserve a demo appointment. Reload and select the same service and day to see that the reservation remains unavailable.

Sunday is closed. Appointments must finish by 19:00. Each day includes two synthetic reservations, and additional reservations block overlapping slots in the same browser. The Full Gentleman lasts 75 minutes, so its last available starting time is earlier than a 30-minute service.

## Local setup

Use Node.js 24 or a compatible version supported by the installed Vite release, npm and Windows PowerShell.

```powershell
git clone https://github.com/TahaSoumbate/barber-house-react.git
Set-Location barber-house-react
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1
```

Open the URL printed by Vite, normally http://127.0.0.1:5173/.

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1 --port 4174
```

The build uses relative asset paths to support a static repository subpath. There are no client routes that require server fallback configuration.

## Browser checks

Python 3.12 or another supported Python version is required for the verification script. In a dedicated virtual environment, install Playwright and its browsers.

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install playwright
.\.venv\Scripts\python.exe -m playwright install chromium firefox
.\.venv\Scripts\python.exe tests/browser_test.py
```

Start the app first. To exercise the production preview instead, set the URL before running the script.

```powershell
$env:BARBER_TEST_URL = 'http://127.0.0.1:4174'
.\.venv\Scripts\python.exe tests/browser_test.py
```

The browser script uses axe-core from npm development dependencies, runs both browser engines, captures screenshots and writes `evidence/browser-results.json`. It checks representative widths, the main booking journey, reload persistence, closed days, recovery, gallery controls and mobile navigation. See [TESTING.md](TESTING.md) for actual evidence and limitations.

## How the code works

| File | Responsibility |
| --- | --- |
| `src/main.tsx` | Mounts the React app in Strict Mode. |
| `src/BarberHouse.tsx` | Page sections, navigation, gallery and booking components. |
| `src/booking.ts` | Service data, availability business rules and local demo storage. |
| `src/barber.css` | Design tokens, component styles and responsive breakpoints. |
| `tests/booking.test.mjs` | Unit tests for availability, persistence validation and storage failures. |
| `tests/browser_test.py` | Browser journeys, screenshots and automated accessibility checks. |

Service selection lives in the page component because both service cards and the booking form use it. Gallery filtering and comparison position stay inside the gallery. Availability comes through a small data service so the UI does not own scheduling calculations.

The booking component ignores responses from superseded requests. Each selection records its request identity so an earlier time cannot silently remain selected for a different service or date. The save action rechecks availability before writing local storage.

## Scope and limitations

This is a front-end demo. Appointments are stored only in this browser under `barber-house-demo-v1`. No personal information, payment, emails or messages are collected or sent. Browser storage is not shared scheduling infrastructure and does not coordinate reservations across devices or guarantee simultaneous multi-tab writes.

MAD prices, Casablanca location and opening hours are placeholders. The sample street address is intentionally unset. Times use the visitor's local browser clock. Gallery stock photos and the generated comparison are illustrative examples, not evidence of real client results.

The website has not been publicly deployed. Real business details, owned customer photos with permission and a production booking service would be needed for business use.

## Assets and learning

Photo attribution, illustrative image provenance and font licensing are recorded in [public/CREDITS.txt](public/CREDITS.txt). Manrope's font license is included alongside its files. [DESIGN.md](DESIGN.md) records the visual choices, and [LEARNING.md](LEARNING.md) documents the concepts practiced in this project.
