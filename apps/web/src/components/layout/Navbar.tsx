import Link from "next/link";
import { History, LogOut, User } from "lucide-react";
import { headers } from "next/headers";
import { getServerSession } from "@/src/lib/auth-server";

export async function Navbar() {
  const session = await getServerSession(await headers());
  const isAuth = !!session?.user;

  return (
    <header
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        height: "56px",
        backgroundColor: "var(--color-bg)",
        borderBottom: "1px solid var(--color-border-subtle)",
      }}
    >
      <div
        style={{
          maxWidth: "720px",
          margin: "0 auto",
          padding: "0 24px",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        {/* Wordmark */}
        <Link
          href="/"
          style={{
            color: "var(--color-orange)",
            textDecoration: "none",
            fontFamily: "var(--font-display)",
            fontStyle: "italic",
            fontSize: "16px",
            fontWeight: 500,
          }}
        >
          Itadakimasu
        </Link>

        {/* Nav actions */}
        <nav
          style={{ display: "flex", alignItems: "center", gap: "4px" }}
          aria-label="Main navigation"
        >
          {isAuth ? (
            <>
              <Link
                href="/history"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  padding: "6px 10px",
                  borderRadius: "8px",
                  color: "var(--color-text-surface)",
                  textDecoration: "none",
                  fontSize: "13px",
                  fontWeight: 400,
                  transition: "color var(--duration-micro)",
                }}
              >
                <History size={18} aria-hidden="true" />
                History
              </Link>
              <NavLogout />
            </>
          ) : (
            <>
              <Link
                href="/auth/login"
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  color: "var(--color-text-surface)",
                  textDecoration: "none",
                  fontSize: "13px",
                }}
              >
                Login
              </Link>
              <Link
                href="/auth/register"
                style={{
                  padding: "6px 12px",
                  borderRadius: "8px",
                  backgroundColor: "var(--color-orange)",
                  color: "var(--color-orange-text)",
                  textDecoration: "none",
                  fontSize: "13px",
                  fontWeight: 500,
                }}
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

// Client island just for the logout action
import { NavLogout as NavLogoutClient } from "./NavLogout";
const NavLogout = NavLogoutClient;
