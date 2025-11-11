import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RateTable } from '@/components/rate-table'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ratesApi } from '@/lib/api'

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

describe('RateTable', () => {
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
    vi.mocked(ratesApi.getRates).mockResolvedValue({
      items: [
        {
          id: '1',
          project: 'Site Redesign',
          role: 'Frontend',
          hourly: 85,
          updatedAt: new Date().toISOString(),
        },
        {
          id: '2',
          project: 'Mobile App',
          role: 'Backend',
          hourly: 95,
          updatedAt: new Date().toISOString(),
        },
      ],
      page: 1,
      limit: 10,
      total: 2,
    })
  })

  it('should display rates in table', async () => {
    render(<RateTable />, { wrapper: createWrapper() })

    await waitFor(() => {
      expect(screen.getByText('Site Redesign')).toBeInTheDocument()
      expect(screen.getByText('Frontend')).toBeInTheDocument()
      expect(screen.getByText('85')).toBeInTheDocument()
    })
  })

  it('should filter rates by search query', async () => {
    const user = userEvent.setup()
    render(<RateTable />, { wrapper: createWrapper() })

    await waitFor(() => {
      expect(screen.getByText('Site Redesign')).toBeInTheDocument()
    })

    const searchInput = screen.getByLabelText(/search rates/i)
    await user.type(searchInput, 'Frontend')

    await waitFor(() => {
      expect(ratesApi.getRates).toHaveBeenCalledWith(
        expect.objectContaining({ q: 'Frontend' })
      )
    })
  })

  it('should show empty state when no rates', async () => {
    vi.mocked(ratesApi.getRates).mockResolvedValue({
      items: [],
      page: 1,
      limit: 10,
      total: 0,
    })

    render(<RateTable />, { wrapper: createWrapper() })

    await waitFor(() => {
      expect(screen.getByText(/add your first rate/i)).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /add first rate/i })).toBeInTheDocument()
    })
  })
})

