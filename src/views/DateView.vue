
<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 讀取暫存的預約草稿（資料不放在網址上）
let savedDraft = null
try {
  savedDraft = JSON.parse(sessionStorage.getItem('petHotelBookingDraft') || 'null')
} catch {
  savedDraft = null
}

const checkIn = ref(savedDraft?.checkIn || '')
const checkOut = ref(savedDraft?.checkOut || '')

// 日期格式
function formatDate(date) {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

// 至少提前七天預約
const minCheckIn = computed(() => {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + 7)
  return formatDate(date)
})

// 退房日期至少比入住日期晚一天
const minCheckOut = computed(() => {
  if (!checkIn.value) return minCheckIn.value

  const date = new Date(`${checkIn.value}T00:00:00`)
  date.setDate(date.getDate() + 1)
  return formatDate(date)
})

// 計算住宿晚數
const stayNights = computed(() => {
  if (!checkIn.value || !checkOut.value) return 0

  const start = new Date(`${checkIn.value}T00:00:00`)
  const end = new Date(`${checkOut.value}T00:00:00`)

  return Math.round((end - start) / 86400000)
})

// 是否可以進入下一步
const canContinue = computed(() => {
  return (
    checkIn.value >= minCheckIn.value &&
    checkOut.value > checkIn.value
  )
})

// 前往房型選擇
function nextStep() {
  if (!canContinue.value) return

  sessionStorage.setItem(
    'petHotelBookingDraft',
    JSON.stringify({ checkIn: checkIn.value, checkOut: checkOut.value })
  )

  router.push({ name: 'Rooms' })
}
</script>

<template>
  <main class="date-page">
    <div class="date-container">

      <header class="date-heading">
        <p class="eyebrow">BOOKING / STEP 01</p>
        <ol class="booking-progress" aria-label="預約進度">
          <li class="active">1. 選擇日期</li>
          <li>2. 挑選房間</li>
          <li>3. 填寫資料</li>
          <li>4. 確認預約</li>
        </ol>
        <h1>安排毛孩的住宿</h1>
        <p>選擇入住與退房日期，開始預約旅程。</p>
      </header>

      <section class="date-card">
        <h2>01. 選擇住宿日期</h2>
        <p class="form-description">
          請選擇本次預約的入住與退房日期。
        </p>

        <div class="date-fields">
          <div class="date-field">
            <label for="checkIn">入住日期</label>
            <input
              id="checkIn"
              type="date"
              v-model="checkIn"
              :min="minCheckIn"
              @change="checkOut = ''"
            />
          </div>

          <div class="date-field">
            <label for="checkOut">退房日期</label>
            <input
              id="checkOut"
              type="date"
              v-model="checkOut"
              :min="minCheckOut"
              :disabled="!checkIn"
            />
          </div>
        </div>

        <p class="date-hint" v-if="!checkIn">請先選擇入住日期，才能選擇退房日期。</p>
        <p class="date-hint" v-else-if="!checkOut">請選擇退房日期（至少住一晚），才能前往下一步。</p>

        <div class="date-notice">
          <span>📅</span>
          <p>為確保住宿安排，請至少提前 7 天預約，最早可選入住日期為 {{ minCheckIn }}。</p>
        </div>
      </section>

      <section class="date-summary" v-if="checkIn && checkOut && stayNights > 0">
        <h2>住宿資訊</h2>
        <p>入住日期：{{ checkIn }}</p>
        <p>退房日期：{{ checkOut }}</p>
        <p>住宿晚數：{{ stayNights }} 晚</p>
      </section>

      <div class="date-actions">
        <RouterLink to="/" class="button button-outline">
          返回首頁
        </RouterLink>

        <button
          type="button"
          class="button button-primary"
          :disabled="!canContinue"
          @click="nextStep"
        >
          下一步：選擇房型 →
        </button>
      </div>

    </div>
  </main>
</template>

<style scoped>
.date-page {
  min-height: 80vh;
  padding: 60px 20px;
  background: var(--cream);
}

.date-container {
  max-width: 760px;
  margin: auto;
}

.date-heading {
  margin-bottom: 35px;
  text-align: center;
}

.date-heading h1 {
  font-size: 2rem;
}

.date-heading > p:last-child {
  color: var(--muted);
}

.date-card {
  margin-bottom: 22px;
  padding: 28px;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: white;
}

.date-card h2,
.date-summary h2 {
  font-size: 1.2rem;
}

.form-description {
  color: var(--muted);
  font-size: 0.9rem;
}

.date-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  margin-top: 22px;
}

.date-field {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.date-field label {
  font-size: 0.9rem;
  font-weight: 600;
}

.date-field input {
  width: 100%;
  min-height: 48px;
  padding: 10px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: white;
  font: inherit;
}

.date-field input:disabled {
  background: #f2f2f2;
}

.date-notice {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 22px;
  padding: 14px;
  border-radius: 10px;
  background: var(--sage);
}

.date-notice p {
  margin: 0;
  font-size: 0.85rem;
}

.date-summary {
  margin-bottom: 22px;
  padding: 24px;
  border-radius: 18px;
  background: var(--sage);
}

.date-summary p {
  margin-bottom: 8px;
}

.date-actions {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.date-actions button:disabled {
  cursor: not-allowed;
  opacity: 0.45;
}

@media (max-width: 600px) {
  .date-page {
    padding: 35px 16px;
  }

  .date-card {
    padding: 20px 16px;
  }

  .date-fields {
    grid-template-columns: 1fr;
  }

  .date-actions {
    flex-direction: column-reverse;
  }

  .date-actions > * {
    width: 100%;
    text-align: center;
  }
}

.booking-progress {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px 18px;
  margin: 14px 0 4px;
  padding: 0;
  list-style: none;
  color: var(--muted);
  font-size: 0.85rem;
}
.booking-progress .active {
  color: var(--green-dark);
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 4px;
}

.date-hint {
  margin-top: 14px;
  color: var(--muted);
  font-size: 0.9rem;
}
</style>
