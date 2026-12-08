<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue'
import { Plus, Search, SlidersHorizontal, Sparkles, X } from 'lucide-vue-next'
import { createDemoBooking, listDemoAvailability, listDemoBookings, listDemoResources, updateDemoBookingStatus } from '../../api/client'
import type { BookingListItemResponse, ResourceResponse } from '../../api/types/dashboard'

type RoleMode = 'owner' | 'superAdmin'
const props = defineProps<{ role: RoleMode; section: string }>()

const search = ref('')
const isCreateOpen = ref(false)
const newName = ref('')
const demoBusinessId = '10000000-0000-0000-0000-000000000001'
const isLoading = ref(false)
const apiConnected = ref(false)
const apiMessage = ref('')
const apiError = ref('')
const availableResources = ref<ResourceResponse[]>([])
const bookingDraft = reactive({
  resourceId: '',
  startsAtLocal: toLocalDateTime(new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)),
  durationMinutes: 120,
  partySize: 2,
  customerName: '',
  phoneNumber: '',
  totalAmount: 0,
  currency: 'USD',
})
const isSavingBooking = ref(false)
const replyDraft = ref('')
const activeThread = ref(0)
const inboxThreads = reactive([
  { customer: 'Priya Sharma', initials: 'PS', color: 'lavender', booking: 'BB-261206-4018A1', messages: [{ from: 'customer', text: 'Could we move our reservation to 7 PM?', time: '10:42 AM' }, { from: 'owner', text: 'I can check that for you. One moment!', time: '10:44 AM' }] },
  { customer: 'Daniel Kim', initials: 'DK', color: 'sky', booking: 'BB-261205-6723BC', messages: [{ from: 'customer', text: 'Thanks, that works perfectly!', time: '10:26 AM' }] },
  { customer: 'Elena Rossi', initials: 'ER', color: 'peach', booking: 'No booking yet', messages: [{ from: 'customer', text: 'Do you have a table for six?', time: '10:02 AM' }] },
])

const titles: Record<string, { title: string; description: string; action: string; columns: string[] }> = {
  Businesses: { title: 'Businesses', description: 'Manage every business on the BookingBot platform.', action: 'Add business', columns: ['Business', 'Type', 'Owner', 'Plan', 'Bookings', 'Status'] },
  Templates: { title: 'Business templates', description: 'Set up reusable starting points for each kind of business.', action: 'Create template', columns: ['Template', 'Type', 'Resources', 'Last updated', 'Status'] },
  Owners: { title: 'Business owners', description: 'Manage owner accounts and their business access.', action: 'Invite owner', columns: ['Owner', 'Email', 'Business', 'Joined', 'Status'] },
  Subscriptions: { title: 'Subscriptions', description: 'Track plans, subscription status, and monthly fees.', action: 'Assign plan', columns: ['Business', 'Plan', 'Monthly fee', 'Renewal', 'Status'] },
  Bookings: { title: 'Bookings', description: 'Review and manage reservations for this business.', action: 'New booking', columns: ['Reference', 'Customer', 'Resource', 'Date & time', 'Status'] },
  Customers: { title: 'Customers', description: 'Customer profiles who have booked through your business bot.', action: 'Export list', columns: ['Customer', 'Telegram', 'Phone', 'Bookings', 'Last seen'] },
  Inbox: { title: 'Customer inbox', description: 'Answer questions and follow up on booking requests.', action: 'Open inbox', columns: ['Customer', 'Last message', 'Received', 'Assigned to', 'Status'] },
  Resources: { title: 'Resources & availability', description: 'Configure rooms, tables, cinema spaces, and bookable capacity.', action: 'Add resource', columns: ['Resource', 'Type', 'Capacity', 'Availability', 'Status'] },
  'Bot setup': { title: 'Telegram bot setup', description: 'Customize the booking conversation and customer-facing bot details.', action: 'Edit welcome message', columns: ['Setting', 'Current value', 'Status'] },
  Staff: { title: 'Team members', description: 'Control who can help manage bookings and customer conversations.', action: 'Invite team member', columns: ['Name', 'Email', 'Role', 'Last active', 'Status'] },
  Settings: { title: 'Business settings', description: 'Manage your business profile, time zone, and booking policies.', action: 'Edit settings', columns: ['Setting', 'Value', 'Status'] },
  'Platform settings': { title: 'Platform settings', description: 'Review platform defaults and operational configuration.', action: 'Edit settings', columns: ['Setting', 'Value', 'Status'] },
}

