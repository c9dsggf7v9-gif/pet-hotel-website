
<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

// 貓咪房型圖片（圖片放在 src/assets）
import catSingleImage from '../assets/cat-single.png'
import catDoubleImage from '../assets/cat-double.png'
import catDeluxeImage from '../assets/cat-deluxe.png'

// 狗狗房型圖片
import dogStandardImage from '../assets/dog-standard.png'
import dogSpaciousImage from '../assets/dog-spacious.png'
import dogFamilyImage from '../assets/dog-family.png'

const router = useRouter()

// 從暫存草稿讀取日期（資料不放在網址上）
let savedDraft = null
try {
  savedDraft = JSON.parse(sessionStorage.getItem('petHotelBookingDraft') || 'null')
} catch {
  savedDraft = null
}

const preferredPetType = ref(sessionStorage.getItem('petHotelPreferredPetType') || '')
const showAllGroups = ref(false)

const checkIn = computed(() => savedDraft?.checkIn || '')
const checkOut = computed(() => savedDraft?.checkOut || '')

// 房型資料
const roomGroups = [
  {
    type: 'cat',
    title: '🐱 貓咪房型',
    description: '提供安靜、獨立的住宿空間。',
    rooms: [
      {
        id: 'cat-single',
        name: '貓咪單人房',
        description: '專屬獨立空間，適合一隻貓咪。',
        price: 500,
        capacity: 1,
        emoji: '🐱',
        size: '基本住宿空間',
        image: catSingleImage
      },
      {
        id: 'cat-double',
        name: '貓咪雙人房',
        description: '空間更寬敞，最多入住兩隻貓咪。',
        price: 900,
        capacity: 2,
        emoji: '🐈',
        size: '升級住宿空間',
        image: catDoubleImage
      },
      {
        id: 'cat-deluxe',
        name: '貓咪豪華景觀房',
        description: '擁有景觀窗，享受陽光與舒適視野。',
        price: 1200,
        capacity: 2,
        emoji: '🐈',
        size: '豪華景觀空間',
        image: catDeluxeImage
      }
    ]
  },
  {
    type: 'dog',
    title: '🐶 狗狗房型',
    description: '依照房間大小與狗狗體型，安排合適的入住空間。',
    rooms: [
      {
        id: 'dog-standard',
        name: '狗狗標準房',
        description: '舒適基本空間，適合小型犬及中型犬。',
        price: 900,
        capacityPoints: 2,
        maxLargeDogs: 0,
        allowedPetTypes: ['small', 'medium'],
        emoji: '🐶',
        size: '2 點容量',
        imageLabel: '舒適住宿空間',
        image: dogStandardImage
      },
      {
        id: 'dog-spacious',
        name: '狗狗寬敞房',
        description: '增加活動空間，可依體型安排混合入住。',
        price: 1400,
        capacityPoints: 4,
        maxLargeDogs: 1,
        allowedPetTypes: ['small', 'medium', 'large'],
        emoji: '🐕',
        size: '4 點容量',
        imageLabel: '寬敞活動空間',
        image: dogSpaciousImage
      },
      {
        id: 'dog-family',
        name: '狗狗家庭房',
        description: '寬敞家庭空間，適合多隻狗狗共同入住。',
        price: 1900,
        capacityPoints: 6,
        maxLargeDogs: 1,
        allowedPetTypes: ['small', 'medium', 'large'],
        emoji: '🐕',
        size: '6 點容量',
        imageLabel: '家庭式住宿空間',
        image: dogFamilyImage
      }
    ]
  }
]

// 每隻狗狗所佔用的空間點數
const petWeight = {
  small: 1,
  medium: 2,
  large: 4
}

const petNames = {
  cat: '貓咪',
  small: '小型犬',
  medium: '中型犬',
  large: '大型犬'
}

