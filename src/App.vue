<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, CalendarDays, ChevronDown, ChevronLeft,
  ChevronRight, CircleHelp, Command, CreditCard, Download, FileText, LayoutDashboard, MessageCircle,
  MoreHorizontal, Plus, Search, Settings2, ShieldCheck, Sparkles, Users, Building2, Film,
  Utensils, BedDouble, type LucideIcon,
} from 'lucide-vue-next'
import type { BookingSummary } from '../api/types/dashboard'
import type { DashboardResponse } from '../api/types/dashboard'
import { getDemoDashboard } from '../api/client'
import ManagementView from './components/ManagementView.vue'

const activeNav = ref('Overview')
const roleMode = ref<'owner' | 'superAdmin'>('owner')
const ownerDashboard = ref<DashboardResponse | null>(null)
const dashboardApiOnline = ref(false)
const demoBusinessId = '10000000-0000-0000-0000-000000000001'
const selectedRange = ref('Last 7 days')
const searchOpen = ref(false)
const todayLabel = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date()).toUpperCase()
const currentYear = new Date().getFullYear()

const navigation = computed<{ label: string; icon: LucideIcon; badge?: string }[]>(() => roleMode.value === 'owner'
  ? [
      { label: 'Overview', icon: LayoutDashboard }, { label: 'Bookings', icon: CalendarDays, badge: '12' },
      { label: 'Customers', icon: Users }, { label: 'Inbox', icon: MessageCircle, badge: '4' },
      { label: 'Resources', icon: Building2 }, { label: 'Bot setup', icon: Sparkles },
      { label: 'Staff', icon: ShieldCheck }, { label: 'Settings', icon: Settings2 },
    ]
  : [
      { label: 'Overview', icon: LayoutDashboard }, { label: 'Businesses', icon: Building2, badge: '24' },
      { label: 'Templates', icon: FileText }, { label: 'Owners', icon: Users },
      { label: 'Subscriptions', icon: CreditCard }, { label: 'Platform settings', icon: Settings2 },
    ])

const metrics = computed(() => roleMode.value === 'owner'
  ? [
      { label: 'Total bookings', value: ownerDashboard.value?.bookingCount.toLocaleString() ?? '1,284', delta: dashboardApiOnline.value ? 'Live' : '+12.8%', detail: dashboardApiOnline.value ? 'in development memory store' : 'sample · previous 7 days', icon: CalendarDays, color: 'violet', up: true },
      { label: 'Bot conversations', value: ownerDashboard.value?.messageCount.toLocaleString() ?? '3,642', delta: dashboardApiOnline.value ? 'Live' : '+8.2%', detail: dashboardApiOnline.value ? 'message tracking not wired yet' : 'sample · previous 7 days', icon: MessageCircle, color: 'blue', up: true },
      { label: 'Active customers', value: ownerDashboard.value?.activeCustomerCount.toLocaleString() ?? '892', delta: dashboardApiOnline.value ? 'Live' : '+4.6%', detail: dashboardApiOnline.value ? 'unique booking customers' : 'sample · previous 7 days', icon: Users, color: 'green', up: true },
      { label: 'Pending requests', value: ownerDashboard.value?.pendingBookingCount?.toLocaleString() ?? '18', delta: dashboardApiOnline.value ? 'Live' : '3 overdue', detail: dashboardApiOnline.value ? 'current pending bookings' : 'sample · need attention', icon: Activity, color: 'orange', up: false },
    ]
  : [
      { label: 'Active businesses', value: '24', delta: '+3 this month', detail: 'across 4 business types', icon: Building2, color: 'violet', up: true },
      { label: 'Monthly subscription fees', value: '$2,418', delta: '+9.4%', detail: 'vs. previous month', icon: CreditCard, color: 'blue', up: true },
      { label: 'Platform bookings', value: '8,392', delta: '+14.2%', detail: 'vs. previous 7 days', icon: CalendarDays, color: 'green', up: true },
      { label: 'Owners to onboard', value: '3', delta: '2 invited', detail: 'need your attention', icon: Users, color: 'orange', up: false },
    ])

const bars = [31, 47, 40, 62, 52, 74, 57, 43, 69, 55, 86, 62, 74, 48, 91, 67, 55, 77, 63, 96, 71, 59, 83, 68, 100, 72, 88, 65]
const chartBars = computed(() => bars.map((height, index) => ({ height: `${height}%`, active: index === 24 || index === 25 })))

async function loadOwnerDashboard() {
  try {
    ownerDashboard.value = await getDemoDashboard(demoBusinessId)
    dashboardApiOnline.value = true
  } catch {
    ownerDashboard.value = null
    dashboardApiOnline.value = false
  }
}

onMounted(() => { void loadOwnerDashboard() })
watch(roleMode, value => { if (value === 'owner') void loadOwnerDashboard() })