const sampleRows: Record<string, Array<Record<string, string>>> = {
  Businesses: [
    { Business: 'Willow & Stone', Type: 'Hotel', Owner: 'Alexandra Lee', Plan: 'Growth', Bookings: '1,284', Status: 'Active' },
    { Business: 'Juniper Table', Type: 'Restaurant', Owner: 'Noah Williams', Plan: 'Starter', Bookings: '846', Status: 'Active' },
    { Business: 'The Velvet Screen', Type: 'Private Cinema', Owner: 'Amara Okafor', Plan: 'Growth', Bookings: '392', Status: 'Active' },
    { Business: 'North Pier Social', Type: 'Bar', Owner: 'Mateo Silva', Plan: 'Starter', Bookings: '517', Status: 'Setup' },
  ],
  Templates: [
    { Template: 'Boutique hotel', Type: 'Hotel', Resources: 'Rooms, stays, guests', 'Last updated': 'Oct 18, 2026', Status: 'Published' },
    { Template: 'Restaurant table booking', Type: 'Restaurant', Resources: 'Tables, time slots', 'Last updated': 'Oct 12, 2026', Status: 'Published' },
    { Template: 'Private screening', Type: 'Private Cinema', Resources: 'Rooms, sessions', 'Last updated': 'Oct 08, 2026', Status: 'Draft' },
  ],
  Owners: [
    { Owner: 'Alexandra Lee', Email: 'alexandra@example.com', Business: 'Willow & Stone', Joined: 'Aug 12, 2026', Status: 'Active' },
    { Owner: 'Noah Williams', Email: 'noah@example.com', Business: 'Juniper Table', Joined: 'Sep 02, 2026', Status: 'Active' },
    { Owner: 'Amara Okafor', Email: 'amara@example.com', Business: 'The Velvet Screen', Joined: 'Sep 19, 2026', Status: 'Active' },
  ],
  Subscriptions: [
    { Business: 'Willow & Stone', Plan: 'Growth', 'Monthly fee': '$79.00', Renewal: 'Nov 21, 2026', Status: 'Active' },
    { Business: 'Juniper Table', Plan: 'Starter', 'Monthly fee': '$29.00', Renewal: 'Nov 18, 2026', Status: 'Active' },
    { Business: 'North Pier Social', Plan: 'Starter', 'Monthly fee': '$29.00', Renewal: 'Nov 25, 2026', Status: 'Trial' },
  ],
  Bookings: [
    { Reference: 'BB-261207-4AF821D0', Customer: 'Sophia Chen', Resource: 'Deluxe King · 2 nights', 'Date & time': 'Today, 2:30 PM', Status: 'Confirmed' },
    { Reference: 'BB-261207-5B1A820E', Customer: 'Marcus Johnson', Resource: 'Table 08 · 4 guests', 'Date & time': 'Today, 3:00 PM', Status: 'Pending' },
    { Reference: 'BB-261207-9A100B18', Customer: 'Amara Okafor', Resource: 'Screening Room B', 'Date & time': 'Today, 4:15 PM', Status: 'Confirmed' },
  ],
  Customers: [
    { Customer: 'Sophia Chen', Telegram: '@sophiachen', Phone: '+1 555 010 2048', Bookings: '8', 'Last seen': 'Today, 10:42 AM' },
    { Customer: 'Marcus Johnson', Telegram: '@marcusj', Phone: '+1 555 010 9182', Bookings: '3', 'Last seen': 'Yesterday' },
    { Customer: 'Amara Okafor', Telegram: '@amaraok', Phone: 'Not provided', Bookings: '2', 'Last seen': 'Oct 19, 2026' },
  ],
  Inbox: [
    { Customer: 'Priya Sharma', 'Last message': 'Could we move our reservation to 7 PM?', Received: '2 min ago', 'Assigned to': 'You', Status: 'Open' },
    { Customer: 'Daniel Kim', 'Last message': 'Thanks, that works perfectly!', Received: '18 min ago', 'Assigned to': 'Jamie R.', Status: 'Replied' },
    { Customer: 'Elena Rossi', 'Last message': 'Do you have a table for six?', Received: '42 min ago', 'Assigned to': 'Unassigned', Status: 'Open' },
  ],
  Resources: [
    { Resource: 'Deluxe King Room', Type: 'Hotel room', Capacity: '2 guests', Availability: '24/7 · 3 rooms', Status: 'Active' },
    { Resource: 'Garden Table', Type: 'Restaurant table', Capacity: '6 guests', Availability: 'Daily · 11 AM–10 PM', Status: 'Active' },
    { Resource: 'Private Cinema Room', Type: 'Cinema room', Capacity: '10 guests', Availability: 'Daily · 1 PM–11 PM', Status: 'Active' },
  ],
  'Bot setup': [
    { Setting: 'Bot username', 'Current value': '@willowstone_bookings', Status: 'Preview' },
    { Setting: 'Welcome message', 'Current value': 'Welcome to Willow & Stone. How can we help?', Status: 'Customized' },
    { Setting: 'Booking flow', 'Current value': 'Hotel room · dates · guests · contact', Status: 'Ready' },
  ],
  Staff: [
    { Name: 'Jamie Rivera', Email: 'jamie@example.com', Role: 'Booking manager', 'Last active': 'Today, 9:18 AM', Status: 'Active' },
    { Name: 'Taylor Morgan', Email: 'taylor@example.com', Role: 'Customer support', 'Last active': 'Yesterday', Status: 'Active' },
  ],
  Settings: [
    { Setting: 'Business time zone', Value: 'America/New_York', Status: 'Configured' },
    { Setting: 'Default currency', Value: 'USD · US Dollar', Status: 'Configured' },
    { Setting: 'Cancellation window', Value: '24 hours before check-in', Status: 'Configured' },
  ],
  'Platform settings': [
    { Setting: 'Default booking currency', Value: 'USD', Status: 'Configured' },
    { Setting: 'Default bot language', Value: 'English', Status: 'Configured' },
    { Setting: 'Payment mode', Value: 'Mock success (MVP)', Status: 'Development' },
  ],
}