// 依首頁卡片選擇的種類，先只顯示該組房型
const visibleRoomGroups = computed(() => {
  if (!preferredPetType.value || showAllGroups.value) return roomGroups
  return roomGroups.filter(group => group.type === preferredPetType.value)
})

// 各房型預訂數量
const quantities = ref({})

// 住宿晚數
const nights = computed(() => {
  if (!checkIn.value || !checkOut.value) return 0

  const start = new Date(`${checkIn.value}T00:00:00`)
  const end = new Date(`${checkOut.value}T00:00:00`)

  return Math.round((end - start) / 86400000)
})

// 已選擇的房型
const selectedRooms = computed(() => {
  const result = []

  roomGroups.forEach(group => {
    group.rooms.forEach(room => {
      const quantity = quantities.value[room.id] || 0

      if (quantity > 0) {
        result.push({
          ...room,
          petType: group.type === 'cat' ? 'cat' : null,
          groupType: group.type,
          quantity
        })
      }
    })
  })

  return result
})

// 房間總數
const totalRooms = computed(() =>
  selectedRooms.value.reduce(
    (sum, room) => sum + room.quantity,
    0
  )
)

// 貓咪最低及最高數量
const minPets = computed(() =>
  selectedRooms.value
    .filter(room => room.groupType === 'cat')
    .reduce((sum, room) => sum + room.quantity, 0)
)

const maxPets = computed(() =>
  selectedRooms.value.reduce((sum, room) => {
    if (room.groupType === 'cat') {
      return sum + room.capacity * room.quantity
    }

    // 狗狗房最多以全部入住小型犬估算
    return sum + room.capacityPoints * room.quantity
  }, 0)
)

// 每晚金額
const nightlyTotal = computed(() =>
  selectedRooms.value.reduce(
    (sum, room) => sum + room.price * room.quantity,
    0
  )
)

// 總金額
const totalPrice = computed(() =>
  nightlyTotal.value * nights.value
)

// 增加房間
function increaseRoom(room) {
  const current = quantities.value[room.id] || 0

  if (current >= 10) {
    alert('同一房型最多預訂 10 間。')
    return
  }

  quantities.value[room.id] = current + 1
}

// 減少房間
function decreaseRoom(room) {
  const current = quantities.value[room.id] || 0

  if (current <= 0) return

  quantities.value[room.id] = current - 1
}

// 返回日期頁
function goBack() {
  router.push({ name: 'Date' })
}

// 前往毛孩資料頁
function confirmRooms() {
  if (selectedRooms.value.length === 0) {
    alert('請至少選擇一間房間。')
    return
  }

  if (nights.value <= 0) {
    alert('住宿日期不正確，請重新選擇日期。')
    goBack()
    return
  }

  sessionStorage.setItem(
    'petHotelBookingDraft',
    JSON.stringify({
      checkIn: checkIn.value,
      checkOut: checkOut.value,
      rooms: selectedRooms.value,
      totalRooms: totalRooms.value,
      minPets: minPets.value,
      maxPets: maxPets.value,
      totalPrice: totalPrice.value
    })
  )

  router.push({ name: 'Info' })
}
</script>

