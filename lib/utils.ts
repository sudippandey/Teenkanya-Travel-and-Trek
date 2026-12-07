import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/** Shared class-name helper used by components generated through shadcn. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
