import { Link } from "react-router";
import { assets } from "../lib/assets";

type NavBarProps = {
  onJoinClick?: () => void;
};

const NavBar = ({ onJoinClick }: NavBarProps) => {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--cozy-border)]/70 bg-[var(--cozy-bg)]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-6 py-4">
        {/* Left: Logo */}
        <Link to="/" className="flex shrink-0 items-center">
          <img
            src={assets.logo}
            alt="CozyHang"
            className="h-8 w-auto object-contain"
          />
        </Link>

        {/* Center: Navigation links */}
        <nav className="hidden items-center gap-8 text-sm font-medium text-[var(--cozy-text-muted)] md:flex">
          <a
            href="#features"
            className="transition-colors hover:text-[var(--cozy-text)]"
          >
            Features
          </a>
          <a
            href="#how-it-works"
            className="transition-colors hover:text-[var(--cozy-text)]"
          >
            How it works
          </a>
          <button
            type="button"
            onClick={onJoinClick}
            className="cursor-pointer transition-colors hover:text-[var(--cozy-text)]"
          >
            Join a room
          </button>
          <Link
            to="/login"
            className="transition-colors hover:text-[var(--cozy-text)]"
          >
            Sign in
          </Link>
        </nav>

        {/* Right: CTA button */}
        <Link
          to="/dashboard"
          className="cozy-shadow shrink-0 whitespace-nowrap rounded-full bg-[var(--cozy-accent)] px-5 py-2.5 text-sm font-semibold text-[#FFFDF9] transition-colors hover:bg-[var(--cozy-accent-hover)]"
        >
          Get started
        </Link>
      </div>
    </header>
  );
};

export default NavBar;
