import React, { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { normalizeRole } from "@/lib/permissions";
import ThemeToggle from "@/components/ThemeToggle";
import MobileTopbar from "@/components/MobileTopbar";
import BottomTabBar from "@/components/BottomTabBar";
import AccountSettings from "@/components/AccountSettings";
import PageTransition from "@/components/PageTransition";
import PullToRefresh from "@/components/PullToRefresh";
import {
  LayoutDashboard, ShoppingCart, Wheat, Factory, Tractor, PackagePlus,
  Receipt, Boxes, Package, Tags, BarChart3, ScrollText, Users, Bot,
  ClipboardList, FileText, Contact, LogOut, Fish,
} from "lucide-react";

const ALL = ["admin", "manager", "operator"];
const MGMT = ["admin", "manager"];

const NAV = [
  {
    group: "Record",
    items: [
      { label: "Dashboard", path: "/", icon: LayoutDashboard, roles: ALL },
      { label: "Sales", path: "/sales", icon: ShoppingCart, roles: ALL },
      { label: "Milling services", path: "/services", icon: Wheat, roles: ALL },
      { label: "Production", path: "/production", icon: Factory, roles: ALL },
      { label: "Rentals", path: "/rentals", icon: Tractor, roles: ALL },
      { label: "Purchases", path: "/purchases", icon: PackagePlus, roles: ALL },
      { label: "Expenses", path: "/expenses", icon: Receipt, roles: ALL },
    ],
  },
  {
    group: "Manage",
    items: [
      { label: "Inventory", path: "/inventory", icon: Boxes, roles: ALL },
      { label: "Products & pricing", path: "/products", icon: Package, roles: MGMT },
      { label: "Pricing", path: "/pricing", icon: Tags, roles: MGMT },
      { label: "Reports", path: "/reports", icon: BarChart3, roles: MGMT },
      { label: "Orders", path: "/orders", icon: ClipboardList, roles: MGMT },
      { label: "CRM", path: "/crm", icon: Contact, roles: MGMT },
      {
        label: "Business plan",
        path: "/business-plan",
        icon: FileText,
        roles: MGMT,
        emails: ["vicvianfeed@gmail.com", "contactarkbridge@gmail.com"],
      },
      { label: "Assistant", path: "/assistant", icon: Bot, roles: ALL },
    ],
  },
  {
    group: "Admin",
    items: [
      { label: "Team", path: "/team", icon: Users, roles: ["admin"] },
      { label: "Audit log", path: "/audit", icon: ScrollText, roles: ["admin"] },
    ],
  },
];

export default function Layout() {
  const [user, setUser] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    base44.auth.me().then(setUser);
  }, []);

  if (!user) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
      </div>
    );
  }

  const role = normalizeRole(user.role);
  const groups = NAV.map((g) => ({
    ...g,
    items: g.items.filter(
      (n) => n.roles.includes(role) && (!n.emails || n.emails.includes(user.email))
    ),
  })).filter((g) => g.items.length > 0);
  const initial = (user.full_name || user.email || "?").charAt(0).toUpperCase();

  return (
    <div className="shell">
      <aside className={`sidebar ${open ? "open" : ""}`} aria-label="Main navigation">
        <div className="brand">
          <span className="brand-mark">
            <Fish className="w-5 h-5" aria-hidden="true" />
          </span>
          <div>
            <strong>Vicvian IMS</strong>
            <span>Feed mill · Fish farm · Rentals</span>
          </div>
        </div>

        <nav className="flex-1 px-2.5 py-1">
          {groups.map((g) => (
            <div key={g.group} className="nav-group">
              <div className="nav-group-label">{g.group}</div>
              {g.items.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === "/"}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) => `nav-item ${isActive ? "active" : ""}`}
                >
                  <item.icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                  {item.label}
                </NavLink>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-user">
          <div className="user-chip">
            <span className="avatar">{initial}</span>
            <span className="min-w-0">
              <strong>{user.full_name || user.email}</strong>
              <small className="capitalize">{role}</small>
            </span>
          </div>
          <button
            onClick={() => base44.auth.logout()}
            aria-label="Sign out"
            title="Sign out"
            className="icon-btn text-white/70 hover:text-white hover:bg-white/10"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
        <div className="px-3 pb-3 flex items-center justify-between gap-2 flex-wrap">
          <AccountSettings user={user} />
          <ThemeToggle />
        </div>
      </aside>

      {open && <div className="scrim md:hidden" onClick={() => setOpen(false)} />}

      <div className="main">
        <MobileTopbar onMenu={() => setOpen(true)} />
        <main className="content">
          <PullToRefresh>
            <PageTransition context={{ user, role }} />
          </PullToRefresh>
        </main>
      </div>

      <BottomTabBar onMore={() => setOpen(true)} />
    </div>
  );
}