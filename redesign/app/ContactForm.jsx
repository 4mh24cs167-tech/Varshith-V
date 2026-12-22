"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Check, X, Send } from "lucide-react";

export default function ContactForm({ email }) {
  const dialog = useRef(null);
  const [status, setStatus] = useState("idle");
  const sending = status === "sending" || status === "pending";
  function prepareEmail(event) {
    const link = event.currentTarget;
    const fields = new FormData(link.closest("form"));
    const body = [
      fields.get("message"),
      "",
      fields.get("name"),
      fields.get("email"),
    ]
      .join("\r\n")
      .trim();
    link.href =
      "mailto:" +
      email +
      "?subject=" +
      encodeURIComponent(fields.get("subject")) +
      "&body=" +
      encodeURIComponent(body);
  }

  async function send(event) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    if (fields.get("botcheck")) return;
    for (const field of ["name", "email", "message"]) {
      const value = fields.get(field).trim();
      if (!value) {
        const input = form.elements.namedItem(field);
        input.setCustomValidity("Please fill in this field.");
        input.reportValidity();
        return;
      }
      fields.set(field, value);
    }
    if (!fields.get("access_key")) {
      setStatus("unconfigured");
      return;
    }
    setStatus("sending");
    const controller = new AbortController();
    const pending = setTimeout(() => setStatus("pending"), 2500);
    const timer = setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: fields,
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok || data.success !== true) {
        setStatus("error");
        return;
      }
      form.reset();
      setStatus("accepted");
    } catch {
      setStatus("error");
    } finally {
      clearTimeout(pending);
      clearTimeout(timer);
    }
  }
  return (
    <>
      <button
        className="send-cta"
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialog.current.showModal()}
      >
        Message me <ArrowUpRight size={16} />
      </button>
      <dialog
        ref={dialog}
        className="message-dialog"
        aria-labelledby="message-title"
        onClose={() => {
          if (status === "accepted") setStatus("idle");
        }}
        onClick={(e) => {
          if (e.target === e.currentTarget) dialog.current.close();
        }}
      >
        <div>
          <span className="mail-cover" aria-hidden="true">
            <i />
          </span>
          <button
            className="close"
            type="button"
            aria-label="Close message form"
            onClick={() => dialog.current.close()}
          >
            <X />
          </button>
          <small>Get in touch</small>
          <h2 id="message-title">
            Let’s talk<span>.</span>
          </h2>
          {status === "accepted" ? (
            <div className="message-sent" role="status">
              <div className="mail-flight" aria-hidden="true">
                <i />
                <Check size={30} />
              </div>
              <p>Thanks! Your message was submitted.</p>
              <button
                className="send-cta"
                type="button"
                onClick={() => {
                  dialog.current.close();
                }}
              >
                Done
              </button>
            </div>
          ) : (
            <form
              method="post"
              action="https://api.web3forms.com/submit"
              onSubmit={send}
              aria-busy={sending}
              onInput={(e) => {
                e.target.setCustomValidity("");
                if (!sending) setStatus("idle");
              }}
            >
              <input
                type="hidden"
                name="access_key"
                value={
                  process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim() ||
                  "d4e09977-d5a2-4aa5-ae32-ac32cab1b380"
                }
              />
              <input
                type="hidden"
                name="subject"
                value="New message from the Varshith V portfolio"
              />
              <input
                type="checkbox"
                name="botcheck"
                hidden
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
              />
              <label>
                Your name
                <input
                  name="name"
                  type="text"
                  autoComplete="name"
                  required
                  maxLength={100}
                  readOnly={sending}
                />
              </label>
              <label>
                Email address
                <input
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  maxLength={254}
                  readOnly={sending}
                />
              </label>
              <label>
                Message
                <textarea
                  name="message"
                  rows={4}
                  maxLength={3000}
                  required
                  readOnly={sending}
                  placeholder="What would you like to build?"
                />
              </label>
              <button className="send-cta" type="submit" disabled={sending}>
                {sending ? "Sending…" : "Send message"}
                <Send size={16} />
              </button>
              <p className="form-feedback" role="status">
                {status === "pending"
                  ? "Still waiting for confirmation. Your draft is safe here."
                  : sending
                    ? "Submitting your message..."
                    : status === "unconfigured"
                      ? "Please use the email link below to send your draft."
                      : status === "error"
                        ? "Delivery unconfirmed. Open your email app below to send your draft."
                        : "Your name, email and message go directly to my inbox."}
              </p>
              <a href={"mailto:" + email} onClick={prepareEmail}>
                {email} <ArrowUpRight size={16} />
              </a>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
