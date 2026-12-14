<script setup>
import { computed, onMounted, onUnmounted, ref } from 'vue'
import LotMap from './LotMap.vue'
import BookingPanel from './BookingPanel.vue'

const api = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
const spaces = ref([]), lot = ref(''), selected = ref('')
const query = ref(''), filter = ref('all')
const error = ref(''), notice = ref(''), busy = ref(false)
const key = localStorage.getItem('parkKey') || Array.from(crypto.getRandomValues(new Uint8Array(16)),
  n => n.toString(16).padStart(2,'0')).join('')
localStorage.setItem('parkKey',key)

const lots = computed(() => [...new Set(spaces.value.map(s => s.lot))])
const matches = computed(() => lots.value.filter(name =>
  spaces.value.some(s => s.lot === name &&
    (name+' '+s.location+' '+s._id).toLowerCase().includes(query.value.trim().toLowerCase()))))
const current = computed(() => spaces.value.filter(s => s.lot === lot.value))
const chosen = computed(() => current.value.find(s => s._id === selected.value))
const mine = computed(() => spaces.value.filter(s => s.mine))
const states = ['available','occupied','reserved']
function count(name, state) {
  return spaces.value.filter(s => s.lot === name && s.status === state).length
}
function chooseLot(name, id) {
  lot.value = name
  const options = current.value.filter(s => filter.value==='all' || filter.value===s.status)
  selected.value = id || options.find(s => s._id.toLowerCase()===query.value.trim().toLowerCase())?._id
    || options.find(s => s.status==='available')?._id || options[0]?._id || ''
  notice.value = ''
}
function showMine(space) {
  query.value = ''
  filter.value = 'all'
  chooseLot(space.lot,space._id)
}
async function request(path='', method='GET', duration) {
  const response = await fetch(api+path, {
    method, headers: {'X-Booking-Key':key,'Content-Type':'application/json'},
    body: duration ? JSON.stringify({duration}) : undefined, signal: AbortSignal.timeout(10000)
  })
  const data = await response.json()
  if (!response.ok) throw new Error(data.error)
  return data
}
async function refresh() {
  if (busy.value) return
  busy.value = true
  try {
    const wasMine = chosen.value?.mine
    spaces.value = await request()
    if (!lot.value && !query.value) {
      if (mine.value.length) showMine(mine.value[0])
      else chooseLot(lots.value[0])
    }
    if (chosen.value && filter.value !== 'all' && chosen.value.status !== filter.value) chooseLot(lot.value)
    if (wasMine && !chosen.value?.mine) notice.value = 'Reservation ended.'
    error.value = ''
  } catch {
    error.value = 'Cannot reach the API. Check the server and retry.'
  } finally { busy.value = false }
}
async function update(method, duration) {
  if (busy.value) return
  busy.value = true
  const id = selected.value
  try {
    const updated = await request('/'+id+'/reservation',method,duration)
    spaces.value = spaces.value.map(s => s._id===id ? updated : s)
    filter.value = 'all'
    notice.value = id + (updated.mine ? ' reserved.' : ' released.')
    error.value = ''
  } catch (e) {
    notice.value = e.message
  } finally { busy.value = false }
  await refresh()
}
let timer
onMounted(() => { refresh(); timer = setInterval(refresh,5000) })
onUnmounted(() => clearInterval(timer))
</script>

<template>
  <header><nav><b><i>P</i> ParkSmart</b><span>Campus parking demo</span></nav></header>
  <main>
    <div class="intro"><div><h1>Find a space</h1><p>Choose a lot and select a green space to park.</p></div>
      <label class="search">Search lots or spaces
        <input type="search" placeholder="Try Library or B03" v-model="query" @input="chooseLot(matches[0])">
      </label>
    </div>
    <div role="alert" v-if="error">{{error}} <button @click="refresh">Retry</button></div>
    <p v-else-if="!spaces.length">Loading parking spaces…</p>
    <div v-if="mine.length" class="mine">My reservations
      <button v-for="s in mine" :key="s._id" @click="showMine(s)">{{s._id}} ↗</button>
    </div>
    <template v-if="spaces.length">
      <div class="lots">
        <button v-for="name in matches" :key="name" :aria-pressed="lot===name"
          @click="chooseLot(name)">{{name}} <small>{{count(name,'available')}} free</small></button>
      </div>
      <p v-if="!matches.length">No matching lot or space. <button @click="query='';chooseLot(lots[0])">Clear search</button></p>
      <section v-else>
        <article>
          <div class="top"><h2>{{lot}} lot</h2>
            <select aria-label="Filter by status" v-model="filter" @change="chooseLot(lot)">
              <option value="all">All spaces</option><option v-for="s in states" :value="s">{{s}}</option>
            </select>
          </div>
          <div class="stats">
            <span v-for="state in states" :class="state">{{count(lot,state)}} {{state}}</span>
          </div>
          <LotMap :spaces="current" :filter="filter" :selected="selected" @choose="selected=$event;notice=''" />
          <p v-if="filter!=='all' && !count(lot,filter)">No {{filter}} spaces in this lot.</p>
        </article>
        <div>
          <BookingPanel :space="chosen" :busy="busy || !!error" @book="update('POST',$event)" @cancel="update('DELETE')" />
          <p role="status">{{notice}}</p>
        </div>
      </section>
    </template>
    <footer>Simulated campus data · Updates every 5 seconds · Reservations belong to this browser</footer>
  </main>
</template>
