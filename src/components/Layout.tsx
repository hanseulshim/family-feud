import { NavLink, useLocation } from "react-router-dom";
import { useGameStore } from "@/store/useGameStore";
import { useEffect, useRef, useState } from "react";

const Layout = ({ children }: { children: React.ReactNode }) => {
  const hasGame = useGameStore((state) =>
    Boolean(state.team1 && state.team2 && state.questions.length > 0)
  );
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const location = useLocation();

  // Close menu on route change
  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  // Close on outside click / Esc
  useEffect(() => {
    if (!open) return;
    const handle = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("mousedown", handle);
    window.addEventListener("keyup", handleKey);
    return () => {
      window.removeEventListener("mousedown", handle);
      window.removeEventListener("keyup", handleKey);
    };
  }, [open]);

  const linkBase =
    "block w-full text-left px-3 py-2 rounded-md text-sm font-medium transition-colors hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white/40";

  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen text-center bg-background"
      style={{
        backgroundImage: `repeating-radial-gradient(circle, rgba(255, 250, 200, 0.75) 0, rgba(255, 250, 200, 0.75) 4px, transparent 6px 32px, transparent 32px 32px)`,
        backgroundSize: "32px 32px",
        backgroundPosition: "16px 16px",
        color: "#fff",
        padding: "2rem",
      }}
    >
      <div
        ref={menuRef}
        className="fixed top-4 right-4 z-50 flex flex-col items-end"
      >
        <button
          onClick={() => setOpen((o) => !o)}
          aria-haspopup="menu"
          aria-expanded={open}
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-900/70 backdrop-blur-md border border-white/10 text-white text-sm font-semibold shadow-lg hover:bg-neutral-800/70 transition focus:outline-none focus:ring-2 focus:ring-white/40 cursor-pointer"
        >
          Menu
          <span
            className={`transition-transform duration-200 ${
              open ? "rotate-180" : ""
            }`}
            aria-hidden
          >
            ▾
          </span>
        </button>
        {open && (
          <div
            role="menu"
            className="mt-2 w-40 overflow-hidden rounded-xl border border-white/10 bg-neutral-900/80 backdrop-blur-xl shadow-xl p-2 animate-in fade-in slide-in-from-top-2"
          >
            <NavLink
              to="/"
              className={({ isActive }) =>
                `${linkBase} ${
                  isActive ? "bg-primary text-white" : "text-white/85"
                }`
              }
              role="menuitem"
            >
              Home
            </NavLink>
            <NavLink
              to="/setup"
              className={({ isActive }) =>
                `${linkBase} ${
                  isActive ? "bg-primary text-white" : "text-white/85"
                }`
              }
              role="menuitem"
            >
              Setup
            </NavLink>
            <NavLink
              to="/game"
              aria-disabled={!hasGame}
              className={({ isActive }) =>
                `${linkBase} ${
                  !hasGame ? "opacity-40 cursor-not-allowed" : ""
                } ${isActive ? "bg-primary text-white" : "text-white/85"}`
              }
              onClick={(e) => {
                if (!hasGame) e.preventDefault();
              }}
              role="menuitem"
            >
              Game
            </NavLink>
            <NavLink
              to="/admin"
              aria-disabled={!hasGame}
              className={({ isActive }) =>
                `${linkBase} ${
                  !hasGame ? "opacity-40 cursor-not-allowed" : ""
                } ${isActive ? "bg-primary text-white" : "text-white/85"}`
              }
              onClick={(e) => {
                if (!hasGame) e.preventDefault();
              }}
              role="menuitem"
            >
              Admin
            </NavLink>
          </div>
        )}
      </div>
      {children}
    </div>
  );
};

export default Layout;
