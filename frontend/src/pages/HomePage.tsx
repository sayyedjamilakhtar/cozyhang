import { useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  Camera,
  Lock,
  MessageSquare,
  MonitorPlay,
  Sparkles,
  Video,
} from "lucide-react";
import NavBar from "../components/NavBar";
import Footer from "../components/Footer";
import JoinRoomModal from "../components/JoinRoomModal";
import { assets } from "../lib/assets";

// Data for the 3-step "How it works" section
const steps = [
  {
    number: "01",
    title: "Create your cozy room",
    description:
      "Name your hangout, pick whether guests need a quick knock-to-enter approval, and step into your lobby.",
  },
  {
    number: "02",
    title: "Invite your friends",
    description:
      "Copy your private link and drop it in the group chat. Friends can join right from their browser—even as guests.",
  },
  {
    number: "03",
    title: "Hang out and make memories",
    description:
      "Dim the lights into our cozy watch-room, share your screen, chat freely, and snap a Memory to revisit anytime.",
  },
];

const HomePage = () => {
  const [showJoinModal, setShowJoinModal] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--cozy-bg)] text-[var(--cozy-text)]">
      <NavBar onJoinClick={() => setShowJoinModal(true)} />

      <main>
        {/* 1. Hero Section */}
        <section className="mx-auto max-w-6xl px-6 pb-20 pt-14 md:pb-28 md:pt-20">
          <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Left column: Headline & buttons */}
            <div>
              <p className="mb-5 inline-flex items-center gap-2 text-xs font-medium text-[var(--cozy-amber-deep)]">
                <Sparkles className="h-3.5 w-3.5" />
                Your cozy digital living room
              </p>

              <h1 className="font-display text-balance text-5xl font-semibold leading-[1.06] tracking-tight text-[var(--cozy-text)] sm:text-6xl">
                Good moments feel better together.
              </h1>

              <p className="mt-6 max-w-lg text-base leading-relaxed text-[var(--cozy-text-muted)]">
                Your cozy little corner of the internet. Watch together, catch
                up, share moments, and make memories — wherever life takes you.
              </p>

              {/* CTA buttons */}
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  to="/dashboard"
                  className="cozy-shadow inline-flex items-center gap-2 rounded-full bg-[var(--cozy-accent)] px-6 py-3 text-sm font-semibold text-[#FFFDF9] transition-colors hover:bg-[var(--cozy-accent-hover)]"
                >
                  Start hanging out
                  <ArrowRight className="h-4 w-4" />
                </Link>

                <button
                  type="button"
                  onClick={() => setShowJoinModal(true)}
                  className="cursor-pointer rounded-full border border-[var(--cozy-border)] bg-transparent px-6 py-3 text-sm font-semibold text-[var(--cozy-text)] transition-colors hover:bg-[var(--cozy-surface-hover)]"
                >
                  Join a room
                </button>
              </div>

              <p className="mt-6 text-xs text-[var(--cozy-text-muted)]">
                Private by default · No downloads required · Guest-friendly
                invites
              </p>
            </div>

            {/* Right column: Hero illustration */}
            <div className="flex justify-center lg:justify-end">
              <div className="cozy-shadow-lg w-full max-w-md overflow-hidden rounded-[2rem] border border-[var(--cozy-border)] bg-[var(--cozy-surface)] lg:max-w-[460px]">
                <img
                  src={assets.heroImage}
                  alt="Two friends hanging out together over a video call in cozy living rooms"
                  className="aspect-square w-full object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Features Section */}
        <section
          id="features"
          className="border-t border-[var(--cozy-border)]/70 py-20 md:py-28"
        >
          <div className="mx-auto max-w-6xl px-6">
            {/* Section heading */}
            <div className="max-w-xl">
              <p className="text-xs font-semibold text-[var(--cozy-accent-text)]">
                Built for closeness
              </p>
              <h2 className="font-display mt-3 text-balance text-3xl font-semibold leading-tight tracking-tight text-[var(--cozy-text)] sm:text-4xl">
                Everything you need for an unhurried night in.
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-[var(--cozy-text-muted)]">
                Designed to feel like a living room, never a conference room.
                Watch, talk, and save your favorite frames without distractions.
              </p>
            </div>

            {/* Top row: 2 wider feature cards */}
            <div className="mt-12 grid gap-5 lg:grid-cols-12">
              {/* Feature 01 */}
              <div className="flex flex-col justify-between rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] p-7 sm:p-8 lg:col-span-7">
                <div>
                  <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--cozy-accent)]/25 bg-[var(--cozy-accent)]/10 text-[var(--cozy-accent-text)]">
                    <MonitorPlay className="h-5 w-5" />
                  </div>
                  <p className="text-xs font-medium text-[var(--cozy-text-muted)]">
                    01. Watch Together
                  </p>
                  <h3 className="font-display mt-2 text-2xl font-semibold text-[var(--cozy-text)]">
                    Share your screen or sync a movie night.
                  </h3>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-[var(--cozy-text-muted)]">
                    Share any browser tab, app window, or full screen with
                    smooth WebRTC delivery, or switch to our synced Watch
                    Together player so everyone laughs at the exact same second.
                  </p>
                </div>

                <p className="mt-8 text-xs text-[var(--cozy-text-muted)]">
                  Browser tab audio support · Cinema dark stage · Fullscreen
                  focus
                </p>
              </div>

              {/* Feature 02 */}
              <div className="flex flex-col justify-between rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] p-7 sm:p-8 lg:col-span-5">
                <div>
                  <div className="mb-6 flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--cozy-coral)]/25 bg-[var(--cozy-coral)]/10 text-[var(--cozy-coral)]">
                    <Video className="h-5 w-5" />
                  </div>
                  <p className="text-xs font-medium text-[var(--cozy-text-muted)]">
                    02. See Each Other
                  </p>
                  <h3 className="font-display mt-2 text-2xl font-semibold text-[var(--cozy-text)]">
                    Face-to-face right beside the screen.
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--cozy-text-muted)]">
                    Peer-to-peer video and crystal-clear audio keep your friends
                    in view with gentle speaking highlights and instant mute
                    toggles.
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom row: 3 smaller feature cards */}
            <div className="mt-5 grid gap-5 md:grid-cols-3">
              {/* Feature 03 */}
              <div className="rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] p-7">
                <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--cozy-border)] bg-[var(--cozy-surface-2)] text-[var(--cozy-text)]">
                  <MessageSquare className="h-4 w-4" />
                </div>
                <p className="text-xs font-medium text-[var(--cozy-text-muted)]">
                  03. Stay Connected
                </p>
                <h3 className="font-display mt-2 text-xl font-semibold text-[var(--cozy-text)]">
                  Real-time side chat
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--cozy-text-muted)]">
                  Drop commentary, links, and late-night reactions without
                  talking over the best dialogue.
                </p>
              </div>

              {/* Feature 04 */}
              <div className="rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] p-7">
                <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--cozy-amber)]/25 bg-[var(--cozy-amber)]/10 text-[var(--cozy-amber-deep)]">
                  <Camera className="h-4 w-4" />
                </div>
                <p className="text-xs font-medium text-[var(--cozy-text-muted)]">
                  04. Keep Memories
                </p>
                <h3 className="font-display mt-2 text-xl font-semibold text-[var(--cozy-text)]">
                  Capture moments together
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--cozy-text-muted)]">
                  Snap a frame of what you are watching alongside friends, add a
                  caption, and build your personal hangout scrapbook.
                </p>
              </div>

              {/* Feature 05 */}
              <div className="rounded-3xl border border-[var(--cozy-border)] bg-[var(--cozy-surface)] p-7">
                <div className="mb-6 flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--cozy-sage)]/25 bg-[var(--cozy-sage)]/10 text-[var(--cozy-sage)]">
                  <Lock className="h-4 w-4" />
                </div>
                <p className="text-xs font-medium text-[var(--cozy-text-muted)]">
                  05. Private Spaces
                </p>
                <h3 className="font-display mt-2 text-xl font-semibold text-[var(--cozy-text)]">
                  Knock before entering
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--cozy-text-muted)]">
                  Rooms stay private by default with unique invite links and
                  real-time host approval for guests.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 3. How It Works Section */}
        <section
          id="how-it-works"
          className="border-t border-[var(--cozy-border)]/70 py-20 md:py-28"
        >
          <div className="mx-auto max-w-6xl px-6">
            {/* Section heading */}
            <div className="max-w-lg">
              <p className="text-xs font-semibold text-[var(--cozy-accent-text)]">
                Three simple steps
              </p>
              <h2 className="font-display mt-3 text-balance text-3xl font-semibold leading-tight tracking-tight text-[var(--cozy-text)] sm:text-4xl">
                From idea to movie night in under a minute.
              </h2>
            </div>

            {/* 3 steps grid */}
            <div className="mt-14 grid gap-10 md:grid-cols-3">
              {steps.map((step) => (
                <div
                  key={step.number}
                  className="border-t border-[var(--cozy-border)] pt-6"
                >
                  <p className="font-display tabular-nums text-2xl font-semibold text-[var(--cozy-accent-text)]">
                    {step.number}
                  </p>
                  <h3 className="font-display mt-4 text-xl font-semibold text-[var(--cozy-text)]">
                    {step.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[var(--cozy-text-muted)]">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>

            {/* 4. Final CTA Banner */}
            <div className="cozy-shadow mt-20 flex flex-col items-start justify-between gap-8 rounded-[2rem] border border-[var(--cozy-border)] bg-[var(--cozy-surface)] p-8 sm:p-12 md:flex-row md:items-center">
              <div className="max-w-md">
                <h2 className="font-display text-balance text-3xl font-semibold leading-tight text-[var(--cozy-text)]">
                  Ready to open the door to your living room?
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--cozy-text-muted)]">
                  Create your free CozyHang account or explore instantly with
                  our demo space.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to="/dashboard"
                  className="cozy-shadow shrink-0 whitespace-nowrap rounded-full bg-[var(--cozy-accent)] px-6 py-3 text-sm font-semibold text-[#FFFDF9] transition-colors hover:bg-[var(--cozy-accent-hover)]"
                >
                  Create free account
                </Link>
                <Link
                  to="/login"
                  className="shrink-0 whitespace-nowrap rounded-full border border-[var(--cozy-border)] bg-[var(--cozy-surface-2)] px-6 py-3 text-sm font-semibold text-[var(--cozy-text)] transition-colors hover:bg-[var(--cozy-surface-hover)]"
                >
                  Sign in
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {/* Join a room modal (shared by NavBar and Hero button) */}
      {showJoinModal && (
        <JoinRoomModal onClose={() => setShowJoinModal(false)} />
      )}
    </div>
  );
};

export default HomePage;
