import { describe, it, expect, vi } from 'vitest'
import { render } from '@testing-library/react'
import { axe, toHaveNoViolations } from 'jest-axe'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RateTable } from '@/components/rate-table'
import { ratesApi } from '@/lib/api'

expect.extend(toHaveNoViolations)

// Mock the API
vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual('@/lib/api') as any
  return {
    ...actual,
    ratesApi: {
      getRates: vi.fn(),
      createRate: vi.fn(),
      updateRate: vi.fn(),
      deleteRate: vi.fn(),
    },
    useUpdateRate: () => ({
      mutate: vi.fn(),
      isPending: false,
      isError: false,
      isSuccess: false,
    }),
  }
})

// Mock useToast
vi.mock('@/components/ui/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}))

describe('A11y', () => {
  it('should have no accessibility violations on home page', async () => {
    vi.mocked(ratesApi.getRates).mockResolvedValue({
      items: [
        {
          id: '1',
          project: 'Test Project',
          role: 'Frontend',
          hourly: 100,
          updatedAt: new Date().toISOString(),
        },
      ],
      page: 1,
      limit: 10,
      total: 1,
    })

    const queryClient = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    })

    const { container } = render(
      <QueryClientProvider client={queryClient}>
        <RateTable />
      </QueryClientProvider>
    )

    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })
})

