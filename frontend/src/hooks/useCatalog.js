// TanStack Query hooks for services, inventory and IMEI requests.
// Queries read data; mutations change it and then invalidate (refresh) the related query.
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '../lib/api.js';

export const keys = {
  services: ['services'],
  inventory: ['inventory'],
  imei: ['imei-requests'],
};

export function useServices() {
  return useQuery({ queryKey: keys.services, queryFn: () => api('/services') });
}

export function useInventory() {
  return useQuery({ queryKey: keys.inventory, queryFn: () => api('/inventory') });
}

export function useImeiRequests(enabled = true) {
  return useQuery({ queryKey: keys.imei, queryFn: () => api('/imei-requests'), enabled });
}

export function useCreateImeiRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values) => api('/imei-requests', { method: 'POST', body: values }),
    // After creating a request, the list of requests is out of date, so refetch it.
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.imei }),
  });
}

export function useUpdateImeiRequest() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...patch }) => api(`/imei-requests/${id}`, { method: 'PATCH', body: patch }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.imei }),
  });
}

export function useCreateInventoryItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values) => api('/inventory', { method: 'POST', body: values }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: keys.inventory }),
  });
}