<template>
  <main class="rooms-page">
    <div class="rooms-container">

      <header class="rooms-heading">
        <p class="eyebrow">BOOKING / STEP 02</p>
        <ol class="booking-progress" aria-label="預約進度">
          <li>1. 選擇日期</li>
          <li class="active">2. 挑選房間</li>
          <li>3. 填寫資料</li>
          <li>4. 確認預約</li>
        </ol>
        <h1>選擇適合毛孩的房間</h1>
        <p>依照毛孩的需求，挑選舒適的住宿空間。</p>
      </header>

      <!-- 住宿日期 -->
      <section class="room-summary">
        <h2>本次住宿資訊</h2>

        <div class="summary-info">
          <span>入住日期：{{ checkIn }}</span>
          <span>退房日期：{{ checkOut }}</span>
          <span>住宿晚數：{{ nights }} 晚</span>
          <span>已選房間：{{ totalRooms }} 間</span>
        </div>
      </section>

      <p class="preferred-note" v-if="preferredPetType && !showAllGroups">
        已依你從首頁選擇的{{ preferredPetType === 'cat' ? '貓咪' : '狗狗' }}房型顯示。
        <button type="button" class="show-all-button" @click="showAllGroups = true">顯示全部房型</button>
      </p>

      <!-- 房型列表 -->
      <section
        v-for="group in visibleRoomGroups"
        :key="group.type"
        class="room-list-section"
      >
        <div class="group-heading">
          <h2>{{ group.title }}</h2>
          <p class="section-description">
            {{ group.description }}
          </p>
        </div>

        <div class="rooms-grid">
          <article
            v-for="room in group.rooms"
            :key="room.id"
            class="room-option"
            :class="{ selected: quantities[room.id] > 0 }"
          >
            <div class="room-image">
              <img
                v-if="room.image"
                :src="room.image"
                :alt="room.name"
                class="room-photo"
              >
              <div v-else class="room-placeholder">
                <span class="room-emoji">{{ room.emoji }}</span>
                <span class="room-size">{{ room.size }}</span>
              </div>
              <span
                v-if="room.image"
                class="room-size room-size-overlay"
              >
                {{ group.type === 'cat' ? room.size : room.imageLabel }}
              </span>
            </div>

            <div class="room-content">
              <h3>{{ room.name }}</h3>
              <p>{{ room.description }}</p>

              <div
                v-if="group.type === 'dog'"
                class="capacity-info"
              >
                <strong>最多入住 {{ room.capacityPoints }} 點</strong>
                <span>
                  可入住體型：{{ room.allowedPetTypes.map(type => petNames[type]).join('、') }}
                </span>
                <span>大型犬最多 {{ room.maxLargeDogs }} 隻</span>
              </div>

              <div
                v-else
                class="capacity-info"
              >
                <strong>最多入住 {{ room.capacity }} 隻貓咪</strong>
              </div>

              <div class="room-bottom">
                <strong>
                  NT$ {{ room.price.toLocaleString() }}
                  <small>／晚</small>
                </strong>

                <div class="quantity-control">
                  <button
                    type="button"
                    :disabled="!quantities[room.id]"
                    @click="decreaseRoom(room)"
                  >
                    −
                  </button>

                  <span>{{ quantities[room.id] || 0 }}</span>

                  <button
                    type="button"
                    @click="increaseRoom(room)"
                  >
                    ＋
                  </button>
                </div>
              </div>
            </div>
          </article>
        </div>
      </section>

      <!-- 費用摘要 -->
      <section v-if="selectedRooms.length" class="price-summary">
        <h2>本次房型與費用</h2>

        <div
          v-for="room in selectedRooms"
          :key="room.id"
          class="price-row"
        >
          <span>{{ room.name }} × {{ room.quantity }}</span>
          <span>
            NT$ {{ (room.price * room.quantity * nights).toLocaleString() }}
          </span>
        </div>

        <div class="price-row">
          <span>住宿晚數</span>
          <span>{{ nights }} 晚</span>
        </div>

        <div class="price-total">
          <span>預估總金額</span>
          <strong>NT$ {{ totalPrice.toLocaleString() }}</strong>
        </div>
      </section>

      <!-- 操作按鈕 -->
      <div class="room-actions">
        <button
          type="button"
          class="button button-outline"
          @click="goBack"
        >
          ← 上一步
        </button>

        <button
          type="button"
          class="button button-primary"
          :disabled="selectedRooms.length === 0"
          @click="confirmRooms"
        >
          下一步：填寫毛孩資料 →
        </button>
      </div>

    </div>
  </main>
</template>

<style scoped>
.rooms-page {
  min-height: 80vh;
  padding: 55px 20px;
  background: var(--cream);
}

.rooms-container {
  max-width: 1100px;
  margin: auto;
}

