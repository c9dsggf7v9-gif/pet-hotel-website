
<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 安全讀取預約資料
const reservation = ref(null)

try {
  reservation.value = JSON.parse(
    sessionStorage.getItem('petHotelReservation') || 'null'
  )
} catch {
  reservation.value = null
}

const isSubmitted = ref(false)

const petNames = {
  cat: '貓咪',
  small: '小型犬',
  medium: '中型犬',
  large: '大型犬'
}

const paymentDeadline = computed(() => {
  const date = new Date()
  date.setDate(date.getDate() + 3)

  return date.toLocaleDateString('zh-TW')
})

const paymentDescription = computed(() => {
  if (reservation.value?.customer?.payment === '銀行轉帳') {
    return `請於 ${paymentDeadline.value} 前完成轉帳，逾期未付款將自動取消預約。`
  }

  return '請依照後續付款流程完成付款。'
})

// 將房間資料展開
const roomInstances = computed(() => {
  if (!reservation.value?.rooms) return []

  const result = []

  reservation.value.rooms.forEach(room => {
    for (let i = 0; i < room.quantity; i++) {
      result.push({
        ...room,
        roomKey: `${room.id}-${i + 1}`,
        roomNumber: i + 1
      })
    }
  })

  return result
})

// 取得指定房間的毛孩
function getRoomPets(roomKey) {
  return (reservation.value?.pets || []).filter(
    pet => pet.roomKey === roomKey
  )
}

// 計算狗狗房間使用點數
function getUsedPoints(roomKey) {
  const weights = {
    small: 1,
    medium: 2,
    large: 4
  }

  return getRoomPets(roomKey).reduce(
    (sum, pet) => sum + (weights[pet.type] || 0),
    0
  )
}

// 返回填寫資料頁
function goBack() {
  if (!reservation.value) {
    router.push('/')
    return
  }

  sessionStorage.setItem(
    'petHotelBookingDraft',
    JSON.stringify({
      checkIn: reservation.value.checkIn,
      checkOut: reservation.value.checkOut,
      rooms: reservation.value.rooms,
      totalPrice: reservation.value.totalPrice
    })
  )

  router.push({ name: 'Info' })
}

// 模擬確認預約
function confirmReservation() {
  if (!reservation.value) return

  isSubmitted.value = true
}
</script>

