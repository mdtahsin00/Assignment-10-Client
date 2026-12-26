"use client";

import { useEffect, useState } from "react";

interface Props {
  name?: string | null;
  photoUrl?: string | null;
  /** Size classes, e.g. "h-9 w-9" (default) or "h-20 w-20". */
  className?: string;
  textClassName?: string;
}

/**
 * Profile picture: the user's photo when one is set (and loads), otherwise a
 * circle with their initials. A broken/removed image URL falls back to initials.
 */
export function ProfileAvatar({ name, photoUrl, className = "h-9 w-9", textClassName = "text-sm" }: Props) {
  const [failed, setFailed] = useState(false);

  // Reset the fallback whenever a new URL is supplied (e.g. editing the form).
  useEffect(() => setFailed(false), [photoUrl]);

  const initials =
    name
      ?.trim()
      .split(/\s+/)
      .map((word) => word[0])
      .slice(0, 2)
      .join("")
      .toUpperCase() || "G";

  if (photoUrl && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photoUrl}
        alt={name ? `${name}'s profile picture` : "Profile picture"}
        onError={() => setFailed(true)}
        className={`${className} shrink-0 rounded-full object-cover`}
      />
    );
  }

  return (
    <span
      aria-label={name ? `${name}'s profile picture` : "Profile picture"}
      className={`flex ${className} shrink-0 items-center justify-center rounded-full bg-emerald-800 font-semibold text-white ${textClassName}`}
    >
      {initials}
    </span>
  );
}
