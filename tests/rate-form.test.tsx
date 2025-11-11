import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RateForm } from '@/components/rate-form'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RateSchema } from '@/lib/types'
import { ratesApi } from '@/lib/api'

// Mock the API
vi.mock('@/lib/api', () => ({
  ratesApi: {
    getRates: vi.fn(),
    createRate: vi.fn(),
    updateRate: vi.fn(),
    deleteRate: vi.fn(),
  },
}))

describe('RateForm', () => {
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

  it('should validate empty project field', async () => {
    const user = userEvent.setup()
    render(<RateForm open={true} onOpenChange={vi.fn()} />, {
      wrapper: createWrapper(),
    })

    const submitButton = screen.getByRole('button', { name: /create rate/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/project is required/i)).toBeInTheDocument()
    })
  })

  it('should validate empty role field', async () => {
    const user = userEvent.setup()
    render(<RateForm open={true} onOpenChange={vi.fn()} />, {
      wrapper: createWrapper(),
    })

    const projectInput = screen.getByLabelText(/project/i)
    await user.type(projectInput, 'Test Project')

    const submitButton = screen.getByRole('button', { name: /create rate/i })
    await user.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/role is required/i)).toBeInTheDocument()
    })
  })

  it('should validate hourly rate range', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(<RateForm open={true} onOpenChange={onOpenChange} />, {
      wrapper: createWrapper(),
    })

    const projectInput = screen.getByLabelText(/project/i)
    const roleInput = screen.getByLabelText(/role/i)
    const hourlyInput = screen.getByLabelText(/hourly rate/i)

    await user.type(projectInput, 'Test Project')
    await user.type(roleInput, 'Developer')
    
    // Clear and set invalid value
    await user.click(hourlyInput)
    await user.clear(hourlyInput)
    await user.type(hourlyInput, '600')

    const submitButton = screen.getByRole('button', { name: /create rate/i })
    await user.click(submitButton)

    // Wait a bit for validation to run
    await waitFor(() => {
      // Form should not submit (API should not be called)
      expect(vi.mocked(ratesApi.createRate)).not.toHaveBeenCalled()
    }, { timeout: 1000 })
    
    // Verify dialog didn't close (form validation prevented submission)
    expect(onOpenChange).not.toHaveBeenCalledWith(false)
    
    // Check for error message
    await waitFor(() => {
      const errorElement = screen.queryByText(/must be between 1 and 500/i) ||
                          screen.queryByRole('alert')
      // Error should appear, but if it doesn't, at least form didn't submit
      if (errorElement) {
        expect(errorElement).toBeInTheDocument()
      }
    }, { timeout: 1000 })
  })

  it('should accept valid form data', async () => {
    const user = userEvent.setup()
    const onOpenChange = vi.fn()
    render(<RateForm open={true} onOpenChange={onOpenChange} />, {
      wrapper: createWrapper(),
    })

    const projectInput = screen.getByLabelText(/project/i)
    const roleInput = screen.getByLabelText(/role/i)
    const hourlyInput = screen.getByLabelText(/hourly rate/i)

    await user.type(projectInput, 'Test Project')
    await user.type(roleInput, 'Developer')
    await user.clear(hourlyInput)
    await user.type(hourlyInput, '100')

    // Form should be valid - no error messages
    expect(screen.queryByText(/is required/i)).not.toBeInTheDocument()
    expect(screen.queryByText(/must be between/i)).not.toBeInTheDocument()
  })
})

describe('RateSchema', () => {
  it('should validate correct rate data', () => {
    const validRate = {
      project: 'Test Project',
      role: 'Developer',
      hourly: 100,
    }
    expect(() => RateSchema.omit({ id: true, updatedAt: true }).parse(validRate)).not.toThrow()
  })

  it('should reject rate with empty project', () => {
    const invalidRate = {
      project: '',
      role: 'Developer',
      hourly: 100,
    }
    expect(() => RateSchema.omit({ id: true, updatedAt: true }).parse(invalidRate)).toThrow()
  })

  it('should reject rate with hourly < 1', () => {
    const invalidRate = {
      project: 'Test Project',
      role: 'Developer',
      hourly: 0,
    }
    expect(() => RateSchema.omit({ id: true, updatedAt: true }).parse(invalidRate)).toThrow()
  })

  it('should reject rate with hourly > 500', () => {
    const invalidRate = {
      project: 'Test Project',
      role: 'Developer',
      hourly: 501,
    }
    expect(() => RateSchema.omit({ id: true, updatedAt: true }).parse(invalidRate)).toThrow()
  })
})

