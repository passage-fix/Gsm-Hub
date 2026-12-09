// Auth state lives in the TanStack Query cache under the key ['me'].
// null = logged out, otherwise the user object from the API.
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api, ApiError, refreshSession } from '../lib/api.js';

export const ME_KEY = ['me'];

async function fetchMe() {
  try {
    return await api('/auth/me');
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) {
      // The access token may just have expired. Try the refresh cookie once.
      try {
        await refreshSession();
        return await api('/auth/me');
      } catch {
        return null;
      }
    }
    throw err;
  }
}

export function useMe() {
  return useQuery({ queryKey: ME_KEY, queryFn: fetchMe, staleTime: 5 * 60 * 1000 });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values) => api('/auth/login', { method: 'POST', body: values }),
    onSuccess: (user) => queryClient.setQueryData(ME_KEY, user),
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (values) => api('/auth/register', { method: 'POST', body: values }),
    onSuccess: (user) => queryClient.setQueryData(ME_KEY, user),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => api('/auth/logout', { method: 'POST' }),
    onSettled: () => {
      // Clear everything so one user's data never shows to the next user on this browser.
      queryClient.setQueryData(ME_KEY, null);
      queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== 'me' });
    },
  });
}
