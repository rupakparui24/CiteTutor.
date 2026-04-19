import * as React from "react";

import { cn } from "@/lib/utils";

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "min-h-[120px] w-full rounded-3xl border border-border bg-card px-4 py-3 text-sm text-foreground outline-none transition",
        "placeholder:text-slate-400 focus:border-primary focus:ring-2 focus:ring-teal-100",
        className
      )}
      {...props}
    />
  );
}