.rooms-heading {
  margin-bottom: 35px;
  text-align: center;
}

.rooms-heading h1 {
  font-size: 2rem;
}

.rooms-heading p:last-child,
.section-description {
  color: var(--muted);
}

.room-summary,
.price-summary {
  margin-bottom: 30px;
  padding: 25px;
  border-radius: 18px;
  background: var(--sage);
}

.room-summary h2,
.room-list-section h2,
.price-summary h2 {
  font-size: 1.25rem;
}

.summary-info {
  display: flex;
  flex-wrap: wrap;
  gap: 15px 30px;
  font-size: 0.9rem;
}

.room-list-section {
  margin-bottom: 40px;
}

.group-heading {
  margin-bottom: 18px;
}

.group-heading h2 {
  margin-bottom: 7px;
}

.rooms-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
}

.room-option {
  overflow: hidden;
  border: 2px solid var(--line);
  border-radius: 18px;
  background: white;
  transition: 0.2s;
}

.room-option:hover {
  transform: translateY(-3px);
}

.room-option.selected {
  border-color: var(--green);
  background: var(--sage);
}

.room-image {
  position: relative;
  height: 210px;
  overflow: hidden;
  background: #e7ede2;
}

.room-photo {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.45s;
}

.room-option:hover .room-photo {
  transform: scale(1.04);
}

.room-placeholder {
  display: flex;
  height: 100%;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.room-emoji {
  font-size: 4rem;
}

.room-size {
  color: var(--green-dark);
  font-size: 0.85rem;
}

.room-size-overlay {
  position: absolute;
  right: 12px;
  bottom: 10px;
  padding: 4px 10px;
  border-radius: 99px;
  background: rgba(255, 254, 250, 0.9);
}

.room-content {
  padding: 20px;
}

.room-content h3 {
  margin-bottom: 8px;
}

.room-content p {
  min-height: 48px;
  color: var(--muted);
  font-size: 0.9rem;
}

.capacity-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin: 15px 0;
  padding: 12px;
  border-radius: 10px;
  background: #f5f3e9;
  font-size: 0.82rem;
}

.capacity-info strong {
  color: var(--green-dark);
}

.room-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.room-bottom > strong {
  color: var(--green-dark);
  font-size: 1.15rem;
}

.room-bottom small {
  font-size: 0.8rem;
  font-weight: normal;
}

.quantity-control {
  display: flex;
  align-items: center;
  gap: 12px;
}

.quantity-control button {
  width: 32px;
  height: 32px;
  border: 1px solid var(--line);
  border-radius: 50%;
  background: white;
  color: var(--green-dark);
  font-size: 1.2rem;
  cursor: pointer;
}

.quantity-control button:disabled {
  opacity: 0.35;
  cursor: not-allowed;
}

.quantity-control span {
  min-width: 18px;
  text-align: center;
  font-weight: 600;
}

.price-row,
.price-total {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  margin-top: 15px;
}

.price-total {
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid var(--line);
  font-weight: 700;
}

.price-total strong {
  color: var(--green-dark);
  font-size: 1.35rem;
}

.room-actions {
  display: flex;
  justify-content: space-between;
  gap: 15px;
}

.room-actions button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

@media (max-width: 850px) {
  .rooms-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 600px) {
  .rooms-page {
    padding: 35px 16px;
  }

  .rooms-grid {
    grid-template-columns: 1fr;
  }

  .summary-info {
    flex-direction: column;
    gap: 8px;
  }

  .room-actions {
    flex-direction: column-reverse;
  }

  .room-actions button {
    width: 100%;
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

.preferred-note {
  margin: 18px 0 4px;
  color: var(--muted);
  font-size: 0.9rem;
}
.show-all-button {
  border: none;
  background: none;
  color: var(--green-dark);
  font: inherit;
  font-weight: 600;
  text-decoration: underline;
  cursor: pointer;
}
</style>