const page = computed(() => titles[props.section] ?? titles.Settings)
const rows = reactive<Record<string, Array<Record<string, string>>>>(structuredClone(sampleRows))
const visibleRows = computed(() => (rows[props.section] ?? []).filter(row => Object.values(row).join(' ').toLowerCase().includes(search.value.toLowerCase())))
const isReadOnlyAction = computed(() => ['Customers', 'Inbox', 'Bot setup', 'Settings', 'Platform settings'].includes(props.section))

onMounted(() => { void refreshApiData() })
watch(() => props.section, () => { void refreshApiData() })

function toLocalDateTime(value: Date): string {
  const local = new Date(value.getTime() - value.getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 16)
}

async function refreshApiData() {
  apiError.value = ''
  apiMessage.value = ''
  if (!['Bookings', 'Resources'].includes(props.section)) return
  isLoading.value = true
  try {
    const resources = await listDemoResources(demoBusinessId)
    apiConnected.value = true
    if (props.section === 'Resources') {
      rows.Resources = resources.map(resource => ({
        id: resource.id,
        Resource: resource.name,
        Type: 'Business resource',
        Capacity: `${resource.capacity} guests`,
        Availability: 'Check time slots in the booking form',
        Status: resource.isActive ? 'Active' : 'Inactive',
      }))
    }
    if (props.section === 'Bookings') {
      const bookings = await listDemoBookings(demoBusinessId)
      rows.Bookings = bookings.map(mapBookingRow)
      availableResources.value = resources
      if (!bookingDraft.resourceId && resources.length) bookingDraft.resourceId = resources[0].id
      await refreshAvailability()
    }
  } catch {
    apiConnected.value = false
    apiError.value = 'Development API is unavailable. Showing sample data; start the API to load in-memory bookings.'
  } finally {
    isLoading.value = false
  }
}

