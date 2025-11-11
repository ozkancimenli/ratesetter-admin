import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { Rate } from "./types"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function toCSV(items: Rate[]): string {
  const headers = ["Project", "Role", "Hourly Rate ($)", "Last Updated"]
  const rows = items.map((item) => [
    item.project,
    item.role,
    String(item.hourly),
    item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : "",
  ])
  
  const csvContent = [
    headers.join(","),
    ...rows.map((row) => row.map((cell) => `"${cell}"`).join(",")),
  ].join("\n")
  
  return csvContent
}

