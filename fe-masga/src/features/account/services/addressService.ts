import { request } from '@/services/apiClient';
import type { ApiResponse } from '@/services/apiClient';
import type { AddressInput, CustomerAddress } from '../types/account';

interface AddressEnvelope<T> {
  status: string;
  message: string;
  data: T;
}

function unwrap<T>(response: ApiResponse<AddressEnvelope<T>>): T {
  if (!response.success || !response.data) {
    const validationMessage = Object.values(response.errors ?? {}).flat()[0];
    throw new Error(validationMessage || response.error || 'Permintaan alamat gagal.');
  }

  return response.data.data;
}

function toPayload(input: AddressInput) {
  return {
    ...input,
    sub_district: input.sub_district.trim() || null,
    latitude: input.latitude.trim() ? Number(input.latitude) : null,
    longitude: input.longitude.trim() ? Number(input.longitude) : null,
  };
}

export const addressService = {
  async list(token: string): Promise<CustomerAddress[]> {
    const response = await request<AddressEnvelope<CustomerAddress[]>>(
      '/addresses',
      { method: 'GET' },
      token,
    );
    return unwrap(response);
  },

  async create(token: string, input: AddressInput): Promise<CustomerAddress> {
    const response = await request<AddressEnvelope<CustomerAddress>>(
      '/addresses',
      { method: 'POST', body: JSON.stringify(toPayload(input)) },
      token,
    );
    return unwrap(response);
  },

  async update(
    token: string,
    id: number,
    input: AddressInput,
  ): Promise<CustomerAddress> {
    const response = await request<AddressEnvelope<CustomerAddress>>(
      `/addresses/${id}`,
      { method: 'PUT', body: JSON.stringify(toPayload(input)) },
      token,
    );
    return unwrap(response);
  },

  async remove(token: string, id: number): Promise<void> {
    const response = await request<AddressEnvelope<unknown>>(
      `/addresses/${id}`,
      { method: 'DELETE' },
      token,
    );
    if (!response.success) {
      throw new Error(response.error || 'Alamat gagal dihapus.');
    }
  },

  async setDefault(token: string, id: number): Promise<CustomerAddress> {
    const response = await request<AddressEnvelope<CustomerAddress>>(
      `/addresses/${id}/set-default`,
      { method: 'PATCH' },
      token,
    );
    return unwrap(response);
  },
};