<template>
  <main class="confirm-page">
    <div class="confirm-container">

      <!-- 沒有預約資料 -->
      <section v-if="!reservation" class="confirm-card empty-card">
        <h1>找不到預約資料</h1>
        <p>請重新開始預約流程。</p>

        <button
          class="button button-primary"
          @click="router.push('/')"
        >
          返回首頁
        </button>
      </section>

      <!-- 預約成功 -->
      <section v-else-if="isSubmitted" class="success-card">
        <div class="success-icon">✓</div>

        <p class="eyebrow">BOOKING COMPLETED</p>
        <h1>預約資料已成功送出！</h1>

        <p class="success-description">
          感謝您選擇毛日子寵物旅館。
          我們已收到您的預約資料。
        </p>

        <div class="success-info">
          <p>
            預約編號：
            <strong>DEMO-{{ Date.now().toString().slice(-6) }}</strong>
          </p>

          <p>
            入住日期：
            <strong>{{ reservation.checkIn }}</strong>
          </p>

          <p>
            退房日期：
            <strong>{{ reservation.checkOut }}</strong>
          </p>

          <p>
            房間數量：
            <strong>{{ reservation.totalRooms }} 間</strong>
          </p>

          <p>
            毛孩數量：
            <strong>{{ reservation.totalPets }} 隻</strong>
          </p>

          <p>
            預估金額：
            <strong>
              NT$ {{ reservation.totalPrice.toLocaleString() }}
            </strong>
          </p>
        </div>

        <div class="payment-notice">
          <h3>付款提醒</h3>
          <p>{{ paymentDescription }}</p>
        </div>

        <p class="email-notice">
          預約通知信箱：
          <strong>{{ reservation.customer.email }}</strong>
        </p>

        <button
          class="button button-primary"
          @click="router.push('/')"
        >
          返回首頁
        </button>
      </section>

      <!-- 確認資料 -->
      <template v-else>

        <header class="confirm-heading">
          <p class="eyebrow">BOOKING / STEP 04</p>
          <ol class="booking-progress" aria-label="預約進度">
            <li>1. 選擇日期</li>
            <li>2. 挑選房間</li>
            <li>3. 填寫資料</li>
            <li class="active">4. 確認預約</li>
          </ol>
          <h1>確認預約資料</h1>
          <p>請仔細確認以下資訊，送出後無法直接修改。</p>
        </header>

        <!-- 顧客資料 -->
        <section class="confirm-card">
          <h2>01. 顧客聯絡資訊</h2>

          <div class="detail-list">
            <div>
              <span>姓名</span>
              <strong>{{ reservation.customer.name }}</strong>
            </div>

            <div>
              <span>聯絡電話</span>
              <strong>{{ reservation.customer.phone }}</strong>
            </div>

            <div>
              <span>電子信箱</span>
              <strong>{{ reservation.customer.email }}</strong>
            </div>
          </div>
        </section>

        <!-- 住宿資訊 -->
        <section class="confirm-card">
          <h2>02. 住宿資訊</h2>

          <div class="detail-list">
            <div>
              <span>入住日期</span>
              <strong>{{ reservation.checkIn }}</strong>
            </div>

            <div>
              <span>退房日期</span>
              <strong>{{ reservation.checkOut }}</strong>
            </div>

            <div>
              <span>住宿晚數</span>
              <strong>{{ reservation.nights }} 晚</strong>
            </div>

            <div>
              <span>房間數量</span>
              <strong>{{ reservation.totalRooms }} 間</strong>
            </div>

            <div>
              <span>毛孩數量</span>
              <strong>{{ reservation.totalPets }} 隻</strong>
            </div>
          </div>

          <div class="room-list">
            <h3>房型明細</h3>

            <div
              v-for="room in reservation.rooms"
              :key="room.id"
              class="room-row"
            >
              <span>{{ room.name }} × {{ room.quantity }}</span>
              <strong>
                NT$ {{ (room.price * room.quantity * reservation.nights).toLocaleString() }}
              </strong>
            </div>
          </div>
        </section>

        <!-- 毛孩資料 -->
        <section class="confirm-card">
          <h2>03. 毛孩入住資料</h2>

          <article
            v-for="room in roomInstances"
            :key="room.roomKey"
            class="confirm-room"
          >
            <div class="confirm-room-heading">
              <h3>{{ room.name }}（第 {{ room.roomNumber }} 間）</h3>

              <span>
                {{ getRoomPets(room.roomKey).length }} 隻
              </span>
            </div>

            <div
              v-if="room.groupType === 'dog'"
              class="room-points"
            >
              使用容量：{{ getUsedPoints(room.roomKey) }} /
              {{ room.capacityPoints }} 點
            </div>

            <div
              v-for="(pet, index) in getRoomPets(room.roomKey)"
              :key="index"
              class="pet-detail"
            >
              <h4>🐾 毛孩 {{ index + 1 }}：{{ pet.name }}</h4>

              <div class="pet-detail-grid">
                <div>
                  <span>寵物種類</span>
                  <strong>{{ petNames[pet.type] || '未填寫' }}</strong>
                </div>

                <div>
                  <span>性別</span>
                  <strong>{{ pet.sex }}</strong>
                </div>

                <div>
                  <span>年齡</span>
                  <strong>{{ pet.age }} 歲</strong>
                </div>

                <div>
                  <span>花色／毛色</span>
                  <strong>{{ pet.color || '未填寫' }}</strong>
                </div>

                <div class="pet-full-width">
                  <span>飲食需求</span>
                  <strong>{{ pet.food || '無' }}</strong>
                </div>

                <div class="pet-full-width">
                  <span>特殊照護需求</span>
                  <strong>{{ pet.careNeeds || '無' }}</strong>
                </div>
              </div>
            </div>
          </article>
        </section>

        <!-- 共住確認 -->
        <section class="confirm-card">
          <h2>04. 共同入住確認</h2>

          <div class="detail-list">
            <div>
              <span>狗狗共同入住確認</span>
              <strong>
                {{ reservation.customer.compatible ? '已確認' : '未勾選' }}
              </strong>
            </div>
          </div>
        </section>

        <!-- 付款資訊 -->
        <section class="confirm-card">
          <h2>05. 付款資訊</h2>

          <div class="detail-list">
            <div>
              <span>付款方式</span>
              <strong>{{ reservation.customer.payment }}</strong>
            </div>
          </div>

          <div class="total-price">
            <span>預估住宿總金額</span>
            <strong>
              NT$ {{ reservation.totalPrice.toLocaleString() }}
            </strong>
          </div>
        </section>

        <!-- 付款提醒 -->
        <div class="confirm-notice">
          <strong>付款注意事項</strong>
          <p>{{ paymentDescription }}</p>
        </div>

        <!-- 按鈕 -->
        <div class="confirm-actions">
          <button
            class="button button-outline"
            @click="goBack"
          >
            ← 返回上一頁
          </button>

          <button
            class="button button-primary"
            @click="confirmReservation"
          >
            確認預約 →
          </button>
        </div>

      </template>
    </div>
  </main>
