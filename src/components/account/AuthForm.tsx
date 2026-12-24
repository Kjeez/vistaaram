"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCustomer } from "@/context/CustomerContext";
import { errorMessage } from "@/lib/account";
import { normalizePhone } from "@/lib/checkout";
import { Field, inputClass, Loading, Notice, primaryButtonClass } from "./ui";

/** Only same-site paths are allowed as post-login destinations. */
export function safeNext(next?: string | null) {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/account";
}

export default function AuthForm({ mode, next }: { mode: "login" | "register"; next?: string }) {
  const router = useRouter();
  const { customer, loading, login, register } = useCustomer();
  const destination = safeNext(next);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading && customer) router.replace(destination);
  }, [loading, customer, destination, router]);

  if (loading || customer) return <Loading />;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError("Enter a valid email address.");
    if (mode === "register") {
      if (!firstName.trim()) return setError("Please enter your first name.");
      if (password.length < 8) return setError("Password must be at least 8 characters.");
      if (phone && !/^[6-9]\d{9}$/.test(normalizePhone(phone))) return setError("Enter a valid 10-digit mobile number.");
    }
    if (!password) return setError("Enter your password.");

    setBusy(true);
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register({
          email,
          password,
          firstName,
          lastName,
          phone: phone ? `+91${normalizePhone(phone)}` : undefined,
        });
      }
      router.replace(destination);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  const otherHref = `${mode === "login" ? "/account/register" : "/account/login"}${next ? `?next=${encodeURIComponent(next)}` : ""}`;

  return (
    <div className="max-w-[440px] mx-auto">
      <div className="text-center mb-8">
        <h1 className="font-display font-medium text-[#7A1F2B] text-[2rem] leading-tight mb-2">
          {mode === "login" ? "Welcome back" : "Create your account"}
        </h1>
        <p className="text-[#8E8783] text-[14px]">
          {mode === "login"
            ? "Log in to see your orders, saved addresses and wishlist."
            : "Track orders, save addresses and check out faster."}
        </p>
      </div>

      <div className="bg-white/70 border border-[#E6DED2] rounded-xl p-6 md:p-8 flex flex-col gap-5">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
          {mode === "register" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="First name *">
                <input autoComplete="given-name" className={inputClass} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              </Field>
              <Field label="Last name">
                <input autoComplete="family-name" className={inputClass} value={lastName} onChange={(e) => setLastName(e.target.value)} />
              </Field>
            </div>
          )}
          <Field label="Email *">
            <input type="email" autoComplete="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          {mode === "register" && (
            <Field label="Mobile number">
              <input type="tel" inputMode="numeric" autoComplete="tel-national" className={inputClass} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="98765 43210" />
            </Field>
          )}
          <Field label={mode === "register" ? "Password * (min. 8 characters)" : "Password *"}>
            <input
              type="password"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              className={inputClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field>

          {mode === "login" && (
            <Link href="/account/forgot-password" className="self-end -mt-2 text-[13px] text-[#751E29] hover:underline">
              Forgot password?
            </Link>
          )}

          {error && <Notice tone="error">{error}</Notice>}

          <button type="submit" disabled={busy} className={`${primaryButtonClass} w-full`}>
            {busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>

        <p className="text-center text-[14px] text-[#5A4F46]">
          {mode === "login" ? "New to Vistaaram? " : "Already have an account? "}
          <Link href={otherHref} className="text-[#751E29] font-medium hover:underline">
            {mode === "login" ? "Create an account" : "Log in"}
          </Link>
        </p>
      </div>
    </div>
  );
}
