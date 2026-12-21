import { Link } from "react-router";
import { assets } from "../lib/assets";

const footerLinks = [
  { label: "About", to: "/#features" },
  { label: "Privacy", to: "/#features" },
  { label: "Terms", to: "/#how-it-works" },
  { label: "Contact", to: "/login" },
];

const Footer = () => {
  return (
    <footer className="border-t border-[var(--cozy-border)] bg-[var(--cozy-bg)]">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-6 px-6 py-10 sm:flex-row">
        {/* Brand logo */}
        <Link to="/" className="shrink-0">
          <img
            src={assets.logo}
            alt="CozyHang"
            className="h-7 w-auto object-contain"
          />
        </Link>

        {/* Simple navigation links */}
        <nav className="flex flex-wrap items-center justify-center gap-6 text-sm text-[var(--cozy-text-muted)]">
          {footerLinks.map((item) => (
            <Link
              key={item.label}
              to={item.to}
              className="transition-colors hover:text-[var(--cozy-text)]"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Copyright text */}
        <p className="text-xs text-[var(--cozy-text-muted)]">
          © 2026 CozyHang. Made for friends.
        </p>
      </div>
    </footer>
  );
};

export default Footer;
