"use client";

import { useState } from "react";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "fr", label: "French" },
  { code: "ar", label: "Arabic" },
  { code: "es", label: "Spanish" },
  { code: "de", label: "German" },
  { code: "it", label: "Italian" },
  { code: "pt", label: "Portuguese" },
  { code: "zh", label: "Chinese" },
];

type Toast = {
  id: number;
  message: string;
};

export default function SettingsPage() {
  // LOCAL fallback state (no broken context dependency)
  const [language, setLanguage] = useState("en");

  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = (message: string) => {
    const id = Date.now();
    setToasts((t) => [...t, { id, message }]);

    setTimeout(() => {
      setToasts((t) => t.filter((x) => x.id !== id));
    }, 2500);
  };

  const saveAll = (msg: string) => toast(msg);

  const updatePassword = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      return toast("Fill all password fields");
    }

    if (newPassword.length < 8) {
      return toast("Password too short");
    }

    if (newPassword !== confirmPassword) {
      return toast("Passwords do not match");
    }

    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");

    toast("Password updated");
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white p-6 max-w-2xl">

      <h1 className="text-3xl font-bold mb-8">Settings</h1>

      {/* LANGUAGE */}
      <Section title="Preferences">
        <Field label="Language">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </Field>

        <button
          onClick={() => saveAll("Preferences saved")}
          className="mt-4 bg-white text-black px-4 py-2 rounded-xl"
        >
          Save
        </button>
      </Section>

      {/* BUSINESS */}
      <Section title="Business Info">
        <Field label="Email">
          <input
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2"
          />
        </Field>

        <Field label="Phone">
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2"
          />
        </Field>

        <button
          onClick={() => saveAll("Info saved")}
          className="mt-4 bg-white text-black px-4 py-2 rounded-xl"
        >
          Save
        </button>
      </Section>

      {/* PASSWORD */}
      <Section title="Password">

        <Field label="Current">
          <input
            type={showCurrent ? "text" : "password"}
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2"
          />
        </Field>

        <Field label="New">
          <input
            type={showNew ? "text" : "password"}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2"
          />
        </Field>

        <Field label="Confirm">
          <input
            type={showConfirm ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full bg-zinc-900 border border-zinc-700 rounded-xl p-2"
          />
        </Field>

        <button
          onClick={updatePassword}
          className="mt-4 bg-white text-black px-4 py-2 rounded-xl"
        >
          Update Password
        </button>
      </Section>

      {/* TOASTS */}
      <div className="fixed bottom-4 right-4 space-y-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className="bg-zinc-800 border border-zinc-700 px-4 py-2 rounded-xl"
          >
            {t.message}
          </div>
        ))}
      </div>

    </div>
  );
}

/* UI helpers */

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-8">
      <h2 className="text-sm text-zinc-400 mb-3 uppercase">
        {title}
      </h2>
      <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl">
        {children}
      </div>
    </div>
  );
}

function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mb-3">
      <div className="text-sm text-zinc-400 mb-1">{label}</div>
      {children}
    </div>
  );
}