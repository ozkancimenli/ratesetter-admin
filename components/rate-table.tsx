"use client"

import React, { useState, useCallback, useMemo, useEffect, KeyboardEvent } from "react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import { ratesApi, useUpdateRate } from "@/lib/api"
import { Rate } from "@/lib/types"
import { useToast } from "@/components/ui/use-toast"
import { Plus, Loader2, Download } from "lucide-react"
import { SearchInput } from "./search-input"
import { RateForm } from "./rate-form"
import { KpiHeader } from "./kpi-header"
import { toCSV } from "@/lib/utils"

interface EditableCellProps {
  value: string | number
  onSave: (value: string | number) => void
  type?: "text" | "number"
  min?: number
  max?: number
}

function EditableCell({
  value,
  onSave,
  type = "text",
  min,
  max,
}: EditableCellProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [editValue, setEditValue] = useState(String(value))

  // Update editValue when value prop changes (e.g., after optimistic update)
  useEffect(() => {
    if (!isEditing) {
      setEditValue(String(value))
    }
  }, [value, isEditing])

  const handleSave = useCallback(() => {
    const finalValue = type === "number" ? Number(editValue) : editValue
    if (finalValue !== value) {
      onSave(finalValue)
    }
    setIsEditing(false)
  }, [editValue, value, type, onSave])

  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Enter") {
        handleSave()
      } else if (e.key === "Escape") {
        setEditValue(String(value))
        setIsEditing(false)
      }
    },
    [handleSave, value]
  )

  if (isEditing) {
    return (
      <Input
        type={type}
        value={editValue}
        onChange={(e) => setEditValue(e.target.value)}
        onBlur={handleSave}
        onKeyDown={handleKeyDown}
        min={min}
        max={max}
        className="h-8 w-full"
        autoFocus
        aria-label={`Edit ${type === "number" ? "hourly rate" : "value"}`}
      />
    )
  }

  return (
    <div
      onClick={() => setIsEditing(true)}
      className="cursor-pointer hover:bg-muted/50 px-2 py-1 rounded min-h-[2rem] flex items-center focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault()
          setIsEditing(true)
        }
      }}
      aria-label={`Edit ${type === "number" ? "hourly rate" : "value"}. Press Enter or Space to edit.`}
    >
      {value}
    </div>
  )
}

interface RateRowProps {
  rate: Rate
  onUpdate: (id: string, updates: Partial<Rate>) => void
  isUpdating: boolean
}

function RateRow({ rate, onUpdate, isUpdating }: RateRowProps) {
  const handleUpdate = useCallback(
    (field: keyof Rate, value: string | number) => {
      onUpdate(rate.id!, { [field]: value })
    },
    [rate.id, onUpdate]
  )

  return (
    <TableRow className="hover:bg-muted/50 focus-within:bg-muted/50">
      <TableCell>
        <EditableCell
          value={rate.project}
          onSave={(value) => handleUpdate("project", value as string)}
          type="text"
        />
      </TableCell>
      <TableCell>
        <EditableCell
          value={rate.role}
          onSave={(value) => handleUpdate("role", value as string)}
          type="text"
        />
      </TableCell>
      <TableCell>
        <EditableCell
          value={rate.hourly}
          onSave={(value) => handleUpdate("hourly", value as number)}
          type="number"
          min={1}
          max={500}
        />
      </TableCell>
      <TableCell className="text-muted-foreground text-sm">
        {rate.updatedAt
          ? new Date(rate.updatedAt).toLocaleDateString()
          : "—"}
      </TableCell>
    </TableRow>
  )
}