</template>

<style scoped>
.confirm-page {
  min-height: 80vh;
  padding: 55px 20px;
  background: var(--cream);
}

.confirm-container {
  max-width: 850px;
  margin: auto;
}

.confirm-heading {
  margin-bottom: 35px;
  text-align: center;
}

.confirm-heading h1 {
  font-size: 2rem;
}

.confirm-heading p:last-child {
  color: var(--muted);
}

.confirm-card {
  margin-bottom: 22px;
  padding: 28px;
  border: 1px solid var(--border);
  border-radius: 18px;
  background: white;
}

.confirm-card h2 {
  margin-bottom: 22px;
  font-size: 1.2rem;
}

.detail-list {
  display: flex;
  flex-direction: column;
  gap: 17px;
}

.detail-list > div {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
}

.detail-list span,
.pet-detail-grid span {
  color: var(--muted);
  font-size: 0.9rem;
  flex-shrink: 0;
}

.detail-list strong {
  text-align: right;
  overflow-wrap: anywhere;
}

.room-list {
  margin-top: 25px;
  padding-top: 20px;
  border-top: 1px solid var(--border);
}

.room-list h3 {
  margin-bottom: 15px;
}

.room-row {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  margin-top: 12px;
}

.confirm-room {
  margin-top: 20px;
  padding: 20px;
  border: 1px solid var(--border);
  border-radius: 13px;
  background: #fffefa;
}

.confirm-room-heading {
  display: flex;
  justify-content: space-between;
  gap: 12px;
}

.confirm-room-heading h3 {
  font-size: 1rem;
}

.confirm-room-heading span,
.room-points {
  color: var(--green-dark);
  font-size: 0.85rem;
}

.room-points {
  margin-top: 10px;
}

.pet-detail {
  margin-top: 18px;
  padding: 18px;
  border-radius: 10px;
  background: white;
}

.pet-detail h4 {
  margin-bottom: 15px;
}

.pet-detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;
}

.pet-detail-grid > div {
  display: flex;
  flex-direction: column;
  gap: 6px;
  overflow-wrap: anywhere;
}

.pet-detail-grid strong {
  line-height: 1.6;
}

.pet-full-width {
  grid-column: 1 / -1;
}

.total-price {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-top: 25px;
  padding-top: 20px;
  border-top: 1px solid var(--border);
}

.total-price strong {
  color: var(--green-dark);
  font-size: 1.4rem;
}

.confirm-notice,
.payment-notice {
  margin-bottom: 25px;
  padding: 20px;
  border-radius: 14px;
  background: var(--sage);
}

.confirm-notice p,
.payment-notice p {
  margin-top: 8px;
  font-size: 0.9rem;
  line-height: 1.7;
}

.confirm-actions {
  display: flex;
  justify-content: space-between;
  gap: 15px;
}

.success-card {
  padding: 45px 30px;
  border-radius: 20px;
  background: white;
  text-align: center;
}

.success-icon {
  display: grid;
  width: 70px;
  height: 70px;
  margin: 0 auto 25px;
  place-items: center;
  border-radius: 50%;
  background: var(--sage);
  color: var(--green-dark);
  font-size: 2.5rem;
}

.success-card h1 {
  font-size: 1.7rem;
}

.success-description {
  margin: 15px 0 30px;
  color: var(--muted);
  line-height: 1.7;
}

.success-info {
  padding: 22px;
  border-radius: 14px;
  background: var(--cream);
  text-align: left;
}

.success-info p {
  margin: 12px 0;
}

.payment-notice {
  margin-top: 22px;
  text-align: left;
}

.email-notice {
  margin: 25px 0;
  font-size: 0.9rem;
  overflow-wrap: anywhere;
}

.success-card > button {
  width: 100%;
}

@media (max-width: 600px) {
  .confirm-page {
    padding: 35px 16px;
  }

  .confirm-card {
    padding: 22px 18px;
  }

  .confirm-actions {
    flex-direction: column-reverse;
  }

  .confirm-actions button {
    width: 100%;
  }

  .success-card {
    padding: 35px 20px;
  }

  .pet-detail-grid {
    grid-template-columns: 1fr;
  }

  .room-row {
    flex-direction: column;
    gap: 5px;
  }
}

.booking-progress{display:flex;justify-content:center;flex-wrap:wrap;gap:8px 18px;margin:14px 0 4px;padding:0;list-style:none;color:var(--muted);font-size:.85rem}
.booking-progress .active{color:var(--green-dark);font-weight:700;text-decoration:underline;text-underline-offset:4px}
</style>
