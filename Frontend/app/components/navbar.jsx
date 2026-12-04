"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL;

const LINKS = [
  { label: "Why GetCapes", href: "#why" },
  { label: "Early access", href: "#join" },
];

function Logo({ accent }) {
  return (
    <span
      className="grid h-9 w-9 place-items-center rounded-xl"
      style={{ background: accent }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" className="h-6 w-6" fill="#1a1208">
        <path d="M6 20c0-6.2 4.4-11 10-11s10 4.8 10 11H6z" />
        <path d="M17 20h12c1.2 0 1.8 1.1 1.2 2.1-.6 1-1.8 1.9-3.4 1.9H17z" />
        <circle cx="16" cy="9" r="1.5" />
      </svg>
    </span>
  );
}

export default function GlassNavbar({
  accent = "#f2a93b",
  onLogin = () => {},
  onGetAccess = () => {},
}) {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const [cartCount, setCartCount] = useState(0);

  // GET CART COUNT
  const getCartCount = useCallback(async () => {
    try {
      const res = await fetch(`${API}/cart`, {
        method: "GET",
        credentials: "include",
      });

      if (!res.ok) {
        setCartCount(0);
        return;
      }

      const data = await res.json();

      if (data.success) {
        const totalItems = data.cart.reduce(
          (total, item) => total + item.quantity,
          0
        );

        setCartCount(totalItems);
      }
    } catch (error) {
      console.log("Cart count error:", error);
    }
  }, []);

  // CHECK AUTHENTICATION
  useEffect(() => {
    const checkUser = async () => {
      try {
        const res = await fetch(`${API}/shop`, {
          method: "GET",
          credentials: "include",
        });

        setIsLoggedIn(res.ok);

        if (res.ok) {
          await getCartCount();
        }
      } catch (error) {
        console.log("Authentication error:", error);
        setIsLoggedIn(false);
      } finally {
        setCheckingAuth(false);
      }
    };

    checkUser();
  }, [getCartCount]);

  // LISTEN FOR CART UPDATES
  useEffect(() => {
    const handleCartUpdate = () => {
      if (isLoggedIn) {
        getCartCount();
      }
    };

    window.addEventListener("cartUpdated", handleCartUpdate);

    return () => {
      window.removeEventListener("cartUpdated", handleCartUpdate);
    };
  }, [isLoggedIn, getCartCount]);

  // NAVBAR SCROLL EFFECT
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 12);
    };

    handleScroll();

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // LOGOUT
  const handleLogout = async () => {
    try {
      setLoggingOut(true);

      const res = await fetch(`${API}/auth/logout`, {
        method: "POST",
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Logout failed");
      }

      setIsLoggedIn(false);
      setCartCount(0);
      setOpen(false);

      router.push("/login");
      router.refresh();
    } catch (error) {
      console.log("Logout error:", error);
    } finally {
      setLoggingOut(false);
    }
  };

  const focus =
    "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--acc)]";

  // CART BUTTON
  const CartButton = ({ mobile = false }) => (
    <button
      onClick={() => {
        setOpen(false);
        router.push("/cart");
      }}
      className={`relative flex items-center justify-center gap-2 rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold transition hover:bg-white/10 ${focus} ${
        mobile ? "flex-1 py-2.5" : ""
      }`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M3 3h2l2.4 12.2a2 2 0 0 0 2 1.6h8.8a2 2 0 0 0 2-1.6L22 7H6" />
        <circle cx="10" cy="21" r="1" />
        <circle cx="18" cy="21" r="1" />
      </svg>

      Cart

      {cartCount > 0 && (
        <span
          className="absolute -right-2 -top-2 grid h-5 min-w-5 place-items-center rounded-full px-1 text-[10px] font-bold text-[#1a1208]"
          style={{ background: accent }}
        >
          {cartCount > 99 ? "99+" : cartCount}
        </span>
      )}
    </button>
  );

  return (
    <header
      className="fixed inset-x-0 top-4 z-50 px-4"
      style={{ "--acc": accent }}
    >
      <div
        className={`mx-auto max-w-6xl rounded-2xl border border-white/15 backdrop-blur-xl backdrop-saturate-150 transition-all duration-300 ${
          scrolled ? "bg-white/[0.12]" : "bg-white/[0.07]"
        } shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_8px_32px_rgba(0,0,0,0.35)]`}
      >
        <nav
          className="flex items-center justify-between px-4 py-3 text-[#f6efe6]"
          aria-label="Main"
        >
          {/* LOGO */}
          <a href="/" className={`flex items-center gap-3 rounded-lg ${focus}`}>
            <Logo accent={accent} />

            <span className="font-serif text-xl font-semibold tracking-tight">
              GetCapes
            </span>
          </a>

          {/* DESKTOP LINKS */}
          <ul className="hidden items-center gap-8 md:flex">
            {LINKS.map((l) => (
              <li key={l.href}>
                <a
                  href={l.href}
                  className={`rounded text-sm font-medium text-[#f6efe6]/75 transition-colors hover:text-white ${focus}`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>

          {/* DESKTOP BUTTONS */}
          <div className="hidden items-center gap-3 md:flex">
            {!checkingAuth && (
              isLoggedIn ? (
                <>
                  <CartButton />

                  <button
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className={`rounded-lg border border-red-400/30 px-4 py-2 text-sm font-semibold text-red-400 transition hover:bg-red-500/10 disabled:opacity-50 ${focus}`}
                  >
                    {loggingOut ? "Logging out..." : "Logout"}
                  </button>
                </>
              ) : (
                <button
                  onClick={() => {
                    onLogin();
                    router.push("/login");
                  }}
                  className={`rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold transition hover:bg-white/10 ${focus}`}
                >
                  Log in
                </button>
              )
            )}

            <button
              onClick={() => {
                onGetAccess();
                router.push("/shop");
              }}
              className={`rounded-lg px-4 py-2 text-sm font-semibold text-[#1a1208] transition hover:-translate-y-0.5 hover:brightness-110 ${focus}`}
              style={{ background: accent }}
            >
              Shop Now
            </button>
          </div>

          {/* MOBILE TOGGLE */}
          <button
            className={`grid h-10 w-10 place-items-center rounded-lg border border-white/20 md:hidden ${focus}`}
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              {open ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </nav>

        {/* MOBILE MENU */}
        {open && (
          <div className="border-t border-white/15 px-4 pb-4 pt-3 text-[#f6efe6] md:hidden">
            <ul className="mb-4 space-y-1">
              {LINKS.map((l) => (
                <li key={l.href}>
                  <a
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className={`block rounded-lg px-3 py-2 text-[#f6efe6]/85 hover:bg-white/10 ${focus}`}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            </ul>

            <div className="flex gap-3">
              {!checkingAuth && (
                isLoggedIn ? (
                  <>
                    <CartButton mobile />

                    <button
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className={`flex-1 rounded-lg border border-red-400/30 px-4 py-2.5 text-sm font-semibold text-red-400 hover:bg-red-500/10 ${focus}`}
                    >
                      {loggingOut ? "Logging out..." : "Logout"}
                    </button>
                  </>
                ) : (
                  <button
                    onClick={() => {
                      setOpen(false);
                      onLogin();
                      router.push("/login");
                    }}
                    className={`flex-1 rounded-lg border border-white/20 px-4 py-2.5 text-sm font-semibold hover:bg-white/10 ${focus}`}
                  >
                    Log in
                  </button>
                )
              )}

              <button
                onClick={() => {
                  setOpen(false);
                  onGetAccess();
                  router.push("/shop");
                }}
                className={`flex-1 rounded-lg px-4 py-2.5 text-sm font-semibold text-[#1a1208] ${focus}`}
                style={{ background: accent }}
              >
                Shop Now
              </button>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}