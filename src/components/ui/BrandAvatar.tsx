import { useState } from "react";

interface BrandAvatarProps {
  src: string | null | undefined;
  name: string;
  color: string;
}

/** Link foto Instagram bisa kedaluwarsa, jadi inisial dipakai sebagai cadangan. */
export function BrandAvatar({ src, name, color }: BrandAvatarProps) {
  // Simpan URL yang gagal (bukan true/false) supaya URL baru otomatis dicoba lagi.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!src || failedSrc === src) {
    return (
      <div
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white"
        style={{ backgroundColor: color }}
      >
        {name.substring(0, 2).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={name}
      onError={() => setFailedSrc(src)}
      className="h-10 w-10 shrink-0 rounded-full object-cover"
      style={{ border: `2px solid ${color}` }}
    />
  );
}
