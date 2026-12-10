// Wallet, top-up, order and admin hooks. Each change refreshes the data it affects.
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api.js';

export const walletKeys = { wallet: ['wallet'], topups: ['topups'], orders: ['orders'], adminTopups: ['admin-topups'], adminOrders: ['admin-orders'] };

export function useWallet() {
  return useQuery({ queryKey: walletKeys.wallet, queryFn: () => api('/wallet') });
}

export function useMyTopups() {
  return useQuery({ queryKey: walletKeys.topups, queryFn: () => api('/wallet/topups') });
}

export function useCreateTopup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values) => api('/wallet/topups', { method: 'POST', body: values }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: walletKeys.topups }),
  });
}

export function useMyOrders() {
  return useQuery({ queryKey: walletKeys.orders, queryFn: () => api('/orders') });
}

export function usePlaceOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values) => api('/orders', { method: 'POST', body: values }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: walletKeys.orders });
      queryClient.invalidateQueries({ queryKey: walletKeys.wallet });
      queryClient.invalidateQueries({ queryKey: ['inventory'] });
    },
  });
}

export function useAdminTopups() {
  return useQuery({ queryKey: walletKeys.adminTopups, queryFn: () => api('/admin/topups') });
}

export function useDecideTopup() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }) => api(`/admin/topups/${id}`, { method: 'PATCH', body }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: walletKeys.adminTopups }),
  });
}

export function useAdminOrders() {
  return useQuery({ queryKey: walletKeys.adminOrders, queryFn: () => api('/admin/orders') });
}

export function useUpdateOrder() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...body }) => api(`/admin/orders/${id}`, { method: 'PATCH', body }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: walletKeys.adminOrders });
      queryClient.invalidateQueries({ queryKey: walletKeys.wallet });
    },
  });
}
