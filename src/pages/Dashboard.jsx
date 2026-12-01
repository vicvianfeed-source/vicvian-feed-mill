import React, { useEffect, useState } from "react";
import { useOutletContext, Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { fmtMoney, isToday, addDays, todayStr } from "@/lib/format";
import StatCard from "@/components/common/StatCard";
import RevenueChart from "@/components/dashboard/RevenueChart";
import ProductPerformanceChart from "@/components/dashboard/ProductPerformanceChart";
import AlertsPanel from "@/components/dashboard/AlertsPanel";
import DomainBadge from "@/components/common/DomainBadge";
import { ShoppingCart, Wheat, Factory, Tractor, Receipt, PackagePlus } from "lucide-react";

const QUICK_ACTIONS = [
  { label: "Record a sale", path: "/sales", icon: ShoppingCart },
  { label: "Log a milling job", path: "/services", icon: Wheat },
  { label: "Rent out a tool", path: "/rentals", icon: Tractor },
  { label: "Record a purchase", path: "/purchases", icon: PackagePlus },
  { label: "Add an expense", path: "/expenses", icon: Receipt },
  { label: "Record production", path: "/production", icon: Factory },
];

export default function Dashboard() {
  const { user, role } = useOutletContext();
  const [data, setData] = useState(null);
  const [period, setPeriod] = useState("today");

  useEffect(() => {
    (async () => {
      const [sales, jobs, rentals, expenses, products] = await Promise.all([
        base44.entities.Sale.list("-created_date", 300),
        base44.entities.ServiceJob.list("-created_date", 300),
        base44.entities.Rental.list("-created_date", 300),
        base44.entities.Expense.list("-created_date", 300),
        base44.entities.Product.list("-created_date", 500),
      ]);
      setData({ sales, jobs, rentals, expenses, products });
    })();
  }, []);

  if (!data) {
    return <div className="flex justify-center py-24"><div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" /></div>;
  }

  const firstName = (user.full_name || "").split(" ")[0];
  const isOperator = role === "operator";

  const isWeek = period === "week";
  const weekStart = addDays(todayStr(), -6);
  const inPeriod = (iso) => {
    const d = (iso || "").slice(0, 10);
    return isWeek ? d >= weekStart && d <= todayStr() : isToday(iso);
  };

  const periodSales = data.sales.filter((s) => inPeriod(s.sale_date || s.created_date) && s.status !== "void");
  const periodJobs = data.jobs.filter((j) => inPeriod(j.created_date) && j.status !== "void");
  const periodRentals = data.rentals.filter((r) => inPeriod(r.created_date));
  const periodExpenses = data.expenses.filter((e) => inPeriod(e.date));

  const feedMillRev = periodSales.filter((s) => s.domain === "feed_mill").reduce((s, x) => s + x.total, 0)
    + periodJobs.reduce((s, x) => s + x.total, 0);
  const fishFarmRev = periodSales.filter((s) => s.domain === "fish_farm").reduce((s, x) => s + x.total, 0);
  const rentalRev = periodRentals.reduce((s, x) => s + (x.total_charge || 0), 0);
  const totalRev = feedMillRev + fishFarmRev + rentalRev;
  const totalExp = periodExpenses.reduce((s, x) => s + x.amount, 0);

  const lowStock = data.products.filter((p) => p.active !== false && p.product_type !== "service"
    && p.low_stock_threshold > 0 && p.stock_quantity <= p.low_stock_threshold);
  const overdueRentals = data.rentals
    .filter((r) => r.status === "active" && addDays(r.start_date, r.rental_days) < todayStr())
    .map((r) => ({ ...r, due_date: addDays(r.start_date, r.rental_days) }));
  const soon = addDays(todayStr(), 30);
  const expiring = data.products.filter((p) => p.active !== false && p.expiry_date
    && p.expiry_date <= soon && p.stock_quantity > 0);

  const recent = [
    ...periodSales.map((s) => ({ id: `s-${s.id}`, type: "Sale", desc: `${s.quantity} × ${s.product_name}`, domain: s.domain, total: s.total, date: (s.sale_date || s.created_date || "").slice(0, 10) })),
    ...periodJobs.map((j) => ({ id: `j-${j.id}`, type: "Service", desc: `${j.service_name} — ${j.customer_name}`, domain: "service", total: j.total, date: (j.created_date || "").slice(0, 10) })),
    ...periodRentals.map((r) => ({ id: `r-${r.id}`, type: "Rental", desc: `${r.tool_name} — ${r.customer_name}`, domain: "rental_tool", total: r.total_charge, date: (r.created_date || "").slice(0, 10) })),
  ].sort((a, b) => (a.date < b.date ? 1 : -1));

  const productPerf = periodSales.reduce((acc, s) => {
    const key = s.product_name;
    if (!acc[key]) acc[key] = { product_name: key, revenue: 0, qty: 0 };
    acc[key].revenue += s.total || 0;
    acc[key].qty += s.quantity || 0;
    return acc;
  }, {});
  const productPerfArr = Object.values(productPerf);

  const periodLabel = isWeek ? "This week's" : "Today's";
  const netLabel = isWeek ? "Net this week" : "Net today";

  return (
    <div>
      <div className="page-header">
        <div>
          <h1>Hello{firstName ? `, ${firstName}` : ""}</h1>
          <p>What would you like to record today?</p>
        </div>
        {!isOperator && (
          <div className="page-actions">
            <div className="segmented">
              <button type="button" className={period === "today" ? "active" : ""} onClick={() => setPeriod("today")}>Today</button>
              <button type="button" className={period === "week" ? "active" : ""} onClick={() => setPeriod("week")}>This week</button>
            </div>
          </div>
        )}
      </div>

      <div className="quick-grid">
        {QUICK_ACTIONS.map((a) => (
          <Link key={a.path} to={a.path} className="quick">
            <span className="quick-icon"><a.icon className="w-5 h-5" aria-hidden="true" /></span>
            {a.label}
          </Link>
        ))}
      </div>

      {!isOperator && (
        <>
          <div className="stats stats-4">
            <StatCard label={`${periodLabel} revenue`} value={fmtMoney(totalRev)} />
            <StatCard label={`${periodLabel} expenses`} value={fmtMoney(totalExp)} accentClass="text-destructive" />
            <StatCard
              label={netLabel}
              value={fmtMoney(totalRev - totalExp)}
              accentClass={totalRev - totalExp >= 0 ? "text-success" : "text-destructive"}
            />
            <StatCard
              label="Active rentals"
              value={data.rentals.filter((r) => r.status === "active").length}
              sub={`${overdueRentals.length} overdue`}
              accentClass="text-info"
            />
          </div>

          <div className="grid-2">
            <RevenueChart feedMill={feedMillRev} fishFarm={fishFarmRev} rentals={rentalRev} />
            <ProductPerformanceChart products={productPerfArr} />
          </div>

          <AlertsPanel lowStock={lowStock} overdueRentals={overdueRentals} expiring={expiring} />

          <section className="card">
            <div className="card-head">
              <h2>{periodLabel} transactions</h2>
            </div>
            <div className="card-body">
              {recent.length === 0 ? (
                <p className="text-sm text-slate-400 py-4">No transactions recorded {isWeek ? "this week" : "today"} yet.</p>
              ) : (
                <div className="divide-y divide-slate-100">
                  {recent.map((t) => (
                    <div key={t.id} className="flex items-center gap-3 py-2.5">
                      <span className="text-xs font-medium text-slate-500 w-14">{t.type}</span>
                      {isWeek && <span className="text-xs text-slate-400 tabular-nums w-20">{t.date}</span>}
                      <span className="flex-1 text-sm text-slate-800 truncate">{t.desc}</span>
                      <DomainBadge domain={t.domain} />
                      <span className="text-sm font-semibold tabular-nums w-24 text-right">{fmtMoney(t.total)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
}