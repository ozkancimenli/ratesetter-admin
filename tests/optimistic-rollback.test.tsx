import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RateTable } from '@/components/rate-table'
import { ratesApi } from '@/lib/api'
import { Rate } from '@/lib/types'

// Mock only ratesApi, keep useUpdateRate real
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
    // Keep useUpdateRate from actual implementation
    useUpdateRate: actual.useUpdateRate,
  }
})

// Mock useToast
const mockToast = vi.fn()
vi.mock('@/components/ui/use-toast', () => ({
  useToast: () => ({
    toast: mockToast,
  }),
}))

describe('Optimistic Update Rollback', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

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

  it('should rollback optimistic update on API error', async () => {
    const mockRates: Rate[] = [
      {
        id: '1',
        project: 'Test Project',
        role: 'Developer',
        hourly: 100,
        updatedAt: new Date().toISOString(),
      },
    ]

    vi.mocked(ratesApi.getRates).mockResolvedValue({
      items: mockRates,
      page: 1,
      limit: 10,
      total: 1,
    })

    // Mock updateRate to fail
    vi.mocked(ratesApi.updateRate).mockRejectedValue(new Error('Update failed'))

    render(<RateTable />, { wrapper: createWrapper() })

    await waitFor(() => {
      expect(screen.getByText('Test Project')).toBeInTheDocument()
    })

    // Find the editable cell and click it
    const projectCell = screen.getByText('Test Project')
    const user = userEvent.setup()

    await user.click(projectCell)

    // Type new value and press Enter
    const input = screen.getByDisplayValue('Test Project')
    await user.clear(input)
    await user.type(input, 'Updated Project')
    await user.keyboard('{Enter}')

    // Wait for error toast to be called
    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith(
        expect.objectContaining({
          variant: "destructive",
          title: "Error",
          description: "Failed to update rate. Please try again.",
        })
      )
    }, { timeout: 2000 })

    // Original value should be restored (rollback happened)
    await waitFor(() => {
      expect(screen.getByText('Test Project')).toBeInTheDocument()
    }, { timeout: 2000 })
  })
})

