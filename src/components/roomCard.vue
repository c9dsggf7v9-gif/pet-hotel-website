<script setup>
import { RouterLink } from 'vue-router'

defineProps({
  tag: { type: String, required: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  image: { type: String, required: true },
  link: { type: String, default: '/booking/date' }
})
</script>

<template>
  <article class="room-card">
    <RouterLink :to="link" class="room-card-link">
      <div class="room-image"><img :src="image" :alt="title" loading="lazy"><span class="room-arrow">↗</span></div>
      <div class="room-card-content"><span class="room-tag">{{ tag }}</span><h3>{{ title }}</h3><p>{{ content }}</p><span class="text-link">了解更多 <b>→</b></span></div>
    </RouterLink>
  </article>
</template>
