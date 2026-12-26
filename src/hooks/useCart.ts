"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { greenbasketApi } from "@/services/greenbasket.service";

export function useCart(enabled = true) {
  const qc = useQueryClient();

  const cartQuery = useQuery({
    queryKey: ["cart"],
    queryFn: async () => (await greenbasketApi.getCart()).data,
    enabled,
  });

  const addMutation = useMutation({
    mutationFn: ({ productId, quantity }: { productId: string; quantity?: number }) =>
      greenbasketApi.addToCart(productId, quantity ?? 1),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cart"] });
      toast.success("Added to your GreenBasket cart");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const removeMutation = useMutation({
    mutationFn: (productId: string) => greenbasketApi.removeFromCart(productId),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cart"] });
      toast.success("Removed item from cart");
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const totalItems =
    cartQuery.data?.items?.reduce((sum, item) => sum + item.quantity, 0) ?? 0;

  // The server's add-item endpoint increments (capped at stock); there is no
  // dedicated set-quantity endpoint, so "+" reuses it.
  const increaseQuantity = (productId: string) =>
    addMutation.mutate({ productId, quantity: 1 });

  return {
    cart: cartQuery.data,
    isLoading: cartQuery.isLoading,
    isError: cartQuery.isError,
    isAddingToCart: addMutation.isPending,
    // Product currently being added, so only its card shows the pending state.
    addingProductId: addMutation.isPending ? addMutation.variables?.productId : undefined,
    totalItems,
    addToCart: addMutation.mutate,
    removeFromCart: removeMutation.mutate,
    increaseQuantity,
  };
}