function mapBookingRow(booking: BookingListItemResponse): Record<string, string> {
  return {
    id: booking.id,
    Reference: booking.reference,
    Customer: booking.customerName,
    Resource: `${booking.resourceId.slice(0, 8)} · ${booking.partySize} guests`,
    'Date & time': new Date(booking.startsAtUtc).toLocaleString(),
    Status: booking.status,
  }
}

async function refreshAvailability() {
  apiError.value = ''
  if (!bookingDraft.startsAtLocal) return
  const start = new Date(bookingDraft.startsAtLocal)
  if (Number.isNaN(start.getTime())) return
  try {
    availableResources.value = await listDemoAvailability(
      demoBusinessId,
      start.toISOString(),
      new Date(start.getTime() + bookingDraft.durationMinutes * 60_000).toISOString(),
      bookingDraft.partySize,
    )
    if (!availableResources.value.some(resource => resource.id === bookingDraft.resourceId))
      bookingDraft.resourceId = availableResources.value[0]?.id ?? ''
  } catch {
    apiError.value = 'Could not check availability. Confirm the Development API is running.'
  }
}

async function createBooking() {
  apiError.value = ''
  if (!bookingDraft.customerName.trim() || !bookingDraft.resourceId || !bookingDraft.startsAtLocal) {
    apiError.value = 'Choose an available resource, date, and customer name.'
    return
  }
  isSavingBooking.value = true
  try {
    const startsAt = new Date(bookingDraft.startsAtLocal)
    const booking = await createDemoBooking({
      businessId: demoBusinessId,
      customerId: crypto.randomUUID(),
      resourceId: bookingDraft.resourceId,
      startsAtUtc: startsAt.toISOString(),
      endsAtUtc: new Date(startsAt.getTime() + bookingDraft.durationMinutes * 60_000).toISOString(),
      partySize: bookingDraft.partySize,
      totalAmount: Number(bookingDraft.totalAmount),
      currency: bookingDraft.currency,
      details: { customerName: bookingDraft.customerName.trim(), phoneNumber: bookingDraft.phoneNumber || undefined },
    })
    rows.Bookings = [mapBookingRow({
      id: booking.id, reference: booking.reference, resourceId: booking.resourceId,
      startsAtUtc: booking.startsAtUtc, endsAtUtc: booking.endsAtUtc, partySize: booking.partySize,
      customerName: bookingDraft.customerName.trim(), status: booking.status,
      totalAmount: booking.totalAmount, currency: booking.currency,
    }), ...(rows.Bookings ?? [])]
    apiMessage.value = `Booking ${booking.reference} created. Mock payment ${booking.paymentStatus.toLowerCase()}.`
    isCreateOpen.value = false
    bookingDraft.customerName = ''
    await refreshAvailability()
  } catch (error) {
    apiError.value = error instanceof Error ? error.message : 'Booking could not be created.'
  } finally {
    isSavingBooking.value = false
  }
}

function allowedStatuses(current: string): string[] {
  if (current === 'Pending') return ['Pending', 'Confirmed', 'Cancelled']
  if (current === 'Confirmed') return ['Confirmed', 'Cancelled', 'Completed']
  return [current]
}

