import React from "react";

const MAP = {
  active: "badge badge-success",
  completed: "badge badge-success",
  approved: "badge badge-success",
  returned: "badge",
  pending: "badge badge-warning",
  overdue: "badge badge-danger",
  low_stock: "badge badge-warning",
  void: "badge badge-danger",
  ok: "badge badge-success",
  expiring: "badge badge-warning",
};

export default function StatusBadge({ status, label }) {
  const cls = MAP[status] || "badge";
  return (
    <span className={`${cls} capitalize`}>
      {label || String(status).replace("_", " ")}
    </span>
  );
}