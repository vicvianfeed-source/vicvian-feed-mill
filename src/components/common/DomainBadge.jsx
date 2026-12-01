import React from "react";

const MAP = {
  feed_mill: { label: "Feed Mill", cls: "badge badge-grain" },
  fish_farm: { label: "Fish Farm", cls: "badge badge-success" },
  rental_tool: { label: "Rentals", cls: "badge badge-info" },
  service: { label: "Service", cls: "badge badge-warning" },
};

export default function DomainBadge({ domain }) {
  const d = MAP[domain] || { label: domain, cls: "badge" };
  return <span className={d.cls}>{d.label}</span>;
}