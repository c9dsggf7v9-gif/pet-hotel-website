<script setup>
import { RouterLink } from 'vue-router'

const props = defineProps({
  petType: { type: String, required: true },
  number: { type: String, required: true },
  title: { type: String, required: true },
  content: { type: String, required: true },
  image: { type: String, required: true },
  price: { type: String, required: true }
})
function rememberPetType() {
  sessionStorage.setItem('petHotelPreferredPetType', props.petType)
}
</script>

<template>
  <RouterLink to="/booking/date" class="service-card" @click="rememberPetType">
    <div class="service-image"><img :src="image" :alt="title" loading="lazy"><span class="service-arrow">↗</span></div>
    <div class="service-info">
      <span class="service-number">{{ number }}</span>
      <h3>{{ title }}</h3>
      <p>{{ content }}</p>
      <div class="service-card-bottom"><span class="price">{{ price }} <small>起／晚</small></span><span class="text-link">探索住宿 <b>→</b></span></div>
    </div>
  </RouterLink>
</template>
