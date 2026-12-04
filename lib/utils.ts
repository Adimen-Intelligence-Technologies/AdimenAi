import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// Project images normally live in Vercel Blob, which next.config.ts allows in
// images.remotePatterns (so they get resized/converted). Any other absolute URL
// can't go through the optimizer and is served as-is.
export function skipImageOptimization(src: string): boolean {
  if (!/^https?:\/\//.test(src)) return false
  try {
    return !new URL(src).hostname.endsWith(".public.blob.vercel-storage.com")
  } catch {
    return true
  }
}
