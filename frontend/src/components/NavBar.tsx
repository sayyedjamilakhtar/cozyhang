import { assets } from "../lib/assets";
import { Link } from "react-router";
import JoinPopup from "./homepage/JoinPopup";
import { useState } from "react";

const NavBar = (): React.ReactNode => {
  const [showJoinPopup, setShowJoinPopup] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const handleJoinClick = () => {
    setShowJoinPopup(true);
    console.log("Join popup shown");
  };

  return (
    <>
      <div className="flex justify-between items-center p-4">
        {/* Logo */}
        <div className="flex items-center">
          <Link to="/">
            <img
              src={assets.logo}
              alt="CozyHang Logo"
              width={200}
              height={100}
            />
          </Link>
        </div>

        <nav>
          <ul className="flex items-center gap-10">
            <li className="mr-4">
              <Link to="/"> Features </Link>
            </li>

            <li className="mr-4">
              <Link to="/"> How it works </Link>
            </li>

            <li className="mr-4">
              <button onClick={handleJoinClick}> Join a room </button>
              {showJoinPopup && (
                <JoinPopup setShowJoinPopup={setShowJoinPopup} />
              )}
            </li>

            <li className="mr-4">
              <Link to="/"> Sign in </Link>
            </li>
          </ul>
        </nav>

        {/* Join Button */}
        <div className="flex items-center">
          <Link to="/dashboard">
            <button className="rounded-full bg-[var(--cozy-accent)] text-[#FFFDF9] px-5 py-2.5 text-sm font-semibold hover:bg-[var(--cozy-accent-hover)] transition-colors whitespace-nowrap shrink-0 cozy-shadow">
              Join
            </button>
          </Link>
        </div>
      </div>
    </>
  );
};

export default NavBar;