const upcoming: BookingSummary[] = [
  { id: 'BK-10482', customerName: 'Sophia Chen', resourceName: 'Deluxe King · 2 nights', businessType: 'Hotel', startsAt: 'Today, 2:30 PM', status: 'Confirmed', initials: 'SC', color: 'lavender' },
  { id: 'BK-10481', customerName: 'Marcus Johnson', resourceName: 'Table 08 · 4 guests', businessType: 'Restaurant', startsAt: 'Today, 3:00 PM', status: 'Pending', initials: 'MJ', color: 'peach' },
  { id: 'BK-10480', customerName: 'Amara Okafor', resourceName: 'Screening Room B · 6 guests', businessType: 'PrivateCinema', startsAt: 'Today, 4:15 PM', status: 'Confirmed', initials: 'AO', color: 'mint' },
  { id: 'BK-10479', customerName: 'Lucas Martin', resourceName: 'Window table · 2 guests', businessType: 'Bar', startsAt: 'Today, 5:00 PM', status: 'Pending', initials: 'LM', color: 'sky' },
]

const platformBusinesses = [
  { name: 'Willow & Stone', type: 'Hotel', owner: 'Alexandra Lee', plan: 'Growth', bookings: '1,284', status: 'Active' },
  { name: 'Juniper Table', type: 'Restaurant', owner: 'Noah Williams', plan: 'Starter', bookings: '846', status: 'Active' },
  { name: 'The Velvet Screen', type: 'Private cinema', owner: 'Amara Okafor', plan: 'Growth', bookings: '392', status: 'Active' },
  { name: 'North Pier Social', type: 'Bar', owner: 'Mateo Silva', plan: 'Starter', bookings: '517', status: 'Setup' },
]

function typeIcon(type: BookingSummary['businessType']) {
  if (type === 'Hotel') return BedDouble
  if (type === 'PrivateCinema') return Film
  return Utensils
}
</script>

