import React from "react";
import { useLocation } from "react-router-dom";
import { Menu } from "lucide-react";

const TITLES = {
  "/": "Dashboard",
  "/sales": "Sales",
  "/services": "Milling services",
  "/production": "Production",
  "/rentals": "Rentals",
  "/purchases": "Purchases",
  "/expenses": "Expenses",
  "/inventory": "Inventory",
  "/products": "Products & pricing",
  "/pricing": "Pricing",
  "/reports": "Reports",
  "/orders": "Orders",
  "/crm": "CRM",
  "/business-plan": "Business plan",
  "/audit": "Audit log",
  "/team": "Team",
  "/assistant": "Assistant",
};

export default function MobileTopbar({ onMenu }) {
  const location = useLocation();
  const title = TITLES[location.pathname.replace(/\/new$/, "")] || "Vicvian IMS";

  return (
    <header
      className="md:hidden sticky top-0 z-20 flex items-center justify-between gap-3 px-3 py-2.5 bg-card border-b border-border"
      style={{ paddingTop: "calc(env(safe-area-inset-top) + 0.6rem)" }}
    >
      <button onClick={onMenu} aria-label="Open menu" className="icon-btn">
        <Menu className="w-5 h-5" />
      </button>
      <strong className="text-sm font-semibold text-foreground truncate">{title}</strong>
      <span className="w-8" aria-hidden="true" />
    </header>
  );
}