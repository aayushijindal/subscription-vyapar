import axios from 'axios';
import { apiClient } from './axios';

export interface WhatsAppAccount {
  status: string;
  is_enabled: boolean;
  business_name?: string;
  business_phone_number?: string;
  connected_at?: string | null;
  token_expires_at?: string | null;
}

export interface WhatsAppMessage {
  id: number;
  invoice: number;
  customer: number | null;
  mobile_number: string;
  status: string;
  whatsapp_message_id: string;
  error_code: string;
  error_message: string;
  retry_count: number;
  can_retry: boolean;
  created_at: string;
  sent_at: string | null;
  delivered_at: string | null;
  read_at: string | null;
  failed_at: string | null;
  company_id?: number;
  company_name?: string;
}

const companyParams = (companyId?: number) => companyId ? { params: { company_id: companyId } } : undefined;
export const whatsappApi = {
  platformAccess: async () => (await apiClient.get<{ is_superuser: boolean; is_staff: boolean }>('/whatsapp/platform/access/')).data,
  platformCompanies: async () => (await apiClient.get<{ id: number; name: string; status: string; is_enabled: boolean }[]>('/whatsapp/platform/companies/')).data,
  platformCustomers: async (id: number) => (await apiClient.get<{ id: number; name: string; mobile_no: string }[]>('/whatsapp/platform/customers/', companyParams(id))).data,
  platformMessages: async () => (await apiClient.get<WhatsAppMessage[]>('/whatsapp/platform/messages/')).data,
  account: async (companyId?: number) => (await apiClient.get<WhatsAppAccount>('/whatsapp/account/', companyParams(companyId))).data,
  setEnabled: async (is_enabled: boolean, companyId?: number) => (await apiClient.patch('/whatsapp/account/', { is_enabled }, companyParams(companyId))).data,
  disconnect: async (companyId?: number) => { await apiClient.delete('/whatsapp/account/', companyParams(companyId)); },
  test: async (companyId?: number) => (await apiClient.post<{ connected: boolean }>('/whatsapp/account/test/', undefined, companyParams(companyId))).data,
  template: async (name: string, language: string, companyId?: number) => (await apiClient.put('/whatsapp/template/', { name, language }, companyParams(companyId))).data,
  consent: async (id: number, opted_in: boolean, source: string, companyId?: number) => (await apiClient.put(`/whatsapp/consent/${id}/`, { opted_in, source }, companyParams(companyId))).data,
  messages: async () => (await apiClient.get<WhatsAppMessage[]>('/whatsapp/messages/')).data,
  message: async (id: number, companyId?: number) => (await apiClient.get<WhatsAppMessage>(`/whatsapp/messages/${id}/`, companyParams(companyId))).data,
  retry: async (id: number, companyId?: number) => (await apiClient.post(`/whatsapp/messages/${id}/retry/`, undefined, companyParams(companyId))).data,
  connect: async (id: number, data: { waba_id: string; phone_number_id: string; access_token: string }) => (await apiClient.post(`/whatsapp/platform/companies/${id}/connect/`, data)).data,
};

export function whatsappError(error: unknown): string {
  if (!axios.isAxiosError(error)) return 'Something went wrong. Please try again.';
  const status = error.response?.status;
  if (status === 429) {
    const retryAfter = error.response?.headers?.['retry-after'];
    return `Too many requests. Please try again later${retryAfter ? ` (retry after ${retryAfter} seconds)` : ''}.`;
  }
  if (status === 403) return 'You do not have permission for this action in the selected company.';
  if (status === 401) return 'Your session has expired. Sign in again before trying this action.';
  if (status === 404) return 'The requested record was not found or is not accessible.';
  if (!status) return 'Unable to reach the server. Check your connection and try again.';
  const data = error.response?.data;
  if (status >= 500) return 'The server could not complete this request. Please try again later.';
  const detail = data?.detail || data?.error || data?.message;
  if (typeof detail === 'string' && detail.length < 300) return detail;
  if (data?.connected === false) return 'The phone connection test failed.';
  if (data?.details && typeof data.details === 'object') {
    const messages = Object.entries(data.details as Record<string, unknown>).flatMap(([key, value]) =>
      (Array.isArray(value) ? value : [value]).filter((v): v is string => typeof v === 'string').map(v => `${key}: ${v}`));
    if (messages.length) return messages.join(' ').slice(0, 300);
  }
  return 'The request could not be completed. Check your input and try again.';
}
