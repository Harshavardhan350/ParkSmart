<script setup>
defineProps(['space', 'selected', 'dim'])
defineEmits(['choose'])
</script>

<template>
  <button :class="['space',space.status,{selected,dim}]" :disabled="dim"
    :aria-pressed="selected" @click="$emit('choose',space._id)">
    <strong>{{space._id}}</strong>
    <svg v-if="space.status==='occupied'" viewBox="0 0 48 25" aria-hidden="true">
      <path fill="currentColor" d="M2 10h4L10 2Q24 -1 38 2l4 8h4v4h-3v10h-7v-3H12v3H5V14H2z"/>
      <path fill="white" d="M10 10l3-6h22l3 6zM9 14h7v3H9zm23 0h7v3h-7z"/>
    </svg>
    <span v-else class="symbol" aria-hidden="true">{{space.status==='available'?'+':'◷'}}</span>
    <small>{{space.mine?'Yours':space.status}}</small>
  </button>
</template>
