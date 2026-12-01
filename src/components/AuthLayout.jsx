import React from "react";
import { Fish } from "lucide-react";

export default function AuthLayout({ icon: Icon, title, subtitle, footer, children }) {
  return (
    <div className="auth-bg">
      <div className="w-full max-w-[420px]">
        <div className="auth-card">
          <div className="flex items-center gap-2.5 mb-5">
            <span className="w-10 h-10 rounded-[10px] bg-grain text-pond grid place-items-center shrink-0">
              <Fish className="w-6 h-6" aria-hidden="true" />
            </span>
            <div>
              <strong className="block text-base text-foreground">Vicvian IMS</strong>
              <span className="block text-xs text-muted-foreground">Feed mill · Fish farm · Rentals</span>
            </div>
          </div>

          <div className="w-11 h-11 rounded-xl bg-secondary grid place-items-center mb-4">
            <Icon className="w-5 h-5 text-primary" aria-hidden="true" />
          </div>
          <h1 className="text-[22px] font-bold tracking-tight text-foreground">{title}</h1>
          {subtitle && <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>}
          <div className="mt-5">{children}</div>
        </div>

        {footer && <p className="text-center text-sm text-muted-foreground mt-5">{footer}</p>}
      </div>
    </div>
  );
}