import type { BookingListItemResponse, BookingResponse, CreateBookingRequest, DashboardResponse, ResourceResponse } from './types/dashboard'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? 'https://localhost:7298/api/v1'

export async function apiRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  })

  if (!response.ok) {
    throw new Error(`API request failed (${response.status})`)
  }

  return response.json() as Promise<T>
}

export function listDemoResources(businessId: string): Promise<ResourceResponse[]> {
  return apiRequest(`/demo/businesses/${businessId}/resources`)
}

export function createDemoBooking(request: CreateBookingRequest): Promise<BookingResponse> {
  return apiRequest('/demo/bookings', { method: 'POST', body: JSON.stringify(request) })
}

export function listDemoBookings(businessId: string): Promise<BookingListItemResponse[]> {
  return apiRequest(`/demo/businesses/${businessId}/bookings`)
}

export function getDemoDashboard(businessId: string): Promise<DashboardResponse> {
  return apiRequest(`/demo/businesses/${businessId}/dashboard`)
}

export function listDemoAvailability(businessId: string, startsAtUtc: string, endsAtUtc: string, partySize: number): Promise<ResourceResponse[]> {
  const query = new URLSearchParams({ startsAtUtc, endsAtUtc, partySize: String(partySize) })
  return apiRequest(`/demo/businesses/${businessId}/availability?${query.toString()}`)
}

export function updateDemoBookingStatus(businessId: string, bookingId: string, status: string): Promise<{ id: string; reference: string; status: string }> {
  return apiRequest(`/demo/businesses/${businessId}/bookings/${bookingId}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status }),
  })
}
