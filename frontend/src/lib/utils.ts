import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

// cn() is the standard shadcn class merging helper.
// Usage: cn('base-class', conditionalClass && 'added-class')
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
