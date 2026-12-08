<script setup lang="ts">
import { computed, ref } from 'vue'
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, CalendarDays, ChevronDown, ChevronLeft,
  ChevronRight, CircleHelp, Command, Download, LayoutDashboard, MessageCircle,
  MoreHorizontal, Plus, Search, Settings2, Sparkles, Users, Building2, Film,
  Utensils, BedDouble, type LucideIcon,
} from 'lucide-vue-next'
import type { BookingSummary } from '../api/types/dashboard'

const activeNav = ref('Overview')
const selectedRange = ref('Last 7 days')
const searchOpen = ref(false)
const todayLabel = new Intl.DateTimeFormat('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(new Date()).toUpperCase()
const currentYear = new Date().getFullYear()

const navigation: { label: string; icon: LucideIcon; badge?: string }[] = [
  { label: 'Overview', icon: LayoutDashboard },
  { label: 'Bookings', icon: CalendarDays, badge: '12' },
  { label: 'Customers', icon: Users },
  { label: 'Inbox', icon: MessageCircle, badge: '4' },
]

const metrics = [
  { label: 'Total bookings', value: '1,284', delta: '+12.8%', detail: 'vs. previous 7 days', icon: CalendarDays, color: 'violet', up: true },
  { label: 'Bot conversations', value: '3,642', delta: '+8.2%', detail: 'vs. previous 7 days', icon: MessageCircle, color: 'blue', up: true },
  { label: 'Active customers', value: '892', delta: '+4.6%', detail: 'vs. previous 7 days', icon: Users, color: 'green', up: true },
  { label: 'Pending requests', value: '18', delta: '3 overdue', detail: 'need your attention', icon: Activity, color: 'orange', up: false },
]

const bars = [31, 47, 40, 62, 52, 74, 57, 43, 69, 55, 86, 62, 74, 48, 91, 67, 55, 77, 63, 96, 71, 59, 83, 68, 100, 72, 88, 65]
const chartBars = computed(() => bars.map((height, index) => ({ height: `${height}%`, active: index === 24 || index === 25 })))

const upcoming: BookingSummary[] = [
  { id: 'BK-10482', customerName: 'Sophia Chen', resourceName: 'Deluxe King · 2 nights', businessType: 'Hotel', startsAt: 'Today, 2:30 PM', status: 'Confirmed', initials: 'SC', color: 'lavender' },
  { id: 'BK-10481', customerName: 'Marcus Johnson', resourceName: 'Table 08 · 4 guests', businessType: 'Restaurant', startsAt: 'Today, 3:00 PM', status: 'Pending', initials: 'MJ', color: 'peach' },
  { id: 'BK-10480', customerName: 'Amara Okafor', resourceName: 'Screening Room B · 6 guests', businessType: 'PrivateCinema', startsAt: 'Today, 4:15 PM', status: 'Confirmed', initials: 'AO', color: 'mint' },
  { id: 'BK-10479', customerName: 'Lucas Martin', resourceName: 'Window table · 2 guests', businessType: 'Bar', startsAt: 'Today, 5:00 PM', status: 'Pending', initials: 'LM', color: 'sky' },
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

      <button class="workspace-switcher">
        <span class="workspace-avatar"><Building2 :size="17" /></span>
        <span class="workspace-copy"><strong>Willow & Stone</strong><small>Business workspace</small></span>
        <ChevronDown :size="16" class="muted-icon" />
      </button>

      <div class="nav-label">WORKSPACE</div>
      <nav class="main-nav" aria-label="Main navigation">
        <button v-for="item in navigation" :key="item.label" class="nav-item" :class="{ selected: activeNav === item.label }" @click="activeNav = item.label">
          <component :is="item.icon" :size="18" :stroke-width="1.8" />
          <span>{{ item.label }}</span>
          <span v-if="item.badge" class="nav-badge">{{ item.badge }}</span>
        </button>
      </nav>

      <div class="nav-label manage-label">MANAGE</div>
      <nav class="main-nav" aria-label="Management navigation">
        <button class="nav-item" @click="activeNav = 'Bot setup'"><Sparkles :size="18" :stroke-width="1.8" /><span>Bot setup</span><span class="live-dot"></span></button>
        <button class="nav-item" @click="activeNav = 'Resources'"><Building2 :size="18" :stroke-width="1.8" /><span>Resources</span></button>
        <button class="nav-item" @click="activeNav = 'Settings'"><Settings2 :size="18" :stroke-width="1.8" /><span>Settings</span></button>
      </nav>

      <div class="sidebar-bottom">
        <div class="help-card"><span class="help-icon"><CircleHelp :size="17" /></span><div><strong>Need a hand?</strong><small>Visit our help center</small></div><ChevronRight :size="15" /></div>
        <button class="profile-row"><span class="profile-avatar">AL</span><span class="profile-copy"><strong>Alexandra Lee</strong><small>Business owner</small></span><MoreHorizontal :size="19" /></button>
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

      <section class="page-content">
        <div class="page-heading">
          <div><div class="eyebrow"><span class="eyebrow-dot"></span> {{ todayLabel }} <span class="preview-tag">SAMPLE DATA</span></div><h1>Good morning, Alexandra <span class="wave">✳</span></h1><p>Here’s what’s happening across your business today.</p></div>
          <div class="heading-actions"><button class="button button-secondary"><Download :size="16" /> Export</button><button class="button button-primary"><Plus :size="17" /> New booking</button></div>
        </div>

        <div class="bot-banner"><span class="banner-spark"><Sparkles :size="17" /></span><div><strong>Your Telegram bot setup</strong><span>Preview workspace · <b>@willowstone_bookings</b></span></div><span class="connected-pill preview-pill">Preview</span><button class="banner-link" @click="activeNav = 'Bot setup'">Manage bot <ChevronRight :size="15" /></button></div>

        <div class="section-heading metrics-heading"><div><h2>Overview</h2><span class="subheading">Your business at a glance</span></div><button class="range-select" @click="selectedRange = selectedRange === 'Last 7 days' ? 'Last 30 days' : 'Last 7 days'"><CalendarDays :size="16" />{{ selectedRange }}<ChevronDown :size="15" /></button></div>

        <div class="metrics-grid">
          <article v-for="metric in metrics" :key="metric.label" class="metric-card">
            <div class="metric-top"><span>{{ metric.label }}</span><span class="metric-icon" :class="metric.color"><component :is="metric.icon" :size="17" /></span></div>
            <div class="metric-value">{{ metric.value }}</div>
            <div class="metric-foot"><span class="delta" :class="metric.up ? 'positive' : 'attention'"><component :is="metric.up ? ArrowUpRight : ArrowDownRight" :size="14" />{{ metric.delta }}</span><span>{{ metric.detail }}</span></div>
          </article>
        </div>

        <div class="content-grid">
          <section class="panel chart-panel">
            <div class="panel-heading"><div><h2>Booking activity</h2><p>Reservation volume over time</p></div><button class="more-button" aria-label="More chart options"><MoreHorizontal :size="20" /></button></div>
            <div class="chart-legend"><span><i class="legend-dot"></i>Bookings</span><span class="chart-total">1,284 <small>total</small></span></div>
            <div class="chart-area"><div class="chart-y-labels"><span>150</span><span>100</span><span>50</span><span>0</span></div><div class="chart-plot"><div class="grid-line line-one"></div><div class="grid-line line-two"></div><div class="grid-line line-three"></div><div class="grid-line line-four"></div><div class="bars"><span v-for="(bar, index) in chartBars" :key="index" class="bar" :class="{ highlighted: bar.active }" :style="{ height: bar.height }"></span></div></div></div>
            <div class="chart-x-labels"><span>Oct 15</span><span>Oct 17</span><span>Oct 19</span><span>Oct 21</span></div>
          </section>

          <section class="panel channels-panel"><div class="panel-heading"><div><h2>Booking channels</h2><p>Where customers find you</p></div><button class="more-button" aria-label="More channel options"><MoreHorizontal :size="20" /></button></div><div class="donut-wrap"><div class="donut"><div class="donut-center"><strong>1,284</strong><span>bookings</span></div></div></div><div class="channel-list"><div><span class="channel-name"><i class="channel-color telegram"></i>Telegram bot</span><strong>68% <small>873</small></strong></div><div><span class="channel-name"><i class="channel-color direct"></i>Direct booking</span><strong>22% <small>282</small></strong></div><div><span class="channel-name"><i class="channel-color referral"></i>Referral</span><strong>10% <small>129</small></strong></div></div><button class="text-link">View channel report <ChevronRight :size="15" /></button></section>
        </div>

        <section class="panel bookings-panel"><div class="panel-heading booking-heading"><div><h2>Upcoming bookings</h2><p>Your next reservations across all services</p></div><button class="text-link">View all bookings <ChevronRight :size="15" /></button></div><div class="table-scroll"><table><thead><tr><th>CUSTOMER</th><th>BOOKING</th><th>DATE & TIME</th><th>STATUS</th><th></th></tr></thead><tbody><tr v-for="booking in upcoming" :key="booking.id"><td><div class="customer-cell"><span class="customer-avatar" :class="booking.color">{{ booking.initials }}</span><div><strong>{{ booking.customerName }}</strong><small>{{ booking.id }}</small></div></div></td><td><div class="booking-type"><component :is="typeIcon(booking.businessType)" :size="15" /><span>{{ booking.resourceName }}</span></div></td><td class="date-cell">{{ booking.startsAt }}</td><td><span class="status-pill" :class="booking.status.toLowerCase()"><i></i>{{ booking.status }}</span></td><td><button class="row-more" aria-label="Booking actions"><MoreHorizontal :size="18" /></button></td></tr></tbody></table></div><div class="table-footer"><span>Showing <strong>4</strong> of <strong>18</strong> upcoming bookings</span><div class="pagination"><button aria-label="Previous page"><ChevronLeft :size="16" /></button><button aria-label="Next page"><ChevronRight :size="16" /></button></div></div></section>

        <footer class="page-footer"><span>© {{ currentYear }} BookingBot</span><span><a href="#">Privacy</a><a href="#">Support</a><span class="status-live"><i></i> Admin preview</span></span></footer>
      </section>
    </main>
  </div>
</template>
