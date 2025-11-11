import { RateTable } from "@/components/rate-table"

export default function Home() {
  return (
    <main className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">RateSetter Admin</h1>
        <p className="text-muted-foreground mt-2">
          Manage hourly rates by project and role
        </p>
      </div>
      <RateTable />
    </main>
  )
}

