<script setup>
import SpaceCard from './SpaceCard.vue'
defineProps(['spaces','selected','filter'])
defineEmits(['choose'])
</script>

<template>
  <div class="map">
    <template v-for="(space,i) in spaces" :key="space._id">
      <div class="aisle" v-if="i===6">→ &nbsp; ONE WAY &nbsp; →</div>
      <SpaceCard :space="space" :selected="selected===space._id"
        :dim="filter!=='all' && space.status!==filter" @choose="$emit('choose',$event)" />
    </template>
  </div>
</template>
