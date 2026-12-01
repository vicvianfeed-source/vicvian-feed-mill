import React from "react";
import { NavLink } from "react-router-dom";
import { LayoutDashboard, ShoppingCart, Wheat, Tractor, Menu } from "lucide-react";

const TABS = [
  { label: "Home", path: "/", icon: LayoutDashboard },
  { label: "Sales", path: "/sales", icon: ShoppingCart },
  { label: "Services", path: "/services", icon: Wheat },
  { label: "Rentals", path: "/rentals", icon: Tractor },
];

export default function BottomTabBar({ onMore }) {
  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 z-20 bg-card border-t border-border flex"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-label="Quick navigation"
    >
      {TABS.map((tab) => (
        <NavLink
          key={tab.path}
          to={tab.path}
          end={tab.path === "/"}
          className={({ isActive }) =>
            `flex-1 flex flex-col items-center gap-0.5 py-2 text-[11px] transition-colors ${
              isActive ? "text-primary font-semibold" : "text-muted-foreground"
            }`
          }
        >
          <tab.icon className="w-5 h-5" aria-hidden="true" />
          {tab.label}
        </NavLink>
      ))}
      <button
        type="button"
        onClick={onMore}
        className="flex-1 flex flex-col items-center gap-0.5 py-2 text-[11px] text-muted-foreground"
      >
        <Menu className="w-5 h-5" aria-hidden="true" />
        More
      </button>
    </nav>
  );
}