import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SearchInput } from '@/components/search-input'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RateTable } from '@/components/rate-table'
import { ratesApi } from '@/lib/api'

// Mock the API
vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual('@/lib/api')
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

describe('Search Filter', () => {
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

  it('should debounce search input', async () => {
    const onChange = vi.fn()
    render(<SearchInput value="" onChange={onChange} />)

    const input = screen.getByLabelText(/search rates/i)
    const user = userEvent.setup()

    await user.type(input, 'test')
    
    // onChange should not be called immediately
    expect(onChange).not.toHaveBeenCalled()

    // Wait for debounce
    await waitFor(() => {
      expect(onChange).toHaveBeenCalledWith('test')
    }, { timeout: 500 })
  })

  it('should filter rates by search query', async () => {
    vi.mocked(ratesApi.getRates).mockResolvedValue({
      items: [
        { id: '1', project: 'Project A', role: 'Frontend', hourly: 100, updatedAt: new Date().toISOString() },
        { id: '2', project: 'Project B', role: 'Backend', hourly: 120, updatedAt: new Date().toISOString() },
      ],
      page: 1,
      limit: 10,
      total: 2,
    })

    render(<RateTable />, { wrapper: createWrapper() })

    const input = screen.getByLabelText(/search rates/i)
    const user = userEvent.setup()

    await user.type(input, 'Frontend')

    await waitFor(() => {
      expect(ratesApi.getRates).toHaveBeenCalledWith(
        expect.objectContaining({ q: 'Frontend' })
      )
    }, { timeout: 500 })
  })
})

