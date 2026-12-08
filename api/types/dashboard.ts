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
  messageCount: number
  activeCustomerCount: number
  bookingTrend: Array<{ date: string; count: number }>
}
