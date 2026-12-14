<script setup>
import { ref } from 'vue'
defineProps(['space','busy'])
defineEmits(['book','cancel'])
const duration = ref(30)
function clock(date) {
  return new Date(date).toLocaleTimeString([], {hour:'numeric',minute:'2-digit',second:'2-digit'})
}
</script>

<template>
  <aside>
    <h2>Space details</h2>
    <p v-if="!space">Choose a space on the map.</p>
    <template v-else>
      <div class="detail"><b>{{space._id}}</b><span :class="space.status">{{space.mine?'Yours':space.status}}</span></div>
      <p>{{space.lot}} · {{space.location}}</p>
      <p>{{space.vehicleType}} space</p>
      <template v-if="space.status==='available'">
        <label for="time">Reserve for</label>
        <select id="time" v-model="duration">
          <option v-for="m in [1,15,30,60,120]" :key="m" :value="m">{{m}} {{m===1?'minute (demo)':'minutes'}}</option>
        </select>
        <button class="primary" :disabled="busy" @click="$emit('book',duration)">Reserve {{space._id}}</button>
        <small>Starts now and ends automatically.</small>
      </template>
      <template v-else-if="space.status==='reserved'">
        <p>Reserved until {{clock(space.expiresAt)}}</p>
        <button class="primary" v-if="space.mine" :disabled="busy" @click="$emit('cancel')">Cancel reservation</button>
      </template>
      <p v-else>This space is occupied. Choose a green space to reserve it.</p>
    </template>
  </aside>
</template>
