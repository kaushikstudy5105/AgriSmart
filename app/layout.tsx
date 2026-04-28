import type { Metadata } from "next";
import { ClerkProvider, Show, SignInButton, SignUpButton, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import { LayoutDashboard, Leaf } from "lucide-react";
import { NavMenus } from "@/components/nav-menus";
import "./globals.css";

export const metadata: Metadata = {
  title: "AgriSmart",
  description: "Data-driven crop, fertilizer, weather, and market guidance for farmers."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>
        <ClerkProvider>
          <header className="topbar" aria-label="Primary navigation">
            <Link className="brand" href="/" aria-label="AgriSmart home">
              <span className="brand-mark">
                <Leaf size={22} aria-hidden="true" />
              </span>
              <span>AgriSmart</span>
            </Link>
            <NavMenus />
            <div className="auth-actions" aria-label="Account controls">
              <Show when="signed-out">
                <SignInButton mode="modal">Sign in</SignInButton>
                <SignUpButton mode="modal">Sign up</SignUpButton>
              </Show>
              <Show when="signed-in">
                <Link className="icon-button" href="/dashboard" aria-label="Open user dashboard" title="Dashboard">
                  <LayoutDashboard size={21} aria-hidden="true" />
                </Link>
                <UserButton />
              </Show>
            </div>
          </header>
          {children}
        </ClerkProvider>
      </body>
    </html>
  );
}