export function RateTable() {
  const [searchQuery, setSearchQuery] = useState("")
  const [page, setPage] = useState(1)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [sortField, setSortField] = useState<keyof Rate | null>(null)
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc")
  const [groupBy, setGroupBy] = useState<"project" | "role" | null>(null)
  const limit = 10
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const { data, isLoading, error } = useQuery({
    queryKey: ["rates", { q: searchQuery, page, limit }],
    queryFn: () => ratesApi.getRates({ q: searchQuery, page, limit }),
  })

  const updateMutation = useUpdateRate()

  const handleUpdate = useCallback(
    (id: string, updates: Partial<Rate>) => {
      updateMutation.mutate({ id, patch: updates })
    },
    [updateMutation]
  )

  const handleSort = useCallback((field: keyof Rate) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortDirection("asc")
    }
  }, [sortField, sortDirection])

  const sortedItems = useMemo(() => {
    if (!data?.items) return []
    if (!sortField) return data.items
    return [...data.items].sort((a, b) => {
      const aVal = a[sortField]
      const bVal = b[sortField]
      if (aVal === undefined || aVal === null) return 1
      if (bVal === undefined || bVal === null) return -1
      if (typeof aVal === "string" && typeof bVal === "string") {
        return sortDirection === "asc"
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal)
      }
      if (typeof aVal === "number" && typeof bVal === "number") {
        return sortDirection === "asc" ? aVal - bVal : bVal - aVal
      }
      return 0
    })
  }, [data?.items, sortField, sortDirection])

  const groupedItems = useMemo(() => {
    if (!groupBy || !sortedItems.length) return null
    const groups = new Map<string, Rate[]>()
    sortedItems.forEach((rate) => {
      const key = rate[groupBy] as string
      if (!groups.has(key)) {
        groups.set(key, [])
      }
      groups.get(key)!.push(rate)
    })
    return Array.from(groups.entries()).map(([key, items]) => ({
      key,
      items,
      avg: Math.round(items.reduce((sum, r) => sum + r.hourly, 0) / items.length),
    }))
  }, [sortedItems, groupBy])

  const totalPages = useMemo(
    () => (data ? Math.ceil(data.total / limit) : 0),
    [data, limit]
  )

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center py-12">
        <p className="text-destructive mb-4">Failed to load rates</p>
        <Button onClick={() => queryClient.invalidateQueries({ queryKey: ["rates"] })}>
          Retry
        </Button>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {data?.items && <KpiHeader items={data.items} />}
      
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 flex-1">
          <SearchInput value={searchQuery} onChange={setSearchQuery} />
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Group by:</span>
            <Button
              variant={groupBy === "project" ? "default" : "outline"}
              size="sm"
              onClick={() => setGroupBy(groupBy === "project" ? null : "project")}
            >
              Project
            </Button>
            <Button
              variant={groupBy === "role" ? "default" : "outline"}
              size="sm"
              onClick={() => setGroupBy(groupBy === "role" ? null : "role")}
            >
              Role
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {data?.items && data.items.length > 0 && (
            <Button
              variant="outline"
              onClick={() => {
                const csv = toCSV(data.items)
                const blob = new Blob([csv], { type: "text/csv" })
                const url = URL.createObjectURL(blob)
                const a = document.createElement("a")
                a.href = url
                a.download = `rates-${new Date().toISOString().split("T")[0]}.csv`
                a.click()
                URL.revokeObjectURL(url)
                toast({
                  title: "Success",
                  description: "CSV exported successfully.",
                })
              }}
            >
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          )}
          <Button onClick={() => setIsFormOpen(true)} aria-label="Add new rate">
            <Plus className="mr-2 h-4 w-4" />
            Add Rate
          </Button>
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>
                <button
                  onClick={() => handleSort("project")}
                  className="flex items-center gap-1 hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring rounded px-1"
                >
                  Project
                  {sortField === "project" && (
                    <span>{sortDirection === "asc" ? "↑" : "↓"}</span>
                  )}
                </button>
              </TableHead>
              <TableHead>
                <button
                  onClick={() => handleSort("role")}
                  className="flex items-center gap-1 hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring rounded px-1"
                >
                  Role
                  {sortField === "role" && (
                    <span>{sortDirection === "asc" ? "↑" : "↓"}</span>
                  )}
                </button>
              </TableHead>
              <TableHead>
                <button
                  onClick={() => handleSort("hourly")}
                  className="flex items-center gap-1 hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring rounded px-1"
                >
                  Hourly Rate ($)
                  {sortField === "hourly" && (
                    <span>{sortDirection === "asc" ? "↑" : "↓"}</span>
                  )}
                </button>
              </TableHead>
              <TableHead>
                <button
                  onClick={() => handleSort("updatedAt")}
                  className="flex items-center gap-1 hover:text-foreground focus:outline-none focus:ring-2 focus:ring-ring rounded px-1"
                >
                  Last Updated
                  {sortField === "updatedAt" && (
                    <span>{sortDirection === "asc" ? "↑" : "↓"}</span>
                  )}
                </button>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin mx-auto" />
                  <p className="mt-2 text-muted-foreground">Loading rates...</p>
                </TableCell>
              </TableRow>
            ) : sortedItems.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-12">
                  <p className="text-muted-foreground mb-4">
                    {searchQuery
                      ? "No rates found matching your search."
                      : "Add your first rate"}
                  </p>
                  {!searchQuery && (
                    <Button onClick={() => setIsFormOpen(true)}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add First Rate
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ) : groupedItems ? (
              <>
                {groupedItems.map((group) => (
                  <React.Fragment key={group.key}>
                    <TableRow className="bg-muted/50">
                      <TableCell colSpan={4} className="font-semibold">
                        {groupBy === "project" ? "Project" : "Role"}: {group.key} 
                        <span className="ml-4 text-muted-foreground font-normal">
                          (Avg: ${group.avg}/h, {group.items.length} {group.items.length === 1 ? "rate" : "rates"})
                        </span>
                      </TableCell>
                    </TableRow>
                    {group.items.map((rate) => (
                      <RateRow
                        key={rate.id}
                        rate={rate}
                        onUpdate={handleUpdate}
                        isUpdating={updateMutation.isPending}
                      />
                    ))}
                  </React.Fragment>
                ))}
              </>
            ) : (
              sortedItems.map((rate) => (
                <RateRow
                  key={rate.id}
                  rate={rate}
                  onUpdate={handleUpdate}
                  isUpdating={updateMutation.isPending}
                />
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {page} of {totalPages} ({data?.total} total)
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}

      <RateForm open={isFormOpen} onOpenChange={setIsFormOpen} />
    </div>
  )
}

