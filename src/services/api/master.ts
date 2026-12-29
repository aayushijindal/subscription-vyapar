import { apiClient } from "./axios";
import type { AxiosResponse } from 'axios';

type ItemPage = any[] | { results: any[]; next?: string | null };

// Helper for standard REST operations
const createCrudEndpoints = <T = any, CreateDTO = any, UpdateDTO = any>(resource: string) => ({
  list: async (params?: Record<string, any>) => {
    const response = await apiClient.get<T[] | { results: T[] }>(`/master/${resource}/`, { params });
    return response.data;
  },
  create: async (data: CreateDTO) => {
    const response = await apiClient.post<T>(`/master/${resource}/`, data);
    return response.data;
  },
  get: async (id: number | string) => {
    const response = await apiClient.get<T>(`/master/${resource}/${id}/`);
    return response.data;
  },
  update: async (id: number | string, data: UpdateDTO) => {
    const response = await apiClient.put<T>(`/master/${resource}/${id}/`, data);
    return response.data;
  },
  partialUpdate: async (id: number | string, data: Partial<UpdateDTO>) => {
    const response = await apiClient.patch<T>(`/master/${resource}/${id}/`, data);
    return response.data;
  },
  delete: async (id: number | string) => {
    const response = await apiClient.delete(`/master/${resource}/${id}/`);
    return response.data;
  },
});

export const masterApi = {
  accounts: createCrudEndpoints('accounts'),
  companies: createCrudEndpoints('companies'),
  financialYears: createCrudEndpoints('financial-years'),
  departments: createCrudEndpoints('departments'),
  subDepartments: createCrudEndpoints('sub-departments'),
  designations: createCrudEndpoints('designations'),
  employees: createCrudEndpoints('employees'),
  roles: createCrudEndpoints('roles'),
  employeeRoleRights: createCrudEndpoints('employee-role-rights'),
  accountGroups: createCrudEndpoints('account-groups'),
  itemGroups: createCrudEndpoints('item-groups'),
  items: {
    ...createCrudEndpoints('items'),
    // The item endpoint is paginated; invoice entry needs all available pages.
    listAll: async () => {
      const base = new URL(apiClient.defaults.baseURL || '/', window.location.origin);
      const expected = new URL('master/items/', base.href.endsWith('/') ? base : `${base.href}/`);
      const seen = new Set<string>();
      const items: any[] = [];
      let next: URL | null = expected;
      while (next) {
        if (next.origin !== expected.origin || next.pathname !== expected.pathname || seen.has(next.href) || seen.size >= 100) {
          throw new Error('Unable to load all item pages.');
        }
        seen.add(next.href);
        const response: AxiosResponse<ItemPage> = await apiClient.get('/master/items/', { params: Object.fromEntries(next.searchParams) });
        const page: ItemPage = response.data;
        if (Array.isArray(page)) { items.push(...page); break; }
        if (!Array.isArray(page.results)) throw new Error('Invalid item list response.');
        items.push(...page.results);
        next = page.next ? new URL(page.next, expected) : null;
      }
      return items;
    },
    // Special Filter
    getByCategory: async (category: 'RAW' | 'FINISH') => {
      const response = await apiClient.get(`/master/items/?category=${category}`);
      return response.data;
    }
  },
  taxDetails: createCrudEndpoints('tax-details'),
  transports: createCrudEndpoints('transports'),

  // Custom Endpoint
  getPincodeDistance: async (fromPincode: string, toPincode: string) => {
    const response = await apiClient.get<{ distance: number }>('/master/pincode-distance/', {
      params: { fromPincode, toPincode }
    });
    return response.data;
  }
};
