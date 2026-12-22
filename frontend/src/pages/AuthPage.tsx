import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import { assets } from "../lib/assets";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:4000";

const AuthPage = () => {
  const location = useLocation();
  const navigate = useNavigate();

  // Switch between Login and Signup based on the URL path
  const isSignup = location.pathname === "/signup";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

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

      if (!res.ok) {
        setError(data?.message || "Authentication failed. Please try again.");
        return;
      }

      navigate("/dashboard");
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

        {/* Right side: Login / Signup form */}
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

          {/* Heading */}
          <h1 className="font-display text-3xl font-semibold text-[var(--cozy-text)]">
            {isSignup ? "Create your space" : "Welcome back"}
          </h1>
          <p className="mt-2 text-sm text-[var(--cozy-text-muted)]">
            {isSignup
              ? "Start hosting private watch parties and hanging out with friends."
              : "Enter your details below to open your cozy rooms."}
          </p>

          {/* Form */}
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
              <label
                htmlFor="password"
                className="mb-1.5 block text-xs font-medium text-[var(--cozy-text-muted)]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder={
                    isSignup ? "At least 8 characters" : "Enter your password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[var(--cozy-border)] bg-[var(--cozy-bg)] px-4 py-3 pr-11 text-sm text-[var(--cozy-text)] placeholder:text-[var(--cozy-text-muted)]/70 focus:border-[var(--cozy-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--cozy-accent)]/30"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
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

          {/* Switch between Login and Signup */}
          <p className="mt-7 border-t border-[var(--cozy-border)]/70 pt-5 text-center text-xs text-[var(--cozy-text-muted)]">
            {isSignup ? "Already have an account? " : "New to CozyHang? "}
            <Link
              to={isSignup ? "/login" : "/signup"}
              onClick={() => setError("")}
              className="font-semibold text-[var(--cozy-accent-text)] transition-colors hover:underline"
            >
              {isSignup ? "Sign in" : "Create an account"}
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
