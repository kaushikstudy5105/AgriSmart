"use client";

import Link from "next/link";
import { ChevronDown, FileText, Landmark, Menu, Sprout, X } from "lucide-react";
import { useState } from "react";
import { useAgriStore } from "@/lib/store";

const menuCopy = {
  en: { menu: "Menu", home: "Home", services: "Services", reports: "Reports", schemes: "Govt Schemes" },
  hi: { menu: "मेनू", home: "होम", services: "सेवाएं", reports: "रिपोर्ट", schemes: "सरकारी योजनाएं" },
  mr: { menu: "मेनू", home: "मुख्य", services: "सेवा", reports: "अहवाल", schemes: "सरकारी योजना" },
  ta: { menu: "Menu", home: "Mugappu", services: "Sevaigal", reports: "Arikkai", schemes: "Arasu thittam" },
  te: { menu: "Menu", home: "Home", services: "Sevalu", reports: "Reports", schemes: "Prabhutva pathakalu" },
  bn: { menu: "Menu", home: "Home", services: "Sheba", reports: "Report", schemes: "Sarkari scheme" },
  gu: { menu: "Menu", home: "Home", services: "Sevao", reports: "Report", schemes: "Sarkari yojanao" },
  kn: { menu: "Menu", home: "Home", services: "Sevegalu", reports: "Reports", schemes: "Sarkari yojanegalu" },
  ml: { menu: "Menu", home: "Home", services: "Sevanangal", reports: "Reports", schemes: "Sarkar scheme" },
  pa: { menu: "Menu", home: "Home", services: "Sevavan", reports: "Reports", schemes: "Sarkari schemes" },
  or: { menu: "Menu", home: "Home", services: "Seba", reports: "Reports", schemes: "Sarkari yojana" }
} as const;

export function NavMenus() {
  const [open, setOpen] = useState(false);
  const language = useAgriStore((state) => state.language);
  const copy = menuCopy[(language as keyof typeof menuCopy) in menuCopy ? (language as keyof typeof menuCopy) : "en"] ?? menuCopy.en;
  const menuItems = [
    { label: copy.home, href: "/#home", icon: Sprout },
    { label: copy.services, href: "/#services", icon: Sprout },
    { label: copy.reports, href: "/#reports", icon: FileText },
    { label: copy.schemes, href: "/#schemes", icon: Landmark }
  ];

  function closeMenu() {
    setOpen(false);
  }

  return (
    <div className="nav-menu-wrap">
      <button
        className="menu-trigger"
        type="button"
        aria-expanded={open}
        aria-controls="primary-menu"
        onClick={() => setOpen((current) => !current)}
      >
        <Menu size={20} aria-hidden="true" />
        {copy.menu}
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      {open ? (
        <div className="menu-scrim" aria-hidden="true" onClick={closeMenu} />
      ) : null}
      <div className={`dropdown-menu ${open ? "open" : ""}`} id="primary-menu">
        <div className="mobile-menu-head">
          <strong>AgriSmart</strong>
          <button className="icon-button" type="button" aria-label="Close menu" onClick={closeMenu}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        {menuItems.map(({ label, href, icon: Icon }) => (
          <Link key={label} href={href} className="dropdown-link" onClick={closeMenu}>
            <Icon size={18} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
