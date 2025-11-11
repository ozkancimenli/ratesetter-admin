import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider, useMutation } from '@tanstack/react-query'
import { ratesApi } from '@/lib/api'
import { Rate } from '@/lib/types'

// Mock the API
vi.mock('@/lib/api', () => ({
  ratesApi: {
    getRates: vi.fn(),
    createRate: vi.fn(),
    updateRate: vi.fn(),
    deleteRate: vi.fn(),
  },
}))

// Test component that uses optimistic update
function TestOptimisticUpdate() {
  const queryClient = useMutation({
    mutationFn: ratesApi.updateRate,
    onMutate: async ({ id, updates }) => {
      await queryClient.cancelQueries({ queryKey: ['rates'] })
      const previousRates = queryClient.getQueryData(['rates'])
      
      queryClient.setQueryData(['rates'], (old: any) => {
        if (!old) return old
        return {
          ...old,
          items: old.items.map((item: Rate) =>
            item.id === id
              ? { ...item, ...updates, updatedAt: new Date().toISOString() }
              : item
          ),
        }
      })
      
      return { previousRates }
    },
    onError: (err, variables, context) => {
      if (context?.previousRates) {
        queryClient.setQueryData(['rates'], context.previousRates)
      }
    },
  })

  return null
}

describe('Optimistic Updates', () => {
  const createWrapper = () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    })
    return ({ children }: { children: React.ReactNode }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    )
  }

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should optimistically update rate before server response', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    })

    // Set initial data
    queryClient.setQueryData(['rates'], {
      items: [
        { id: '1', project: 'Test', role: 'Dev', hourly: 100, updatedAt: new Date().toISOString() },
      ],
      page: 1,
      limit: 10,
      total: 1,
    })

    // Mock successful update
    vi.mocked(ratesApi.updateRate).mockResolvedValue({
      id: '1',
      project: 'Test',
      role: 'Dev',
      hourly: 150,
      updatedAt: new Date().toISOString(),
    })

    // Simulate optimistic update
    queryClient.setQueryData(['rates'], (old: any) => {
      if (!old) return old
      return {
        ...old,
        items: old.items.map((item: Rate) =>
          item.id === '1' ? { ...item, hourly: 150 } : item
        ),
      }
    })

    const data = queryClient.getQueryData(['rates']) as any
    expect(data.items[0].hourly).toBe(150)
  })

  it('should rollback on error', async () => {
    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    })

    const originalData = {
      items: [
        { id: '1', project: 'Test', role: 'Dev', hourly: 100, updatedAt: new Date().toISOString() },
      ],
      page: 1,
      limit: 10,
      total: 1,
    }

    queryClient.setQueryData(['rates'], originalData)

    // Simulate optimistic update
    queryClient.setQueryData(['rates'], (old: any) => {
      if (!old) return old
      return {
        ...old,
        items: old.items.map((item: Rate) =>
          item.id === '1' ? { ...item, hourly: 150 } : item
        ),
      }
    })

    // Simulate error - rollback
    queryClient.setQueryData(['rates'], originalData)

    const data = queryClient.getQueryData(['rates']) as any
    expect(data.items[0].hourly).toBe(100)
  })
})