async function changeBookingStatus(row: Record<string, string>, event: Event) {
  const nextStatus = (event.target as HTMLSelectElement).value
  if (nextStatus === row.Status) return
  try {
    if (row.id) await updateDemoBookingStatus(demoBusinessId, row.id, nextStatus)
    row.Status = nextStatus
    apiMessage.value = row.id ? `Booking status updated to ${nextStatus}.` : 'Sample row updated locally only.'
  } catch (error) {
    apiError.value = error instanceof Error ? error.message : 'Booking status could not be updated.'
    await refreshApiData()
  }
}

function submitCreate() {
  if (!newName.value.trim()) return
  const columns = page.value.columns
  const row: Record<string, string> = Object.fromEntries(columns.map((column, index) => [column, index === 0 ? newName.value.trim() : index === columns.length - 1 ? 'Draft' : '—']))
  rows[props.section] = [row, ...(rows[props.section] ?? [])]
  newName.value = ''
  isCreateOpen.value = false
}

function sendReply() {
  const text = replyDraft.value.trim()
  if (!text) return
  inboxThreads[activeThread.value]?.messages.push({ from: 'owner', text, time: 'Just now' })
  replyDraft.value = ''
}
</script>

<template>
  <div class="management-view">
    <div class="management-heading">
      <div>
        <div class="eyebrow"><span class="eyebrow-dot"></span> {{ role === 'superAdmin' ? 'PLATFORM ADMIN' : 'BUSINESS WORKSPACE' }} <span class="preview-tag">SAMPLE DATA</span></div>
        <h1>{{ page.title }}</h1>
        <p>{{ page.description }}</p>
      </div>
      <button v-if="!isReadOnlyAction" class="button button-primary" @click="isCreateOpen = !isCreateOpen"><Plus :size="16" />{{ page.action }}</button>
      <button v-else class="button button-secondary"><SlidersHorizontal :size="15" />{{ page.action }}</button>
    </div>

    <form v-if="isCreateOpen && section === 'Bookings'" class="create-panel booking-create-panel" @submit.prevent="createBooking">
      <div class="create-panel-icon"><Sparkles :size="17" /></div>
      <div class="create-panel-copy"><strong>New booking</strong><span>Uses the Development API and mock payment.</span></div>
      <label>Resource<select v-model="bookingDraft.resourceId" required><option value="" disabled>Select available resource</option><option v-for="resource in availableResources" :key="resource.id" :value="resource.id">{{ resource.name }} · up to {{ resource.capacity }}</option></select></label>
      <label>Start time<input v-model="bookingDraft.startsAtLocal" type="datetime-local" required @change="refreshAvailability" /></label>
      <label>Duration<select v-model.number="bookingDraft.durationMinutes" @change="refreshAvailability"><option :value="60">1 hour</option><option :value="120">2 hours</option><option :value="240">4 hours</option></select></label>
      <label>Party<input v-model.number="bookingDraft.partySize" type="number" min="1" max="10" required @change="refreshAvailability" /></label>
      <label>Customer<input v-model="bookingDraft.customerName" autocomplete="name" placeholder="Customer name" required /></label>
      <label>Amount<input v-model.number="bookingDraft.totalAmount" type="number" min="0" step="0.01" /></label>
      <button class="button button-primary" type="submit" :disabled="isSavingBooking || availableResources.length === 0">{{ isSavingBooking ? 'Saving…' : 'Create booking' }}</button>
      <button class="close-create" type="button" aria-label="Close" @click="isCreateOpen = false"><X :size="17" /></button>
    </form>

    <div v-else-if="isCreateOpen" class="create-panel">
      <div class="create-panel-icon"><Sparkles :size="17" /></div>
      <div class="create-panel-copy"><strong>Create {{ page.title.toLowerCase().replace(/s$/, '') }}</strong><span>This prototype saves changes in this browser session only.</span></div>
      <input v-model="newName" :aria-label="`${page.title} name`" :placeholder="`${page.title} name`" @keyup.enter="submitCreate" />
      <button class="button button-primary" @click="submitCreate">Save</button>
      <button class="close-create" aria-label="Close" @click="isCreateOpen = false"><X :size="17" /></button>
    </div>

    <div class="management-summary">
      <div class="management-summary-copy"><div class="summary-dot"></div><div><strong>{{ visibleRows.length }} {{ page.title.toLowerCase() }}</strong><span>Showing sample workspace records</span></div></div>
      <label class="management-search"><Search :size="16" /><input v-model="search" placeholder="Search this list…" /></label>
    </div>
    <div v-if="apiError" class="api-notice error">{{ apiError }}</div>
    <div v-else-if="apiMessage" class="api-notice success">{{ apiMessage }}</div>
    <div v-else-if="isLoading" class="api-notice">Loading {{ section.toLowerCase() }} from the Development API…</div>
    <div v-else-if="['Bookings', 'Resources'].includes(section)" class="api-notice" :class="apiConnected ? 'success' : ''">{{ apiConnected ? 'Connected to the Development API. Data resets when the API stops.' : 'Showing sample data.' }}</div>

    <div class="panel management-table-panel">
      <div class="table-scroll"><table><thead><tr><th v-for="column in page.columns" :key="column">{{ column.toUpperCase() }}</th><th class="action-column"></th></tr></thead>
        <tbody><tr v-for="(row, rowIndex) in visibleRows" :key="`${props.section}-${row.id ?? rowIndex}`"><td v-for="(column, columnIndex) in page.columns" :key="column"><template v-if="columnIndex === 0"><div class="management-primary-cell"><span class="management-record-mark">{{ row[column]?.slice(0, 1) ?? '•' }}</span><strong>{{ row[column] }}</strong></div></template><template v-else-if="column === 'Status' && section === 'Bookings'"><select class="status-select" :value="row[column]" aria-label="Booking status" @change="changeBookingStatus(row, $event)"><option v-for="status in allowedStatuses(row[column] ?? '')" :key="status" :value="status">{{ status }}</option></select></template><template v-else-if="column === 'Status'"><span class="status-pill confirmed"><i></i>{{ row[column] }}</span></template><template v-else>{{ row[column] }}</template></td><td><button class="row-more" :aria-label="`More actions for ${row[page.columns[0]]}`">···</button></td></tr>
          <tr v-if="visibleRows.length === 0"><td class="empty-row" :colspan="page.columns.length + 1">No matching records. Try a different search.</td></tr>
        </tbody>
      </table></div>
      <div class="management-table-footer"><span>Sample data only — changes are not sent to the API yet.</span><span>Updated just now</span></div>
    </div>

    <section v-if="section === 'Inbox'" class="panel conversation-preview">
      <div class="conversation-list"><div class="conversation-list-heading"><strong>Recent conversations</strong><span>3 open</span></div><button v-for="(thread, index) in inboxThreads" :key="thread.customer" class="conversation-list-item" :class="{ active: activeThread === index }" @click="activeThread = index"><span class="customer-avatar" :class="thread.color">{{ thread.initials }}</span><span><strong>{{ thread.customer }}</strong><small>{{ thread.messages.at(-1)?.text }}</small></span><i></i></button></div>
      <div class="conversation-detail"><div class="conversation-detail-header"><div><strong>{{ inboxThreads[activeThread]?.customer }}</strong><small>Booking {{ inboxThreads[activeThread]?.booking }}</small></div><span class="status-pill pending"><i></i>Needs reply</span></div><div class="conversation-messages"><div v-for="(message, index) in inboxThreads[activeThread]?.messages" :key="`${message.time}-${index}`" class="message-row" :class="message.from"><span class="message-bubble">{{ message.text }}</span><small>{{ message.time }}</small></div></div><form class="reply-composer" @submit.prevent="sendReply"><input v-model="replyDraft" aria-label="Write a reply" placeholder="Write a reply…" /><button class="button button-primary" type="submit">Send reply</button></form><span class="local-reply-note">Preview only · replies are not sent to Telegram</span></div>
    </section>

    <div class="management-note"><Sparkles :size="17" /><span>{{ section === 'Inbox' ? 'Replies are local preview messages and are not sent to Telegram yet.' : apiConnected ? 'Development data is in memory. PostgreSQL persistence and authentication are still pending.' : 'Sample data preview. Connect the Development API to load and change local demo bookings.' }}</span></div>
  </div>
