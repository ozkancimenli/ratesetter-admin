"use client"

import { Input } from "@/components/ui/input"
import { Search } from "lucide-react"
import { useCallback, useEffect, useState } from "react"

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Search by project or role",
}: SearchInputProps) {
  const [query, setQuery] = useState(value)

  // Update local state when prop changes
  useEffect(() => {
    setQuery(value)
  }, [value])

  // Debounce the onChange callback
  useEffect(() => {
    const timer = setTimeout(() => {
      onChange(query)
    }, 300)

    return () => clearTimeout(timer)
  }, [query, onChange])

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      setQuery(e.target.value)
    },
    []
  )

  return (
    <div className="relative">
      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        type="search"
        value={query}
        onChange={handleChange}
        placeholder={placeholder}
        className="pl-9"
        aria-label="Search rates by project or role"
      />
    </div>
  )
}

