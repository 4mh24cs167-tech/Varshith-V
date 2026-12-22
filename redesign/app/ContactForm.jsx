"use client";

import { useRef, useState } from "react";
import { ArrowUpRight, Check, X, Send } from "lucide-react";

export default function ContactForm({ email }) {
  const dialog = useRef(null);
  const [status, setStatus] = useState("idle");
  const sending = status === "sending";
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
      encodeURIComponent(fields.get("_subject")) +
      "&body=" +
      encodeURIComponent(body);
  }

  async function send(event) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    if (fields.get("_honey")) return;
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
    fields.set("_url", window.location.origin + window.location.pathname);
    setStatus("sending");
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 75000);
    try {
      const response = await fetch(form.action, {
        method: "POST",
        headers: { Accept: "application/json" },
        body: fields,
        signal: controller.signal,
      });
      const data = await response.json();
      if (!response.ok || !(data.success === true || data.success === "true")) {
        setStatus(
          /activat|confirm your/i.test(data?.message || "")
            ? "activation"
            : "error",
        );
        return;
      }
      form.reset();
      setStatus("accepted");
    } catch {
      setStatus("error");
    } finally {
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
              action={"https://formsubmit.co/ajax/" + email}
              onSubmit={send}
              aria-busy={sending}
              onInput={(e) => {
                e.target.setCustomValidity("");
                if (!sending) setStatus("idle");
              }}
            >
              <input
                type="hidden"
                name="_subject"
                value="New message from the Varshith V portfolio"
              />
              <input
                name="_honey"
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
                {sending
                  ? "Waiting for confirmation. This can take up to 75 seconds."
                  : status === "activation"
                    ? "The form is awaiting email activation. You can email me directly below."
                    : status === "error"
                      ? "Delivery unconfirmed. Try again or open your email app below and send the prepared draft."
                      : "FormSubmit forwards your message to my inbox."}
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