</template>

<style scoped>
.management-view{min-height:calc(100vh - 110px)}.management-heading{display:flex;align-items:flex-end;justify-content:space-between;gap:20px;margin-bottom:27px}.management-heading h1{margin:10px 0 5px;font:700 26px Manrope,sans-serif;letter-spacing:-.8px;color:#252639}.management-heading p{margin:0;color:#9698a6;font-size:11px}.management-summary{display:flex;align-items:center;justify-content:space-between;gap:14px;margin:0 0 13px;padding:13px 15px;border:1px solid #ededf1;border-radius:9px;background:#fff}.management-summary-copy{display:flex;align-items:center;gap:10px}.summary-dot{width:9px;height:9px;border-radius:50%;background:#7968e5;box-shadow:0 0 0 4px #f0edff}.management-summary-copy div:last-child{display:grid;gap:3px}.management-summary-copy strong{font-size:11px}.management-summary-copy span{color:#9a9ca8;font-size:9px}.management-search{display:flex;align-items:center;gap:8px;width:230px;padding:8px 10px;border:1px solid #e9e9ef;border-radius:7px;color:#999ba8}.management-search input,.create-panel input{width:100%;border:0;outline:0;color:#4e5060;font:10px 'DM Sans',sans-serif}.management-search input::placeholder,.create-panel input::placeholder{color:#a7a8b2}.management-table-panel{overflow:hidden}.management-table-panel table{min-width:650px}.management-table-panel th{height:38px}.management-table-panel td{height:57px}.management-primary-cell{display:flex;align-items:center;gap:8px;color:#454655}.management-primary-cell strong{font-size:10px;font-weight:600}.management-record-mark{display:grid;place-items:center;width:27px;height:27px;border-radius:8px;background:#f1eeff;color:#6f5ed5;font-size:10px;font-weight:700}.action-column{width:42px}.management-table-footer{display:flex;justify-content:space-between;gap:10px;padding:12px 15px;color:#9a9ca8;font-size:9px}.empty-row{text-align:center;color:#9a9ca8;height:90px}.create-panel{display:flex;align-items:center;gap:11px;margin:-11px 0 16px;padding:11px;border:1px solid #e6e1fb;border-radius:9px;background:#faf9ff}.create-panel-icon{display:grid;place-items:center;flex:0 0 31px;height:31px;border-radius:8px;background:#eeeaff;color:#7161d7}.create-panel-copy{display:grid;gap:3px;min-width:160px}.create-panel-copy strong{font-size:10px}.create-panel-copy span{font-size:8px;color:#9698a6}.create-panel input{min-width:100px;max-width:250px;padding:9px;border:1px solid #e8e7ef;border-radius:6px;background:white}.create-panel .button{flex-shrink:0}.close-create{display:grid;place-items:center;width:26px;height:26px;margin-left:auto;border:0;background:transparent;color:#999ba8}.management-note{display:flex;align-items:center;gap:9px;margin-top:15px;padding:13px 14px;border:1px solid #e8e4fb;border-radius:9px;background:#faf9ff;color:#7770bd;font-size:10px}.management-note svg{flex-shrink:0}@media(max-width:700px){.management-heading{align-items:flex-start;flex-direction:column}.management-heading .button{align-self:flex-end}.management-summary{align-items:flex-start;flex-direction:column}.management-search{width:100%}.management-table-footer{flex-direction:column}.create-panel{flex-wrap:wrap}.create-panel-copy{flex:1}.create-panel input{order:2;max-width:none;flex:1}.create-panel .button{order:3}.close-create{order:1}}
.conversation-preview{display:grid;grid-template-columns:minmax(200px,.8fr) minmax(280px,1.5fr);margin-top:14px;overflow:hidden}.conversation-list{border-right:1px solid #efeff3}.conversation-list-heading{display:flex;align-items:center;justify-content:space-between;padding:14px;border-bottom:1px solid #efeff3}.conversation-list-heading strong{font-size:10px}.conversation-list-heading span{color:#9b9daa;font-size:9px}.conversation-list-item{display:flex;align-items:center;gap:9px;width:100%;padding:12px;border:0;border-bottom:1px solid #f2f2f5;background:white;text-align:left}.conversation-list-item.active{background:#f8f7ff}.conversation-list-item>span:nth-child(2){display:grid;gap:4px;min-width:0;flex:1}.conversation-list-item strong{font-size:9px}.conversation-list-item small{overflow:hidden;color:#9698a5;font-size:8px;text-overflow:ellipsis;white-space:nowrap}.conversation-list-item>i{width:6px;height:6px;border-radius:50%;background:#7968e5}.conversation-detail{display:flex;min-height:285px;flex-direction:column}.conversation-detail-header{display:flex;align-items:center;justify-content:space-between;padding:13px 15px;border-bottom:1px solid #efeff3}.conversation-detail-header>div{display:grid;gap:3px}.conversation-detail-header strong{font-size:10px}.conversation-detail-header small,.local-reply-note{font-size:8px;color:#9a9ca8}.conversation-messages{display:flex;flex:1;flex-direction:column;gap:12px;justify-content:flex-end;padding:15px;background:#fcfcfe}.message-row{display:grid;gap:4px;max-width:80%}.message-row small{color:#a2a3ae;font-size:8px}.message-row.customer{align-self:flex-start}.message-row.owner{align-self:flex-end;justify-items:end}.message-bubble{padding:9px 11px;border-radius:11px;background:#fff;border:1px solid #efeff3;color:#5d5f6d;font-size:9px;line-height:1.5}.message-row.owner .message-bubble{background:#f0edff;border-color:#ece8ff;color:#5447ba}.reply-composer{display:flex;gap:8px;padding:12px 14px 5px}.reply-composer input{min-width:0;flex:1;padding:9px 10px;border:1px solid #e9e9ef;border-radius:7px;outline:0;font:10px 'DM Sans'}.local-reply-note{padding:0 14px 11px}.conversation-preview .button{white-space:nowrap}@media(max-width:700px){.conversation-preview{grid-template-columns:1fr}.conversation-list{border-right:0;border-bottom:1px solid #efeff3}.conversation-list-item{padding:9px 12px}.conversation-detail{min-height:260px}.reply-composer{flex-wrap:wrap}}
.api-notice{margin:-2px 0 13px;padding:10px 13px;border:1px solid #e8e8ef;border-radius:7px;background:#fff;color:#858795;font-size:9px}.api-notice.success{border-color:#d9efe2;background:#f2fbf6;color:#438d66}.api-notice.error{border-color:#f3d9d7;background:#fff7f6;color:#b5665e}.booking-create-panel{display:grid;grid-template-columns:repeat(4,minmax(110px,1fr));align-items:end}.booking-create-panel .create-panel-icon,.booking-create-panel .create-panel-copy{grid-column:span 2}.booking-create-panel label{display:grid;gap:5px;color:#777987;font-size:8px;font-weight:600}.booking-create-panel input,.booking-create-panel select{width:100%;min-width:0;padding:9px;border:1px solid #e8e7ef;border-radius:6px;background:white;color:#4e5060;font:10px 'DM Sans',sans-serif}.booking-create-panel .button{justify-content:center}.status-select{max-width:125px;padding:6px 8px;border:1px solid #e6e3f1;border-radius:16px;background:#f4f1ff;color:#6253c5;font:600 8px 'DM Sans',sans-serif}@media(max-width:750px){.booking-create-panel{grid-template-columns:repeat(2,minmax(115px,1fr))}.booking-create-panel .create-panel-icon,.booking-create-panel .create-panel-copy{grid-column:span 2}}
</style>
