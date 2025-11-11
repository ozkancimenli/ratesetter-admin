import { Rate } from "@/lib/types"

interface KpiHeaderProps {
  items: Rate[]
}

export function KpiHeader({ items }: KpiHeaderProps) {
  if (items.length === 0) {
    return null
  }

  const hourly = items.map((i) => i.hourly)
  const avg = Math.round(
    hourly.reduce((a, b) => a + b, 0) / Math.max(hourly.length, 1)
  )
  const min = Math.min(...hourly)
  const max = Math.max(...hourly)
  const projects = new Set(items.map((i) => i.project)).size

  return (
    <div className="grid md:grid-cols-4 gap-4 my-4">
      {[
        ["Avg Rate", `$${avg}/h`],
        ["Min", `$${min}/h`],
        ["Max", `$${max}/h`],
        ["Projects", String(projects)],
      ].map(([k, v]) => (
        <div key={k} className="rounded-2xl border p-4">
          <div className="text-sm opacity-70">{k}</div>
          <div className="text-2xl font-semibold">{v}</div>
        </div>
      ))}
    </div>
  )
}

