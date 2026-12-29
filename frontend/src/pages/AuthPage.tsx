import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ArrowLeft, Eye, EyeOff, KeyRound, MailCheck } from "lucide-react";
import { assets } from "../lib/assets";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

type AuthStep = "auth" | "otp" | "forgot-email" | "forgot-reset";

const AuthPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Switch between Login and Signup based on the URL path
  const isSignup = location.pathname === "/signup";

  const [step, setStep] = useState<AuthStep>("auth");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Shared OTP & reset fields
  const [otpEmail, setOtpEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [isResending, setIsResending] = useState(false);

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearMessages = () => {
    setError("");
    setInfoMessage("");
  };

  // Handle Login or Signup form submit
  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearMessages();

    const trimmedEmail = email.trim();

    if (isSignup && !name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (isSignup && password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (!password) {
      setError("Please enter your password.");
      return;
    }

    if (isSignup && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setIsSubmitting(true);

      const endpoint = isSignup ? "/api/auth/register" : "/api/auth/login";
      const payload = isSignup
        ? { name: name.trim(), email: trimmedEmail, password }
        : { email: trimmedEmail, password };

      const res = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      // Unverified user tried to log in -> jump straight to OTP step
      if (res.status === 403) {
        setOtpEmail(trimmedEmail.toLowerCase());
        setStep("otp");
        setInfoMessage(data?.message || "We sent a fresh OTP to your email.");
        return;
      }

      if (!res.ok) {
        setError(data?.message || "Authentication failed. Please try again.");
        return;
      }

      // After signup -> show 6-digit email verification OTP step
      if (isSignup || data?.data?.needsVerification) {
        setOtpEmail(data?.data?.email || trimmedEmail.toLowerCase());
        setStep("otp");
        setInfoMessage(data?.message || "Check your inbox for the 6-digit OTP.");
        return;
      }

      navigate("/dashboard");
    } catch {
      setError("Could not connect to the server. Is the backend running?");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle verifying signup OTP
  const handleVerifyOtp = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearMessages();

    if (otp.trim().length !== 6) {
      setError("Please enter the 6-digit OTP code.");
      return;
    }

    try {
      setIsSubmitting(true);

      const res = await fetch(`${API_URL}/api/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: otpEmail, otp: otp.trim() }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.message || "Invalid or expired OTP.");
        return;
      }

      navigate("/dashboard");
    } catch {
      setError("Could not connect to the server. Is the backend running?");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Resend signup OTP
  const handleResendOtp = async () => {
    clearMessages();

    try {
      setIsResending(true);

      const res = await fetch(`${API_URL}/api/auth/resend-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email: otpEmail }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.message || "Could not resend OTP.");
        return;
      }

      setInfoMessage("A new 6-digit OTP has been sent to your email.");
    } catch {
      setError("Could not connect to the server. Is the backend running?");
    } finally {
      setIsResending(false);
    }
  };

  // Forgot Password Step 1: request a 6-digit reset OTP
  const handleForgotEmail = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearMessages();

    const trimmedEmail = (otpEmail || email).trim().toLowerCase();
    if (!trimmedEmail) {
      setError("Please enter your email address.");
      return;
    }

    try {
      setIsSubmitting(true);

      const res = await fetch(`${API_URL}/api/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.message || "Could not send reset code.");
        return;
      }

      setOtpEmail(trimmedEmail);
      setOtp("");
      setNewPassword("");
      setStep("forgot-reset");
      setInfoMessage(
        data?.message ||
          "If an account exists with this email, a reset code has been sent."
      );
    } catch {
      setError("Could not connect to the server. Is the backend running?");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Forgot Password Step 2: verify OTP & save new password
  const handleResetPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearMessages();

    if (otp.trim().length !== 6) {
      setError("Please enter the 6-digit reset code.");
      return;
    }

    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }

    try {
      setIsSubmitting(true);

      const res = await fetch(`${API_URL}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          email: otpEmail,
          otp: otp.trim(),
          newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data?.message || "Could not reset password.");
        return;
      }

      setEmail(otpEmail);
      setPassword("");
      setOtp("");
      setNewPassword("");
      setStep("auth");
      setInfoMessage(
        data?.message || "Password reset! Please sign in with your new password."
      );
    } catch {
      setError("Could not connect to the server. Is the backend running?");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="cozy-grain flex min-h-screen items-center justify-center bg-[var(--cozy-bg)] p-4 text-[var(--cozy-text)] sm:p-6">
      <div className="cozy-shadow-lg grid w-full max-w-4xl overflow-hidden rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] lg:grid-cols-2">
        {/* Left side: Cozy image card (hidden on mobile) */}
        <div className="relative hidden overflow-hidden p-4 lg:block">
          <div className="relative h-full min-h-[540px] w-full overflow-hidden rounded-2xl">
            <img
              src={assets.heroImage}
              alt="Friends hanging out on CozyHang"
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#16100c]/95 via-[#16100c]/30 to-transparent" />

            <div className="absolute bottom-6 left-6 right-6">
              <h2 className="font-display text-2xl font-semibold leading-snug text-[#fdf5e9]">
                A quiet corner made just for your favorite people.
              </h2>
              <p className="mt-2 text-xs text-[#d6c5b7]">
                Watch together · See each other · Save every good frame
              </p>
            </div>
          </div>
        </div>

        {/* Right side: Login / Signup / OTP / Forgot Password */}
        <div className="flex flex-col justify-center p-7 sm:p-10">
          {/* Top row: Logo + Home link */}
          <div className="mb-8 flex items-center justify-between gap-4">
            <Link to="/" className="shrink-0">
              <img
                src={assets.logo}
                alt="CozyHang"
                className="h-7 w-auto object-contain"
              />
            </Link>

            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--cozy-text-muted)] transition-colors hover:text-[var(--cozy-text)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Home
            </Link>
          </div>

          {step === "otp" && (
            <>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--cozy-accent)]/25 bg-[var(--cozy-accent)]/10 text-[var(--cozy-accent-text)]">
                <MailCheck className="h-6 w-6" />
              </div>

              <h1 className="font-display text-3xl font-semibold text-[var(--cozy-text)]">
                Verify your email
              </h1>
              <p className="mt-2 text-sm text-[var(--cozy-text-muted)]">
                Enter the 6-digit code we sent to{" "}
                <span className="font-medium text-[var(--cozy-text)]">
                  {otpEmail}
                </span>
                .
              </p>

              <form onSubmit={handleVerifyOtp} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="otp"
                    className="mb-1.5 block text-xs font-medium text-[var(--cozy-text-muted)]"
                  >
                    Verification code
                  </label>
                  <input
                    id="otp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="123456"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    className="tabular-nums w-full rounded-xl border border-[var(--cozy-border)] bg-[var(--cozy-bg)] px-4 py-3 text-center text-lg font-semibold tracking-[0.4em] text-[var(--cozy-text)] placeholder:text-[var(--cozy-text-muted)]/50 focus:border-[var(--cozy-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--cozy-accent)]/30"
                  />
                </div>

                {infoMessage && (
                  <p className="text-xs text-[var(--cozy-sage)]">
                    {infoMessage}
                  </p>
                )}
                {error && (
                  <p className="text-xs text-[var(--cozy-coral)]">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="cozy-shadow mt-2 w-full cursor-pointer rounded-full bg-[var(--cozy-accent)] px-6 py-3 text-sm font-semibold text-[#FFFDF9] transition-colors hover:bg-[var(--cozy-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Verifying..." : "Verify & Continue"}
                </button>
              </form>

              <div className="mt-6 flex items-center justify-between border-t border-[var(--cozy-border)]/70 pt-5 text-xs text-[var(--cozy-text-muted)]">
                <button
                  type="button"
                  onClick={() => {
                    setStep("auth");
                    setOtp("");
                    clearMessages();
                  }}
                  className="cursor-pointer transition-colors hover:text-[var(--cozy-text)]"
                >
                  ← Back
                </button>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={isResending}
                  className="cursor-pointer font-semibold text-[var(--cozy-accent-text)] transition-colors hover:underline disabled:opacity-50"
                >
                  {isResending ? "Sending..." : "Resend OTP"}
                </button>
              </div>
            </>
          )}

          {step === "forgot-email" && (
            <>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--cozy-accent)]/25 bg-[var(--cozy-accent)]/10 text-[var(--cozy-accent-text)]">
                <KeyRound className="h-6 w-6" />
              </div>

              <h1 className="font-display text-3xl font-semibold text-[var(--cozy-text)]">
                Forgot password?
              </h1>
              <p className="mt-2 text-sm text-[var(--cozy-text-muted)]">
                Enter your email and we&apos;ll send a 6-digit code to reset your
                password.
              </p>

              <form onSubmit={handleForgotEmail} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="resetEmail"
                    className="mb-1.5 block text-xs font-medium text-[var(--cozy-text-muted)]"
                  >
                    Email address
                  </label>
                  <input
                    id="resetEmail"
                    type="email"
                    placeholder="you@example.com"
                    value={otpEmail}
                    onChange={(e) => setOtpEmail(e.target.value)}
                    className="w-full rounded-xl border border-[var(--cozy-border)] bg-[var(--cozy-bg)] px-4 py-3 text-sm text-[var(--cozy-text)] placeholder:text-[var(--cozy-text-muted)]/70 focus:border-[var(--cozy-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--cozy-accent)]/30"
                  />
                </div>

                {error && (
                  <p className="text-xs text-[var(--cozy-coral)]">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="cozy-shadow mt-2 w-full cursor-pointer rounded-full bg-[var(--cozy-accent)] px-6 py-3 text-sm font-semibold text-[#FFFDF9] transition-colors hover:bg-[var(--cozy-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Sending code..." : "Send reset code"}
                </button>
              </form>

              <button
                type="button"
                onClick={() => {
                  setStep("auth");
                  clearMessages();
                }}
                className="mt-6 cursor-pointer border-t border-[var(--cozy-border)]/70 pt-5 text-center text-xs text-[var(--cozy-text-muted)] transition-colors hover:text-[var(--cozy-text)]"
              >
                ← Back to sign in
              </button>
            </>
          )}

          {step === "forgot-reset" && (
            <>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl border border-[var(--cozy-accent)]/25 bg-[var(--cozy-accent)]/10 text-[var(--cozy-accent-text)]">
                <KeyRound className="h-6 w-6" />
              </div>

              <h1 className="font-display text-3xl font-semibold text-[var(--cozy-text)]">
                Set a new password
              </h1>
              <p className="mt-2 text-sm text-[var(--cozy-text-muted)]">
                Enter the 6-digit code sent to{" "}
                <span className="font-medium text-[var(--cozy-text)]">
                  {otpEmail}
                </span>
                .
              </p>

              <form onSubmit={handleResetPassword} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="resetOtp"
                    className="mb-1.5 block text-xs font-medium text-[var(--cozy-text-muted)]"
                  >
                    6-digit code
                  </label>
                  <input
                    id="resetOtp"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="123456"
                    value={otp}
                    onChange={(e) =>
                      setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                    }
                    className="tabular-nums w-full rounded-xl border border-[var(--cozy-border)] bg-[var(--cozy-bg)] px-4 py-3 text-center text-lg font-semibold tracking-[0.4em] text-[var(--cozy-text)] placeholder:text-[var(--cozy-text-muted)]/50 focus:border-[var(--cozy-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--cozy-accent)]/30"
                  />
                </div>

                <div>
                  <label
                    htmlFor="newPassword"
                    className="mb-1.5 block text-xs font-medium text-[var(--cozy-text-muted)]"
                  >
                    New password
                  </label>
                  <div className="relative">
                    <input
                      id="newPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="At least 8 characters"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full rounded-xl border border-[var(--cozy-border)] bg-[var(--cozy-bg)] px-4 py-3 pr-11 text-sm text-[var(--cozy-text)] placeholder:text-[var(--cozy-text-muted)]/70 focus:border-[var(--cozy-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--cozy-accent)]/30"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--cozy-text-muted)] transition-colors hover:text-[var(--cozy-text)]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {infoMessage && (
                  <p className="text-xs text-[var(--cozy-sage)]">
                    {infoMessage}
                  </p>
                )}
                {error && (
                  <p className="text-xs text-[var(--cozy-coral)]">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="cozy-shadow mt-2 w-full cursor-pointer rounded-full bg-[var(--cozy-accent)] px-6 py-3 text-sm font-semibold text-[#FFFDF9] transition-colors hover:bg-[var(--cozy-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting ? "Resetting..." : "Reset password"}
                </button>
              </form>

              <button
                type="button"
                onClick={() => {
                  setStep("forgot-email");
                  clearMessages();
                }}
                className="mt-6 cursor-pointer border-t border-[var(--cozy-border)]/70 pt-5 text-center text-xs text-[var(--cozy-text-muted)] transition-colors hover:text-[var(--cozy-text)]"
              >
                ← Back
              </button>
            </>
          )}

          {step === "auth" && (
            <>
              <h1 className="font-display text-3xl font-semibold text-[var(--cozy-text)]">
                {isSignup ? "Create your space" : "Welcome back"}
              </h1>
              <p className="mt-2 text-sm text-[var(--cozy-text-muted)]">
                {isSignup
                  ? "Start hosting private watch parties and hanging out with friends."
                  : "Enter your details below to open your cozy rooms."}
              </p>

              <form onSubmit={handleSubmit} className="mt-7 space-y-4">
                {isSignup && (
                  <div>
                    <label
                      htmlFor="name"
                      className="mb-1.5 block text-xs font-medium text-[var(--cozy-text-muted)]"
                    >
                      Full name
                    </label>
                    <input
                      id="name"
                      type="text"
                      placeholder="Maya Lin"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full rounded-xl border border-[var(--cozy-border)] bg-[var(--cozy-bg)] px-4 py-3 text-sm text-[var(--cozy-text)] placeholder:text-[var(--cozy-text-muted)]/70 focus:border-[var(--cozy-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--cozy-accent)]/30"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-xs font-medium text-[var(--cozy-text-muted)]"
                  >
                    Email address
                  </label>
                  <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-[var(--cozy-border)] bg-[var(--cozy-bg)] px-4 py-3 text-sm text-[var(--cozy-text)] placeholder:text-[var(--cozy-text-muted)]/70 focus:border-[var(--cozy-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--cozy-accent)]/30"
                  />
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="password"
                      className="text-xs font-medium text-[var(--cozy-text-muted)]"
                    >
                      Password
                    </label>
                    {!isSignup && (
                      <button
                        type="button"
                        onClick={() => {
                          setOtpEmail(email);
                          clearMessages();
                          setStep("forgot-email");
                        }}
                        className="cursor-pointer text-xs font-medium text-[var(--cozy-accent-text)] hover:underline"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder={
                        isSignup
                          ? "At least 8 characters"
                          : "Enter your password"
                      }
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-[var(--cozy-border)] bg-[var(--cozy-bg)] px-4 py-3 pr-11 text-sm text-[var(--cozy-text)] placeholder:text-[var(--cozy-text-muted)]/70 focus:border-[var(--cozy-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--cozy-accent)]/30"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-[var(--cozy-text-muted)] transition-colors hover:text-[var(--cozy-text)]"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                {isSignup && (
                  <div>
                    <label
                      htmlFor="confirmPassword"
                      className="mb-1.5 block text-xs font-medium text-[var(--cozy-text-muted)]"
                    >
                      Confirm password
                    </label>
                    <input
                      id="confirmPassword"
                      type={showPassword ? "text" : "password"}
                      placeholder="Re-enter your password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full rounded-xl border border-[var(--cozy-border)] bg-[var(--cozy-bg)] px-4 py-3 text-sm text-[var(--cozy-text)] placeholder:text-[var(--cozy-text-muted)]/70 focus:border-[var(--cozy-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--cozy-accent)]/30"
                    />
                  </div>
                )}

                {infoMessage && (
                  <p className="text-xs text-[var(--cozy-sage)]">
                    {infoMessage}
                  </p>
                )}
                {error && (
                  <p className="text-xs text-[var(--cozy-coral)]">{error}</p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="cozy-shadow mt-2 w-full cursor-pointer rounded-full bg-[var(--cozy-accent)] px-6 py-3 text-sm font-semibold text-[#FFFDF9] transition-colors hover:bg-[var(--cozy-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSubmitting
                    ? "Please wait..."
                    : isSignup
                      ? "Create account"
                      : "Sign in"}
                </button>
              </form>

              <p className="mt-7 border-t border-[var(--cozy-border)]/70 pt-5 text-center text-xs text-[var(--cozy-text-muted)]">
                {isSignup ? "Already have an account? " : "New to CozyHang? "}
                <Link
                  to={isSignup ? "/login" : "/signup"}
                  onClick={clearMessages}
                  className="font-semibold text-[var(--cozy-accent-text)] transition-colors hover:underline"
                >
                  {isSignup ? "Sign in" : "Create an account"}
                </Link>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
