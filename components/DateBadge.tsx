"use client";

import { formatDistanceToNow, format } from "date-fns";
import { vi } from "date-fns/locale";
import { useEffect, useState } from "react";

type DateBadgeProps = {
  date: string;
  format?: "relative" | "full";
};

export default function DateBadge({ date, format: fmt = "full" }: DateBadgeProps) {
  const parsed = new Date(date);
  const [display, setDisplay] = useState(
    format(parsed, "d MMMM, yyyy", { locale: vi })
  );

  useEffect(() => {
    setDisplay(
      fmt === "relative"
        ? formatDistanceToNow(parsed, { addSuffix: true, locale: vi })
        : format(parsed, "d MMMM, yyyy", { locale: vi })
    );
  }, [date, fmt]);

  return (
    <time
      dateTime={date}
      className="text-xs text-muted-foreground"
      suppressHydrationWarning
    >
      {display}
    </time>
  );
}
