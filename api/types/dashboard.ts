export interface DashboardMetric {
  label: string
  value: string
  change: string
  trend: 'up' | 'down' | 'steady'
}

export interface BookingSummary {
  id: string
  customerName: string
  resourceName: string
  businessType: 'Hotel' | 'Restaurant' | 'Bar' | 'PrivateCinema'
  startsAt: string
  status: 'Confirmed' | 'Pending' | 'Cancelled' | 'Completed'
  initials: string
  color: string
}

export interface DashboardResponse {
  bookingCount: number
  pendingBookingCount?: number
  confirmedBookingCount?: number
  messageCount: number
  activeCustomerCount: number
  bookingTrend?: Array<{ date: string; count: number }>
}

export type BusinessType = 'Hotel' | 'Restaurant' | 'Bar' | 'PrivateCinema'
export type BookingStatus = 'Pending' | 'Confirmed' | 'Cancelled' | 'Completed'

export interface CreateBookingRequest {
  businessId: string
  customerId: string
  resourceId: string
  startsAtUtc: string
  endsAtUtc: string
  partySize: number
  totalAmount: number
  currency: string
  details: {
    customerName: string
    phoneNumber?: string
    notes?: string
    typeSpecific?: Record<string, string>
  }
}

export interface BookingResponse {
  id: string
  businessId: string
  resourceId: string
  reference: string
  startsAtUtc: string
  endsAtUtc: string
  partySize: number
  status: BookingStatus
  totalAmount: number
  currency: string
  paymentId: string
  paymentStatus: 'Succeeded'
  paymentProviderReference: string
}

export interface ResourceResponse {
  id: string
  businessId: string
  name: string
  capacity: number
  isActive: boolean
}

export interface BookingListItemResponse {
  id: string
  reference: string
  resourceId: string
  startsAtUtc: string
  endsAtUtc: string
  partySize: number
  customerName: string
  status: BookingStatus
  totalAmount: number
  currency: string
}

export interface TelegramResourceChoice {
  id: string
  name: string
  capacity: number
}

export interface BookingConversation {
  businessId: string
  businessType: BusinessType
  telegramUserId: number
  step: string
  resources: TelegramResourceChoice[]
  resourceId?: string
  startsAtUtc?: string
  endsAtUtc?: string
  partySize?: number
  customerName?: string
  phoneNumber?: string
}
