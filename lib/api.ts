import { CreateRateInput, Rate, RatesResponse, UpdateRateInput } from './types';
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/components/ui/use-toast";

const API_BASE = '/api/rates';

export const ratesApi = {
  async getRates(params: { q?: string; page?: number; limit?: number } = {}): Promise<RatesResponse> {
    const searchParams = new URLSearchParams();
    if (params.q) searchParams.set('q', params.q);
    if (params.page) searchParams.set('page', String(params.page));
    if (params.limit) searchParams.set('limit', String(params.limit));

    const url = `${API_BASE}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error('Failed to fetch rates');
    return res.json();
  },

  async createRate(data: CreateRateInput): Promise<Rate> {
    const res = await fetch(API_BASE, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to create rate');
    return res.json();
  },

  async updateRate(id: string, data: UpdateRateInput): Promise<Rate> {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error('Failed to update rate');
    return res.json();
  },

  async deleteRate(id: string): Promise<void> {
    const res = await fetch(`${API_BASE}/${id}`, {
      method: 'DELETE',
    });
    if (!res.ok) throw new Error('Failed to delete rate');
  },
};

export function useUpdateRate() {
  const qc = useQueryClient();
  const { toast } = useToast();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Partial<Rate> }) => {
      const res = await fetch(`/api/rates/${id}`, {
        method: "PATCH",
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (!res.ok) throw new Error("Update failed");
      return res.json();
    },
    onMutate: async (vars) => {
      await qc.cancelQueries({ queryKey: ["rates"] });
      const prev = qc.getQueryData<any>(["rates"]);
      qc.setQueryData<any>(["rates"], (data: any) => {
        if (!data) return data;
        return {
          ...data,
          items: data.items.map((r: Rate) => (r.id === vars.id ? { ...r, ...vars.patch } : r)),
        };
      });
      return { prev };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.prev) qc.setQueryData(["rates"], ctx.prev);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update rate. Please try again.",
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Rate updated successfully.",
      });
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["rates"] }),
  });
}

