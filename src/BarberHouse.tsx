import { useEffect, useRef, useState } from "react";
import type { FormEvent, CSSProperties } from "react";
import {
  services,
  getAvailability,
  saveAppointment,
  todayISO,
  formatDate,
} from "./booking";
import type { Appointment } from "./booking";
import "./barber.css";

const COPYRIGHT_YEAR = new Date().getFullYear();

function Icon({
  kind = "scissors",
  className = "",
}: {
  kind?: string;
  className?: string;
}) {
  return (
    <svg
      className={className}
      width="28"
      height="28"
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {kind === "arrow" ? (
        <path d="M5 16h22M20 9l7 7-7 7" />
      ) : kind === "clock" ? (
        <>
          <circle cx="16" cy="16" r="11" />
          <path d="M16 9v8l5 3" />
        </>
      ) : kind === "pin" ? (
        <>
          <path d="M25 13c0 7-9 15-9 15S7 20 7 13a9 9 0 1 1 18 0Z" />
          <circle cx="16" cy="13" r="3" />
        </>
      ) : kind === "razor" ? (
        <path d="m6 25 17-17 4 4-17 17-4-4ZM20 11 13 4 5 12l7 7M8 9l8 8" />
      ) : kind === "clipper" ? (
        <>
          <rect x="9" y="10" width="14" height="17" rx="5" />
          <path d="M9 13h14M11 10V4m4 6V3m4 7V3m3 7V4M14 19h4M16 27v3" />
        </>
      ) : kind === "spark" ? (
        <path d="m16 3 3.5 9.5L29 16l-9.5 3.5L16 29l-3.5-9.5L3 16l9.5-3.5L16 3Z" />
      ) : (
        <>
          <circle cx="8" cy="24" r="4" />
          <circle cx="24" cy="24" r="4" />
          <path d="M10 20 25 4M22 20 7 4M16 13v3" />
        </>
      )}
    </svg>
  );
}
function Header() {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    const closeOutside = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !header.current?.contains(event.target)
      )
        setOpen(false);
    };
    document.addEventListener("pointerdown", closeOutside);
    return () => document.removeEventListener("pointerdown", closeOutside);
  }, [open]);
  return (
    <header
      className="site-header"
      ref={header}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          menuButton.current?.focus();
        }
      }}
    >
      <a className="brand" href="#home">
        <Icon />
        <span>
          THE BARBER HOUSE<small>THE ART OF GROOMING</small>
        </span>
      </a>
      <button
        ref={menuButton}
        className="menu-button"
        type="button"
        aria-expanded={open}
        aria-controls="main-nav"
        onClick={() => setOpen(!open)}
      >
        {open ? "Close" : "Menu"}{" "}
        <span aria-hidden="true">{open ? "×" : "☰"}</span>
      </button>
      <nav
        id="main-nav"
        className={open ? "navigation is-open" : "navigation"}
        aria-label="Main navigation"
      >
        {["Our services", "The experience", "Our work", "Visit us"].map(
          (label, index) => (
            <a
              key={label}
              href={`#${["services", "experience", "gallery", "visit"][index]}`}
              onClick={() => setOpen(false)}
            >
              {label}
            </a>
          ),
        )}
        <a
          className="button button-small"
          href="#booking"
          onClick={() => setOpen(false)}
        >
          Book a chair <Icon kind="arrow" />
        </a>
      </nav>
    </header>
  );
}
function SectionTitle({
  eyebrow,
  title,
  text,
}: {
  eyebrow: string;
  title: string;
  text?: string;
}) {
  return (
    <div className="section-title">
      <p className="eyebrow">
        <span />
        {eyebrow}
      </p>
      <h2>{title}</h2>
      {text && <p className="section-description">{text}</p>}
    </div>
  );
}
const looks = [
  {
    name: "The modern gentleman",
    category: "Haircuts",
    image: "gallery-cut.jpg",
    alt: "Barber shaping a short haircut with clippers",
    description: "Clean sides. Natural texture.",
  },
  {
    name: "Made to measure",
    category: "Haircuts",
    image: "gallery-style.jpg",
    alt: "Scissor work on a textured men’s haircut",
    description: "Scissor work with character.",
  },
  {
    name: "A sharper silhouette",
    category: "Beards",
    image: "transformation.webp",
    alt: "Illustrative groomed haircut and neatly shaped beard",
    description: "Considered lines. A balanced finish.",
  },
];
function Gallery() {
  const [filter, setFilter] = useState("All looks");
  const [comparison, setComparison] = useState(50);
  return (
    <section id="gallery" className="section gallery-section">
      <div className="section-heading-row">
        <SectionTitle
          eyebrow="THE FINISHING TOUCH"
          title="Good grooming. Great character."
          text="Find your next look. Bring your own personality."
        />
        <div className="filters" aria-label="Filter hairstyle inspiration">
          {["All looks", "Haircuts", "Beards"].map((label) => (
            <button
              type="button"
              key={label}
              aria-pressed={filter === label}
              onClick={() => setFilter(label)}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="gallery-grid">
        {looks
          .filter((look) => filter === "All looks" || look.category === filter)
          .map((look) => (
            <figure className="look" key={look.name}>
              <div
                className={
                  "look-image " +
                  (look.category === "Beards" ? "look-beard" : "")
                }
              >
                <img
                  src={`./images/${look.image}`}
                  alt={look.alt}
                  width="700"
                  height="850"
                  loading="lazy"
                />
                <span className="image-category">{look.category}</span>
              </div>
              <figcaption>
                <h3>{look.name}</h3>
                <p>{look.description}</p>
              </figcaption>
            </figure>
          ))}
      </div>
      <p className="sample-caption">
        Style inspiration · Stock photography and AI-generated examples, not
        customer results.
      </p>
      <div className="transformation">
        <div className="transformation-copy">
          <p className="eyebrow">
            <span />A LITTLE REFINEMENT
          </p>
          <h2>
            Same you.
            <br />
            <em>A fresh perspective.</em>
          </h2>
          <p>
            A considered cut. A cleaner beard line. Explore an illustrative
            before-and-after look, then make time for your own grooming ritual.
          </p>
          <p className="comparison-note">
            AI-generated style concept. Individual results vary.
          </p>
          <a className="text-link" href="#booking">
            Find your time in the chair <Icon kind="arrow" />
          </a>
        </div>
        <div>
          <div
            className="comparison"
            style={{ "--reveal": `${comparison}%` } as CSSProperties}
          >
            <div
              className="comparison-image comparison-before"
              role="img"
              aria-label="Illustrative man with overgrown hair and beard"
            />
            <div
              className="comparison-image comparison-after"
              role="img"
              aria-label="Same illustrative man with a tapered haircut and trimmed beard"
            />
            {comparison > 12 && (
              <span className="compare-label before-label">BEFORE</span>
            )}
            {comparison < 88 && (
              <span className="compare-label after-label">AFTER</span>
            )}
            <div className="comparison-divider">
              <span aria-hidden="true">↔</span>
            </div>
          </div>
          <label className="comparison-control" htmlFor="comparison">
            Compare the look{" "}
            <input
              id="comparison"
              type="range"
              min="0"
              max="100"
              value={comparison}
              aria-valuetext={`${comparison}% before, ${100 - comparison}% after`}
              onChange={(e) => setComparison(Number(e.target.value))}
            />
            <span aria-hidden="true">↔</span>
          </label>
        </div>
      </div>
    </section>
  );
}
function Booking({
  selectedService,
  setSelectedService,
}: {
  selectedService: string;
  setSelectedService: (id: string) => void;
}) {
  const [date, setDate] = useState(todayISO);
  const [selection, setSelection] = useState({ key: "", value: "" });
  const [slots, setSlots] = useState<string[]>([]);
  const [requestStatus, setStatus] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [retry, setRetry] = useState(0);
  const [loadedKey, setLoadedKey] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmation, setConfirmation] = useState<Appointment | null>(null);
  const confirmRef = useRef<HTMLDivElement>(null);
  const service =
    services.find((item) => item.id === selectedService) ?? services[0];
  const requestKey = `${date}|${service.id}|${retry}`;
  const status = loadedKey === requestKey ? requestStatus : "loading";
  const time = selection.key === requestKey ? selection.value : "";
  function setTime(value: string) {
    setSelection({ key: requestKey, value });
  }
  useEffect(() => {
    let current = true;
    getAvailability(date, service.duration)
      .then((result) => {
        if (current) {
          setSlots(result);
          setStatus("ready");
          setLoadedKey(requestKey);
        }
      })
      .catch((reason: unknown) => {
        if (current) {
          setLoadError(
            reason instanceof Error
              ? reason.message
              : "We couldn’t load the demo times. Please try again.",
          );
          setStatus("error");
          setLoadedKey(requestKey);
        }
      });
    return () => {
      current = false;
    };
  }, [date, service.duration, requestKey]);
  useEffect(() => {
    if (confirmation) confirmRef.current?.focus();
  }, [confirmation]);
  function invalidate() {
    setTime("");
    setStatus("loading");
    setError("");
    setRetry((value) => value + 1);
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    if (!time) {
      setError("Please choose an available appointment time.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      setConfirmation(
        await saveAppointment({ date, time, serviceId: service.id }),
      );
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "Your demo appointment could not be saved. Please try again.",
      );
      setTime("");
      setStatus("loading");
      setRetry((value) => value + 1);
    } finally {
      setSaving(false);
    }
  }
  return (
    <section id="booking" className="section booking-section">
      <div className="booking-intro">
        <p className="eyebrow">
          <span />
          YOUR CHAIR IS WAITING
        </p>
        <h2>
          Make a little
          <br />
          time for <em>yourself.</em>
        </h2>
        <p>
          Choose your ritual. Pick your time.
          <br />
          We’ll take it from there.
        </p>
        <div className="booking-promise">
          <Icon kind="clock" />
          <span>
            A moment to slow down.
            <br />
            <strong>A look to step out in.</strong>
          </span>
        </div>
        <p className="demo-note">
          <strong>Try the booking demo</strong>
          <br />
          Sample prices and availability. Nothing is sent to a barbershop. Demo
          reservations stay in this browser.
        </p>
      </div>
      <div className="booking-panel">
        {confirmation ? (
          <div className="confirmation" ref={confirmRef} tabIndex={-1}>
            <Icon kind="spark" />
            <p className="eyebrow">DEMO APPOINTMENT SAVED</p>
            <h3>A little time, just for you.</h3>
            <p>
              {
                services.find((item) => item.id === confirmation.serviceId)
                  ?.name
              }
            </p>
            <p>
              {formatDate(confirmation.date)} at {confirmation.time}
            </p>
            <p className="demo-note">
              Saved on this browser only. This is a practice booking, not a real
              appointment.
            </p>
            <button
              className="button"
              type="button"
              onClick={() => {
                setConfirmation(null);
                invalidate();
                setRetry((value) => value + 1);
                requestAnimationFrame(() =>
                  document.getElementById("service")?.focus(),
                );
              }}
            >
              Try another appointment <Icon kind="arrow" />
            </button>
          </div>
        ) : (
          <form onSubmit={submit}>
            <div className="form-heading">
              <span className="eyebrow">TAKE YOUR PICK</span>
              <span>01 — 03</span>
            </div>
            <h3>Book your grooming ritual</h3>
            <label htmlFor="service">
              01 <span>Your service</span>
            </label>
            <select
              id="service"
              value={selectedService}
              onChange={(e) => {
                invalidate();
                setSelectedService(e.target.value);
              }}
            >
              {services.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name} · {item.duration} min · {item.price} MAD
                </option>
              ))}
            </select>
            <label htmlFor="date">
              02 <span>Your day</span>
            </label>
            <input
              id="date"
              type="date"
              required
              min={todayISO()}
              value={date}
              onChange={(e) => {
                invalidate();
                setDate(e.target.value);
              }}
            />
            <fieldset className="time-field">
              <legend>
                03 <span>Your time</span>
              </legend>
              <div aria-live="polite">
                {status === "loading" ? (
                  <p className="slot-notice">Finding your available times…</p>
                ) : status === "error" ? (
                  <p className="slot-notice">
                    {loadError}{" "}
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => {
                        setStatus("loading");
                        setRetry((value) => value + 1);
                      }}
                    >
                      Try again
                    </button>{" "}
                    <button
                      type="button"
                      className="text-link"
                      onClick={() => {
                        try {
                          localStorage.removeItem("barber-house-demo-v1");
                          invalidate();
                        } catch {
                          setLoadError(
                            "Browser storage is blocked. Allow site storage in your browser, then try again.",
                          );
                        }
                      }}
                    >
                      Clear demo reservations
                    </button>
                  </p>
                ) : slots.length === 0 ? (
                  <p className="slot-notice">
                    No times available on this day. Choose another date. Our
                    sample shop is closed on Sundays.
                  </p>
                ) : (
                  <div className="time-grid">
                    {slots.map((slot) => (
                      <label className="time-option" key={slot}>
                        <input
                          type="radio"
                          name="time"
                          value={slot}
                          checked={time === slot}
                          onChange={() => {
                            setTime(slot);
                            setError("");
                          }}
                        />
                        <span>{slot}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </fieldset>
            <p className="form-error" id="booking-error" role="alert">
              {error}
            </p>
            <div className="booking-total">
              <span>{service.duration} minutes, well spent</span>
              <strong>
                {service.price} <small>MAD</small>
              </strong>
            </div>
            <button
              type="submit"
              className="button booking-submit"
              disabled={saving || status !== "ready" || slots.length === 0}
              aria-describedby={error ? "booking-error" : undefined}
            >
              {saving ? "Saving your demo…" : "Reserve a demo appointment"}
              <Icon kind="arrow" />
            </button>
            <p className="form-footnote">
              No payment. No personal information required.
            </p>
          </form>
        )}
      </div>
    </section>
  );
}
export default function BarberHouse() {
  const [selectedService, setSelectedService] = useState(services[0].id);
  const [bookingRevision, setBookingRevision] = useState(0);
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <div className="site-shell">
        <Header />
        <main id="main">
          <section className="hero section" id="home">
            <div className="hero-copy">
              <p className="eyebrow">
                <span />
                FOR THE MAN YOU ARE
              </p>
              <h1>
                A finer cut.
                <br />A stronger
                <br />
                <em>first impression.</em>
              </h1>
              <p className="hero-description">
                Good grooming is more than a haircut.
                <br className="desktop-break" /> It’s a little care. A little
                craft. And a lot of you.
              </p>
              <div className="hero-actions">
                <a className="button" href="#booking">
                  Find your chair <Icon kind="arrow" />
                </a>
                <a className="quiet-link" href="#services">
                  Explore our services <span aria-hidden="true">↗</span>
                </a>
              </div>
              <div className="hero-note">
                <span className="tiny-rule" />
                <p>CONSIDERED CUTS. PERSONAL SERVICE.</p>
              </div>
            </div>
            <div className="hero-visual">
              <div className="hero-image-frame">
                <img
                  className="hero-image"
                  src="./images/hero.jpg"
                  alt="Barber carefully refining a client’s haircut in a barbershop"
                  width="1000"
                  height="1300"
                  fetchPriority="high"
                />
                <div className="image-shade" />
                <div className="photo-caption">
                  <span>THE BARBER HOUSE</span>
                  <span>A cut above the everyday.</span>
                </div>
              </div>
              <div className="craft-seal">
                <Icon />
                <span>
                  GOOD GROOMING
                  <br />
                  <strong>
                    NEVER GOES
                    <br />
                    OUT OF STYLE.
                  </strong>
                </span>
              </div>
              <span className="image-side-label">
                PRECISION IN EVERY DETAIL
              </span>
            </div>
          </section>
          <div className="ritual-strip">
            <span>CLASSIC CRAFT</span>
            <i aria-hidden="true">✦</i>
            <span>MODERN CHARACTER</span>
            <i aria-hidden="true">✦</i>
            <span>YOUR MOMENT</span>
            <i aria-hidden="true">✦</i>
            <span>THE BARBER HOUSE</span>
          </div>
          <section className="section services-section" id="services">
            <div className="section-heading-row">
              <SectionTitle
                eyebrow="THE SERVICE MENU"
                title="The essentials. Done exceptionally."
                text="From a fresh cut to the full ritual. Find what feels like you."
              />
              <span className="small-note">SAMPLE MENU · PRICES IN MAD</span>
            </div>
            <div className="services-grid">
              {services.map((service, index) => (
                <article className="service-card" key={service.id}>
                  <div className="service-card-top">
                    <Icon kind={service.icon} />
                    <span>0{index + 1}</span>
                  </div>
                  <h3>{service.name}</h3>
                  <p>{service.description}</p>
                  <div className="service-meta">
                    <span>{service.duration} MIN</span>
                    <span>
                      {service.price} <small>MAD</small>
                    </span>
                  </div>
                  <a
                    href="#booking"
                    className="service-link"
                    onClick={() => {
                      setSelectedService(service.id);
                      setBookingRevision((value) => value + 1);
                    }}
                    aria-label={`Make it yours — ${service.name}`}
                  >
                    Make it yours <Icon kind="arrow" />
                  </a>
                </article>
              ))}
            </div>
          </section>
          <section className="section experience-section" id="experience">
            <div className="experience-image">
              <img
                src="./images/gallery-style.jpg"
                alt="Barber taking care over the details of a men’s haircut"
                width="700"
                height="850"
                loading="lazy"
              />
              <span className="image-category">CRAFT OVER SHORTCUTS</span>
            </div>
            <div className="experience-copy">
              <p className="eyebrow">
                <span />
                MORE THAN THE MIRROR
              </p>
              <h2>
                A proper cut.
                <br />
                <em>A personal ritual.</em>
              </h2>
              <p>
                There’s something about settling into the barber’s chair. The
                conversation slows. The details come into focus. For a little
                while, it’s all about you.
              </p>
              <p>
                Our approach is simple. Listen first. Work with care. Shape a
                look that fits your hair, your routine and your own sense of
                style.
              </p>
              <div className="experience-steps">
                {[
                  ["Let’s talk", "Your style. Your routine. Your kind of cut."],
                  ["The craft", "Considered lines and attention to detail."],
                  ["The finish", "Styling advice to make the look your own."],
                ].map(([title, text], i) => (
                  <div key={title}>
                    <span>0{i + 1}</span>
                    <h3>{title}</h3>
                    <p>{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
          <Gallery />
          <Booking
            key={bookingRevision}
            selectedService={selectedService}
            setSelectedService={setSelectedService}
          />
          <section className="section visit-section" id="visit">
            <SectionTitle
              eyebrow="COME AS YOU ARE"
              title="Leave feeling like yourself."
              text="A good chair. A considered cut. A little time well spent."
            />
            <div className="visit-details">
              <div>
                <Icon kind="pin" />
                <h3>Find the house</h3>
                <p>
                  Casablanca, Morocco
                  <br />
                  Street address to be confirmed.
                </p>
                <span className="small-note">PLACEHOLDER LOCATION</span>
              </div>
              <div>
                <Icon kind="clock" />
                <h3>Make time</h3>
                <p>
                  Monday – Saturday <strong>09:00 – 19:00</strong>
                  <br />
                  Sunday <strong>Closed</strong>
                </p>
                <span className="small-note">SAMPLE OPENING HOURS</span>
              </div>
              <a className="button button-outline" href="#booking">
                Choose your moment <Icon kind="arrow" />
              </a>
            </div>
          </section>
        </main>
        <footer className="site-footer">
          <a className="brand" href="#home">
            <Icon />
            <span>
              THE BARBER HOUSE<small>THE ART OF GROOMING</small>
            </span>
          </a>
          <p>A little craft. A lot of character.</p>
          <a href="#home">Back to top ↑</a>
          <div className="footer-bottom">
            <span>© {COPYRIGHT_YEAR} The Barber House · Concept website</span>
            <span>
              Demo business details ·{" "}
              <a href="./CREDITS.txt" target="_blank" rel="noreferrer">
                Image credits
              </a>
            </span>
          </div>
        </footer>
      </div>
    </>
  );
}