<template>
  <div class="app-shell">
    <aside class="sidebar">
      <a class="brand" href="#" aria-label="BookingBot home">
        <span class="brand-mark"><Command :size="19" :stroke-width="2.4" /></span>
        <span class="brand-name">booking<span>bot</span></span>
      </a>

      <button class="workspace-switcher" :title="`Switch to ${roleMode === 'owner' ? 'Super Admin' : 'Business Owner'} preview`" @click="roleMode = roleMode === 'owner' ? 'superAdmin' : 'owner'; activeNav = 'Overview'">
        <span class="workspace-avatar"><Building2 :size="17" /></span>
        <span class="workspace-copy"><strong>{{ roleMode === 'owner' ? 'Willow & Stone' : 'BookingBot Platform' }}</strong><small>{{ roleMode === 'owner' ? 'Owner preview · click to switch' : 'Admin preview · click to switch' }}</small></span>
        <ChevronDown :size="16" class="muted-icon" />
      </button>

      <div class="nav-label">{{ roleMode === 'owner' ? 'BUSINESS WORKSPACE' : 'PLATFORM ADMIN' }}</div>
      <nav class="main-nav" aria-label="Main navigation">
        <button v-for="item in navigation" :key="item.label" class="nav-item" :class="{ selected: activeNav === item.label }" @click="activeNav = item.label">
          <component :is="item.icon" :size="18" :stroke-width="1.8" />
          <span>{{ item.label }}</span>
          <span v-if="item.badge" class="nav-badge">{{ item.badge }}</span>
        </button>
      </nav>

      <div class="sidebar-bottom">
        <div class="help-card"><span class="help-icon"><CircleHelp :size="17" /></span><div><strong>Need a hand?</strong><small>Visit our help center</small></div><ChevronRight :size="15" /></div>
        <button class="profile-row"><span class="profile-avatar">{{ roleMode === 'owner' ? 'AL' : 'SA' }}</span><span class="profile-copy"><strong>{{ roleMode === 'owner' ? 'Alexandra Lee' : 'Platform Admin' }}</strong><small>{{ roleMode === 'owner' ? 'Business owner' : 'Super Admin' }}</small></span><MoreHorizontal :size="19" /></button>
      </div>
    </aside>

    <main class="main-area">
      <header class="topbar">
        <div class="breadcrumbs"><span>Workspace</span><ChevronRight :size="14" /><strong>{{ activeNav }}</strong></div>
        <div class="top-actions">
          <button class="icon-button search-button" aria-label="Search" @click="searchOpen = !searchOpen"><Search :size="18" /><kbd>⌘ K</kbd></button>
          <button class="icon-button notification-button" aria-label="Notifications"><Bell :size="18" /><i></i></button>
          <span class="top-divider"></span>
          <span class="top-avatar">AL</span>
        </div>
      </header>

      <div v-if="searchOpen" class="search-popover"><Search :size="17" /><input autofocus placeholder="Search bookings, customers…" /><kbd>ESC</kbd></div>

      <section v-if="activeNav === 'Overview'" class="page-content">
        <div class="page-heading">
          <div><div class="eyebrow"><span class="eyebrow-dot"></span> {{ todayLabel }} <span class="preview-tag">{{ dashboardApiOnline && roleMode === 'owner' ? 'LIVE DEMO API' : 'SAMPLE DATA' }}</span></div><h1>{{ roleMode === 'owner' ? 'Good morning, Alexandra' : 'Platform overview' }} <span class="wave">✳</span></h1><p>{{ roleMode === 'owner' ? 'Here’s what’s happening across your business today.' : 'A snapshot of businesses, subscriptions, and platform activity.' }}</p></div>
          <div class="heading-actions"><button class="button button-secondary"><Download :size="16" /> Export</button><button class="button button-primary" @click="activeNav = roleMode === 'owner' ? 'Bookings' : 'Businesses'"><Plus :size="17" /> {{ roleMode === 'owner' ? 'New booking' : 'Add business' }}</button></div>
        </div>

        <div class="bot-banner"><span class="banner-spark"><Sparkles :size="17" /></span><div><strong>{{ roleMode === 'owner' ? 'Your Telegram bot setup' : 'Platform is ready for more businesses' }}</strong><span>{{ roleMode === 'owner' ? 'Preview workspace · ' : 'Demo environment · ' }}<b>{{ roleMode === 'owner' ? '@willowstone_bookings' : 'subscription and bot metrics are sample data' }}</b></span></div><span class="connected-pill preview-pill">Preview</span><button class="banner-link" @click="activeNav = roleMode === 'owner' ? 'Bot setup' : 'Businesses'">{{ roleMode === 'owner' ? 'Manage bot' : 'View businesses' }} <ChevronRight :size="15" /></button></div>

        <div class="section-heading metrics-heading"><div><h2>{{ roleMode === 'owner' ? 'Overview' : 'Platform health' }}</h2><span class="subheading">{{ roleMode === 'owner' ? 'Your business at a glance' : 'Subscription totals and platform activity at a glance' }}</span></div><button class="range-select" @click="selectedRange = selectedRange === 'Last 7 days' ? 'Last 30 days' : 'Last 7 days'"><CalendarDays :size="16" />{{ selectedRange }}<ChevronDown :size="15" /></button></div>

        <div class="metrics-grid">
          <article v-for="metric in metrics" :key="metric.label" class="metric-card">
            <div class="metric-top"><span>{{ metric.label }}</span><span class="metric-icon" :class="metric.color"><component :is="metric.icon" :size="17" /></span></div>
            <div class="metric-value">{{ metric.value }}</div>
            <div class="metric-foot"><span class="delta" :class="metric.up ? 'positive' : 'attention'"><component :is="metric.up ? ArrowUpRight : ArrowDownRight" :size="14" />{{ metric.delta }}</span><span>{{ metric.detail }}</span></div>
          </article>
        </div>

        <div class="content-grid">
          <section class="panel chart-panel">
            <div class="panel-heading"><div><h2>{{ roleMode === 'owner' ? 'Booking activity' : 'Platform activity' }}</h2><p>{{ dashboardApiOnline && roleMode === 'owner' ? 'Trend history is not tracked in the development store' : roleMode === 'owner' ? 'Sample reservation volume over time' : 'Sample platform bookings over time' }}</p></div><button class="more-button" aria-label="More chart options"><MoreHorizontal :size="20" /></button></div>
            <div class="chart-legend"><span><i class="legend-dot"></i>{{ roleMode === 'owner' ? 'Bookings' : 'All businesses' }}</span><span class="chart-total">{{ roleMode === 'owner' ? ownerDashboard?.bookingCount.toLocaleString() ?? '1,284' : '8,392' }} <small>total</small></span></div>
            <div class="chart-area"><div class="chart-y-labels"><span>150</span><span>100</span><span>50</span><span>0</span></div><div class="chart-plot"><div class="grid-line line-one"></div><div class="grid-line line-two"></div><div class="grid-line line-three"></div><div class="grid-line line-four"></div><div class="bars"><span v-for="(bar, index) in chartBars" :key="index" class="bar" :class="{ highlighted: bar.active }" :style="{ height: bar.height }"></span></div></div></div>
            <div class="chart-x-labels"><span>Oct 15</span><span>Oct 17</span><span>Oct 19</span><span>Oct 21</span></div>
          </section>

          <section class="panel channels-panel"><div class="panel-heading"><div><h2>{{ roleMode === 'owner' ? 'Booking channels' : 'Business mix' }}</h2><p>{{ dashboardApiOnline && roleMode === 'owner' ? 'Sample breakdown · channel tracking pending' : roleMode === 'owner' ? 'Sample customer booking channels' : 'Sample businesses by category' }}</p></div><button class="more-button" aria-label="More chart options"><MoreHorizontal :size="20" /></button></div><div class="donut-wrap"><div class="donut"><div class="donut-center"><strong>{{ roleMode === 'owner' ? ownerDashboard?.bookingCount.toLocaleString() ?? '1,284' : '24' }}</strong><span>{{ roleMode === 'owner' ? 'bookings' : 'businesses' }}</span></div></div></div><div class="channel-list"><div><span class="channel-name"><i class="channel-color telegram"></i>{{ roleMode === 'owner' ? 'Telegram bot' : 'Hotels' }}</span><strong>{{ roleMode === 'owner' ? '68%' : '38%' }} <small>{{ roleMode === 'owner' ? '873' : '9' }}</small></strong></div><div><span class="channel-name"><i class="channel-color direct"></i>{{ roleMode === 'owner' ? 'Direct booking' : 'Restaurants & bars' }}</span><strong>{{ roleMode === 'owner' ? '22%' : '42%' }} <small>{{ roleMode === 'owner' ? '282' : '10' }}</small></strong></div><div><span class="channel-name"><i class="channel-color referral"></i>{{ roleMode === 'owner' ? 'Referral' : 'Private cinema' }}</span><strong>{{ roleMode === 'owner' ? '10%' : '20%' }} <small>{{ roleMode === 'owner' ? '129' : '5' }}</small></strong></div></div><button class="text-link" @click="activeNav = roleMode === 'owner' ? 'Bookings' : 'Businesses'">{{ roleMode === 'owner' ? 'View channel report' : 'View businesses' }} <ChevronRight :size="15" /></button></section>
        </div>

        <section class="panel bookings-panel"><div class="panel-heading booking-heading"><div><h2>{{ roleMode === 'owner' ? 'Upcoming bookings' : 'Recent businesses' }}</h2><p>{{ roleMode === 'owner' ? 'Your next reservations across all services' : 'Latest business workspaces on the platform' }}</p></div><button class="text-link" @click="activeNav = roleMode === 'owner' ? 'Bookings' : 'Businesses'">{{ roleMode === 'owner' ? 'View all bookings' : 'Manage businesses' }} <ChevronRight :size="15" /></button></div><div class="table-scroll"><table><thead><tr v-if="roleMode === 'owner'"><th>CUSTOMER</th><th>BOOKING</th><th>DATE & TIME</th><th>STATUS</th><th></th></tr><tr v-else><th>BUSINESS</th><th>TYPE</th><th>OWNER</th><th>PLAN</th><th>BOOKINGS</th><th>STATUS</th><th></th></tr></thead><tbody><template v-if="roleMode === 'owner'"><tr v-for="booking in upcoming" :key="booking.id"><td><div class="customer-cell"><span class="customer-avatar" :class="booking.color">{{ booking.initials }}</span><div><strong>{{ booking.customerName }}</strong><small>{{ booking.id }}</small></div></div></td><td><div class="booking-type"><component :is="typeIcon(booking.businessType)" :size="15" /><span>{{ booking.resourceName }}</span></div></td><td class="date-cell">{{ booking.startsAt }}</td><td><span class="status-pill" :class="booking.status.toLowerCase()"><i></i>{{ booking.status }}</span></td><td><button class="row-more" aria-label="Booking actions"><MoreHorizontal :size="18" /></button></td></tr></template><template v-else><tr v-for="business in platformBusinesses" :key="business.name"><td><strong>{{ business.name }}</strong></td><td>{{ business.type }}</td><td>{{ business.owner }}</td><td>{{ business.plan }}</td><td>{{ business.bookings }}</td><td><span class="status-pill confirmed"><i></i>{{ business.status }}</span></td><td><button class="row-more" aria-label="Business actions"><MoreHorizontal :size="18" /></button></td></tr></template></tbody></table></div><div class="table-footer"><span>{{ roleMode === 'owner' ? 'Showing 4 of 18 upcoming bookings' : 'Showing 4 of 24 businesses' }}</span><div class="pagination"><button aria-label="Previous page"><ChevronLeft :size="16" /></button><button aria-label="Next page"><ChevronRight :size="16" /></button></div></div></section>

        <footer class="page-footer"><span>© {{ currentYear }} BookingBot</span><span><a href="#">Privacy</a><a href="#">Support</a><span class="status-live"><i></i> Admin preview</span></span></footer>
      </section>
      <section v-else class="page-content">
        <ManagementView :role="roleMode" :section="activeNav" />
        <footer class="page-footer"><span>© {{ currentYear }} BookingBot</span><span><a href="#">Privacy</a><a href="#">Support</a><span class="status-live"><i></i> Admin preview</span></span></footer>
      </section>
    </main>
  </div>
</template>
