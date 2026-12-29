"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/context/language-context";
import { parseNewsletterEmail } from "@/lib/newsletter/email-validation";

const INVALID_EMAIL_MESSAGE = "Please enter a valid email address.";
const GENERAL_FAILURE_MESSAGE = "Unable to subscribe right now. Please try again.";
const SUCCESS_MESSAGE = "Thank you for subscribing to Shrimp.News.";
const ALREADY_SUBSCRIBED_MESSAGE = "You're already subscribed to Shrimp.News.";

/** "The Shrimp Brief" copy from the reference prototype (shrimpBriefCopy). */
const BRIEF_COPY = {
  en: {
    eyebrow: "Shrimp News Brief",
    title: "The Shrimp Brief",
    description: "Prices, disease alerts, policy updates and market intelligence — delivered every Monday. Free forever.",
    cadence: "You'll receive the Shrimp Brief every Monday — free forever.",
    action: "Subscribe free",
    email: "Email address",
  },
  hi: {
    eyebrow: "झींगा समाचार संक्षेप",
    title: "श्रिम्प ब्रीफ़",
    description: "कीमतें, रोग अलर्ट, नीति अपडेट और बाज़ार विश्लेषण हर सोमवार। हमेशा मुफ़्त।",
    cadence: "हर सोमवार श्रिम्प ब्रीफ़ पाएँ। हमेशा मुफ़्त।",
    action: "मुफ़्त सदस्यता लें",
    email: "ईमेल पता",
  },
  te: {
    eyebrow: "రొయ్యల వార్తల సంక్షిప్తం",
    title: "ష్రింప్ బ్రీఫ్",
    description: "ధరలు, వ్యాధి హెచ్చరికలు, విధాన తాజా సమాచారం, మార్కెట్ విశ్లేషణ ప్రతి సోమవారం. ఎప్పటికీ ఉచితం।",
    cadence: "ప్రతి సోమవారం ష్రింప్ బ్రీఫ్ పొందండి. ఎప్పటికీ ఉచితం.",
    action: "ఉచితంగా సభ్యత్వం పొందండి",
    email: "ఇమెయిల్ చిరునామా",
  },
} as const;

export function NewsletterSection() {
  const { t, language } = useLanguage();
  const brief = BRIEF_COPY[language] ?? BRIEF_COPY.en;
  const sectionRef = useRef<HTMLElement>(null);

  // The prototype traces the Brief's border once it scrolls into view.
  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          target.classList.add("brief-in-view");
          observer.unobserve(target);
        }
      },
      { threshold: 0.25 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const emailInvalid = error === INVALID_EMAIL_MESSAGE;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;

    const parsed = parseNewsletterEmail(email);
    if (!parsed.ok) {
      setError(INVALID_EMAIL_MESSAGE);
      setMessage("");
      return;
    }

    setError("");
    setMessage("");
    setBusy(true);
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: parsed.email }),
      });
      const body = (await response.json().catch(() => null)) as {
        success?: boolean;
        code?: string;
        message?: string;
      } | null;

      if (response.ok && body?.success !== false) {
        const code = (body?.code || "").toUpperCase();
        if (code === "ALREADY_SUBSCRIBED") {
          setMessage(body?.message || ALREADY_SUBSCRIBED_MESSAGE);
        } else {
          setMessage(body?.message || SUCCESS_MESSAGE);
        }
        setEmail("");
        return;
      }

      if (body?.code === "INVALID_EMAIL") {
        setError(INVALID_EMAIL_MESSAGE);
        return;
      }

      setError(body?.message || GENERAL_FAILURE_MESSAGE);
    } catch {
      setError(GENERAL_FAILURE_MESSAGE);
    } finally {
      setBusy(false);
    }
  };

  // Sign-up structure from the Shrimp.News prototype; subscribe logic unchanged.
  return (
    <section
      ref={sectionRef}
      className="sign-up editorial-newsletter shrimp-brief"
      id="newsletter"
      aria-labelledby="newsletter-title"
    >
      <div className="newsletter-intro">
        <p className="label">{brief.eyebrow}</p>
        <h3 id="newsletter-title">{brief.title}</h3>
        <p>{brief.description}</p>
      </div>
      <form onSubmit={handleSubmit} noValidate data-newsletter>
        <p className="newsletter-cadence" id="brief-cadence">{brief.cadence}</p>
        <label className="visually-hidden" htmlFor="email-preview">{brief.email}</label>
        <div className="email-field">
          <input
            id="email-preview"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              if (error) setError("");
            }}
            placeholder="you@company.com"
            autoComplete="email"
            aria-describedby="brief-cadence"
            required
            disabled={busy}
            aria-invalid={emailInvalid}
          />
          <button type="submit" disabled={busy}>
            {busy ? t("newsletterSubscribing") : brief.action}
          </button>
        </div>
        <span className="form-status" aria-live="polite">
          {error || message}
        </span>
      </form>
    </section>
  );
}
