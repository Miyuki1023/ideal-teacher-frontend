"use client";

import { useState } from "react";
import Image from "next/image";

interface TeacherAvatarProps {
  name: string;
  src?: string;
  size?: "sm" | "md" | "lg";
}

function getInitials(name: string): string {
  const parts = name
    .replace(/^(Dr\.|Dra\.|Mg\.|Ing\.|Lic\.|Prof\.)\s*/i, "")
    .trim()
    .split(/\s+/);
  if (parts.length === 0) return "IT";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function TeacherAvatar({
  name,
  src,
  size = "md",
}: TeacherAvatarProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const px = size === "sm" ? 40 : size === "lg" ? 80 : 48;
  const dims =
    size === "sm"
      ? "h-10 w-10 text-xs"
      : size === "lg"
        ? "h-20 w-20 text-xl"
        : "h-12 w-12 text-sm";

  if (src && !imgFailed) {
    return (
      <Image
        src={src}
        alt={`Fotografía de ${name}`}
        width={px}
        height={px}
        unoptimized
        onError={() => setImgFailed(true)}
        className={`${dims} rounded-2xl object-cover border border-border shrink-0 bg-surface-muted`}
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className={`${dims} rounded-2xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 border border-indigo-200/70 dark:border-indigo-800/60 font-bold flex items-center justify-center shrink-0 select-none`}
    >
      {getInitials(name)}
    </div>
  );
}
