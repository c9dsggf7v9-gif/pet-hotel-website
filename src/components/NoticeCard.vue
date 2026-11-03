<script setup>
defineProps({
  icon: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  content: {
    type: String,
    required: true
  }
})
</script>

<template>
  <article class="notice-item">
    <span>{{ icon }}</span>
    <h3>{{ title }}</h3>
    <p>{{ content }}</p>
  </article>
</template>
