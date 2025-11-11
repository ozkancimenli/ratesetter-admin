"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { RateSchema, type CreateRateInput } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { ratesApi } from "@/lib/api"
import { useToast } from "@/components/ui/use-toast"

interface RateFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function RateForm({ open, onOpenChange }: RateFormProps) {
  const { toast } = useToast()
  const queryClient = useQueryClient()

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<CreateRateInput>({
    resolver: zodResolver(RateSchema.omit({ id: true, updatedAt: true })),
    mode: "onSubmit",
    defaultValues: {
      project: "",
      role: "",
      hourly: 1,
    },
  })

  const createMutation = useMutation({
    mutationFn: ratesApi.createRate,
    onMutate: async (newRate) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["rates"] })

      // Get all matching queries and snapshot them
      const queryCache = queryClient.getQueryCache()
      const queries = queryCache.findAll({ queryKey: ["rates"] })
      const previousData = queries.map((query) => ({
        queryKey: query.queryKey,
        data: query.state.data,
      }))

      // Optimistically update all matching queries
      const optimisticRate = {
        id: `temp-${Date.now()}`,
        ...newRate,
        updatedAt: new Date().toISOString(),
      }

      queries.forEach((query) => {
        queryClient.setQueryData(query.queryKey, (old: any) => {
          if (!old) return old
          return {
            ...old,
            items: [optimisticRate, ...old.items],
            total: old.total + 1,
          }
        })
      })

      return { previousData }
    },
    onError: (err, newRate, context) => {
      // Rollback all queries
      if (context?.previousData) {
        context.previousData.forEach(({ queryKey, data }) => {
          queryClient.setQueryData(queryKey, data)
        })
      }
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to create rate. Please try again.",
      })
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Rate created successfully.",
      })
      reset()
      onOpenChange(false)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["rates"] })
    },
  })

  const onSubmit = async (data: CreateRateInput) => {
    await createMutation.mutateAsync(data)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Add New Rate</DialogTitle>
          <DialogDescription>
            Create a new hourly rate for a project and role combination.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="project">
                Project <span className="text-destructive">*</span>
              </Label>
              <Input
                id="project"
                {...register("project")}
                aria-invalid={errors.project ? "true" : "false"}
                aria-describedby={errors.project ? "project-error" : undefined}
                className={errors.project ? "border-destructive" : ""}
              />
              {errors.project && (
                <p
                  id="project-error"
                  className="text-sm text-destructive"
                  role="alert"
                >
                  {errors.project.message}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="role">
                Role <span className="text-destructive">*</span>
              </Label>
              <Input
                id="role"
                {...register("role")}
                aria-invalid={errors.role ? "true" : "false"}
                aria-describedby={errors.role ? "role-error" : undefined}
                className={errors.role ? "border-destructive" : ""}
              />
              {errors.role && (
                <p
                  id="role-error"
                  className="text-sm text-destructive"
                  role="alert"
                >
                  {errors.role.message}
                </p>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="hourly">
                Hourly Rate ($) <span className="text-destructive">*</span>
              </Label>
              <Input
                id="hourly"
                type="number"
                min="1"
                max="500"
                {...register("hourly", { valueAsNumber: true })}
                aria-invalid={errors.hourly ? "true" : "false"}
                aria-describedby={errors.hourly ? "hourly-error" : undefined}
                className={errors.hourly ? "border-destructive" : ""}
              />
              {errors.hourly && (
                <p
                  id="hourly-error"
                  className="text-sm text-destructive"
                  role="alert"
                >
                  {errors.hourly.message || "Must be between 1 and 500"}
                </p>
              )}
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset()
                onOpenChange(false)
              }}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Creating..." : "Create Rate"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

