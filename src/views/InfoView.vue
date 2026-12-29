<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 從暫存草稿讀取日期與房型（資料不放在網址上）
let savedDraft = null
try {
  savedDraft = JSON.parse(sessionStorage.getItem('petHotelBookingDraft') || 'null')
} catch {
  savedDraft = null
}

const petNames = {
  cat: '貓咪',
  small: '小型犬',
  medium: '中型犬',
  large: '大型犬'
}

const petWeight = {
  small: 1,
  medium: 2,
  large: 4
}

// 讀取房型資料
const selectedRooms = computed(() => savedDraft?.rooms || [])

const checkIn = computed(() => savedDraft?.checkIn || '')
const checkOut = computed(() => savedDraft?.checkOut || '')

const nights = computed(() => {
  if (!checkIn.value || !checkOut.value) return 0

  const start = new Date(`${checkIn.value}T00:00:00`)
  const end = new Date(`${checkOut.value}T00:00:00`)

  return Math.round((end - start) / 86400000)
})

const totalRooms = computed(() =>
  selectedRooms.value.reduce(
    (sum, room) => sum + room.quantity,
    0
  )
)

const totalPrice = computed(() =>
  Number(savedDraft?.totalPrice) || 0
)

// 將預訂房間展開成一間一間的房間
const roomInstances = computed(() => {
  const result = []

  selectedRooms.value.forEach(room => {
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

// 建立初始毛孩資料
function createInitialPets() {
  const result = []

  roomInstances.value.forEach(room => {
    result.push({
      roomKey: room.roomKey,
      name: '',
      type: room.groupType === 'cat' ? 'cat' : '',
      sex: '',
      age: '',
      color: '',
      food: '',
      careNeeds: ''
    })
  })

  return result
}

// 讀取暫存資料
let savedData = null

try {
  savedData = JSON.parse(
    sessionStorage.getItem('petHotelReservation') || 'null'
  )
} catch {
  savedData = null
}

// 如果房型沒有改變，就保留原本填寫的資料
const savedRoomsMatch = savedData?.rooms?.length === selectedRooms.value.length &&
  savedData?.rooms?.every((room, index) =>
    room.id === selectedRooms.value[index]?.id &&
    room.quantity === selectedRooms.value[index]?.quantity
  )

const pets = ref(
  savedRoomsMatch && savedData?.pets?.length
    ? savedData.pets
    : createInitialPets()
)

const customer = ref(savedData?.customer || {
  name: '',
  phone: '',
  email: '',
  payment: ''
})

// 取得指定房間的毛孩
function getRoomPets(roomKey) {
  return pets.value.filter(pet => pet.roomKey === roomKey)
}

// 計算指定房間已使用的狗狗容量
function getUsedPoints(roomKey) {
  return getRoomPets(roomKey).reduce((sum, pet) => {
    return sum + (petWeight[pet.type] || 0)
  }, 0)
}

// 計算指定房間大型犬數量
function getLargeDogCount(roomKey) {
  return getRoomPets(roomKey).filter(
    pet => pet.type === 'large'
  ).length
}

// 取得房間可用容量
function getRemainingPoints(room) {
  if (room.groupType === 'cat') {
    return room.capacity - getRoomPets(room.roomKey).length
  }

  return room.capacityPoints - getUsedPoints(room.roomKey)
}

// 檢查狗狗是否可以選擇
function canChooseType(room, type, currentPet) {
  if (room.groupType === 'cat') return type === 'cat'

  if (!room.allowedPetTypes.includes(type)) return false

  const otherPets = getRoomPets(room.roomKey).filter(
    pet => pet !== currentPet
  )

  const usedPoints = otherPets.reduce(
    (sum, pet) => sum + (petWeight[pet.type] || 0),
    0
  )

  const newPoints = usedPoints + petWeight[type]

  if (newPoints > room.capacityPoints) return false

  const largeDogs = otherPets.filter(
    pet => pet.type === 'large'
  ).length

  if (type === 'large' && largeDogs >= room.maxLargeDogs) {
    return false
  }

  return true
}

// 修改毛孩種類
function changePetType(pet, room, newType) {
  if (!canChooseType(room, newType, pet)) {
    alert('此房間無法容納這種體型的狗狗，請重新選擇。')
    return
  }

  pet.type = newType
}

// 新增毛孩
function addPet(room) {
  const roomPets = getRoomPets(room.roomKey)

  if (room.groupType === 'cat') {
    if (roomPets.length >= room.capacity) {
      alert('此貓咪房已達入住上限。')
      return
    }

    pets.value.push({
      roomKey: room.roomKey,
      name: '',
      type: 'cat',
      sex: '',
      age: '',
      color: '',
      food: '',
      careNeeds: ''
    })

    return
  }

  if (getRemainingPoints(room) <= 0) {
    alert('此房間的空間容量已滿。')
    return
  }

  pets.value.push({
    roomKey: room.roomKey,
    name: '',
    type: '',
    sex: '',
    age: '',
    color: '',
    food: '',
    careNeeds: ''
  })
}

// 移除毛孩
function removePet(pet) {
  const roomPets = getRoomPets(pet.roomKey)

  if (roomPets.length <= 1) {
    alert('每間房至少需要安排一隻毛孩。')
    return
  }

  const index = pets.value.indexOf(pet)

  if (index !== -1) {
    pets.value.splice(index, 1)
  }
}

// 驗證每間房的入住規則
function validateRooms() {
  for (const room of roomInstances.value) {
    const roomPets = getRoomPets(room.roomKey)

    if (roomPets.length === 0) {
      alert(`${room.name}至少需要安排一隻毛孩。`)
      return false
    }

    if (room.groupType === 'cat') {
      if (roomPets.some(pet => pet.type !== 'cat')) {
        alert('貓咪房只能安排貓咪入住。')
        return false
      }

      if (roomPets.length > room.capacity) {
        alert(`${room.name}已超過入住數量上限。`)
        return false
      }

      continue
    }

    if (roomPets.some(pet => !room.allowedPetTypes.includes(pet.type))) {
      alert(`${room.name}有不符合房型的狗狗種類。`)
      return false
    }

    const points = getUsedPoints(room.roomKey)

    if (points > room.capacityPoints) {
      alert(`${room.name}已超過空間容量。`)
      return false
    }

    if (getLargeDogCount(room.roomKey) > room.maxLargeDogs) {
      alert(`${room.name}最多只能入住一隻大型犬。`)
      return false
    }
  }

  return true
}

// 送出資料
function submitInfo() {
  if (!selectedRooms.value.length || nights.value <= 0) {
    alert('住宿資料不完整，請重新選擇日期與房型。')
    return
  }

  if (!validateRooms()) return

  const invalidPet = pets.value.some(pet =>
    !pet.name.trim() ||
    !pet.type ||
    !pet.sex ||
    pet.age === '' ||
    Number(pet.age) < 0 ||
    Number(pet.age) > 30
  )

  if (invalidPet) {
    alert('請完整填寫每隻毛孩的姓名、種類、性別及年齡。')
    return
  }

  if (
    !customer.value.name.trim() ||
    !customer.value.phone.trim() ||
    !/^09\d{8}$/.test(customer.value.phone) ||
    !customer.value.email.trim() ||
    !customer.value.payment
  ) {
    alert('請完整填寫聯絡資訊及付款方式，並確認手機號碼格式。')
    return
  }

  const reservationData = {
    checkIn: checkIn.value,
    checkOut: checkOut.value,
    nights: nights.value,
    rooms: selectedRooms.value,
    totalRooms: totalRooms.value,
    totalPets: pets.value.length,
    totalPrice: totalPrice.value,

    pets: pets.value.map(pet => ({
      ...pet,
      age: Number(pet.age)
    })),

    customer: { ...customer.value }
  }

  sessionStorage.setItem(
    'petHotelReservation',
    JSON.stringify(reservationData)
  )

  router.push({ name: 'Confirm' })
}

// 返回房型頁
function goBack() {
  router.push({ name: 'Rooms' })
}
</script>

<template>
  <main class="info-page">
    <div class="info-container">

      <header class="info-heading">
        <p class="eyebrow">BOOKING / STEP 03</p>
        <ol class="booking-progress" aria-label="預約進度">
          <li>1. 選擇日期</li>
          <li>2. 挑選房間</li>
          <li class="active">3. 填寫資料</li>
          <li>4. 確認預約</li>
        </ol>
        <h1>填寫預約資料</h1>
        <p>留下聯絡資訊，讓我們為毛孩安排舒適的住宿。</p>
      </header>

      <!-- 住宿資訊 -->
      <section class="info-card">
        <h2>01. 住宿資訊</h2>

        <div class="summary-list">
          <div>
            <span>入住日期</span>
            <strong>{{ checkIn }}</strong>
          </div>

          <div>
            <span>退房日期</span>
            <strong>{{ checkOut }}</strong>
          </div>

          <div>
            <span>住宿晚數</span>
            <strong>{{ nights }} 晚</strong>
          </div>

          <div>
            <span>房間數量</span>
            <strong>{{ totalRooms }} 間</strong>
          </div>

          <div>
            <span>毛孩數量</span>
            <strong>{{ pets.length }} 隻</strong>
          </div>
        </div>

        <div class="room-summary-list">
          <h3>房型明細</h3>

          <div
            v-for="room in selectedRooms"
            :key="room.id"
            class="room-summary-item"
          >
            <span>{{ room.name }} × {{ room.quantity }}</span>
            <strong>
              NT$ {{ (room.price * room.quantity * nights).toLocaleString() }}
            </strong>
          </div>
        </div>

        <div class="summary-total">
          <span>預估住宿金額</span>
          <strong>NT$ {{ totalPrice.toLocaleString() }}</strong>
        </div>
      </section>

      <!-- 毛孩資料 -->
      <section class="info-card">
        <h2>02. 毛孩基本資料</h2>
        <p class="form-description">
          每間房至少安排一隻毛孩，狗狗可混合體型入住，但須符合空間限制。
        </p>

        <article
          v-for="room in roomInstances"
          :key="room.roomKey"
          class="room-pet-section"
        >
          <div class="room-pet-heading">
            <div>
              <h3>{{ room.name }}（第 {{ room.roomNumber }} 間）</h3>
              <p v-if="room.groupType === 'cat'">
                貓咪房最多 {{ room.capacity }} 隻
              </p>
              <p v-else>
                空間容量 {{ room.capacityPoints }} 點｜大型犬最多 {{ room.maxLargeDogs }} 隻
              </p>
            </div>
            <span class="room-pet-count">
              {{ getRoomPets(room.roomKey).length }} 隻
            </span>
          </div>

          <div
            v-for="(pet, index) in getRoomPets(room.roomKey)"
            :key="pet"
            class="pet-card"
          >
            <div class="pet-card-heading">
              <h4>🐾 毛孩 {{ index + 1 }}</h4>

              <button
                v-if="getRoomPets(room.roomKey).length > 1"
                type="button"
                class="remove-button"
                @click="removePet(pet)"
              >
                移除
              </button>
            </div>

            <div class="form-fields">

              <div class="form-group">
                <label>毛孩姓名 <span>*</span></label>
                <input
                  v-model.trim="pet.name"
                  type="text"
                  placeholder="請輸入毛孩姓名"
                  required
                />
              </div>

              <div class="form-group">
                <label>寵物種類 <span>*</span></label>

                <select
                  v-if="room.groupType === 'cat'"
                  v-model="pet.type"
                  disabled
                >
                  <option value="cat">貓咪</option>
                </select>

                <select
                  v-else
                  :value="pet.type"
                  required
                  @change="changePetType(pet, room, $event.target.value)"
                >
                  <option value="" disabled>請選擇狗狗體型</option>

                  <option
                    v-for="type in room.allowedPetTypes"
                    :key="type"
                    :value="type"
                    :disabled="!canChooseType(room, type, pet)"
                  >
                    {{ petNames[type] }}
                    （{{ petWeight[type] }} 點）
                  </option>
                </select>
              </div>

              <div class="form-group">
                <label>性別 <span>*</span></label>
                <select v-model="pet.sex" required>
                  <option value="" disabled>請選擇性別</option>
                  <option value="公">公</option>
                  <option value="母">母</option>
                </select>
              </div>

              <div class="form-group">
                <label>年齡（歲）<span>*</span></label>
                <input
                  v-model="pet.age"
                  type="number"
                  min="0"
                  max="30"
                  placeholder="請輸入年齡"
                  required
                />
              </div>

              <div class="form-group full-width">
                <label>花色／毛色</label>
                <input
                  v-model.trim="pet.color"
                  type="text"
                  placeholder="例如：橘白、黑白、虎斑、三花"
                />
              </div>

              <div class="form-group full-width">
                <label>飲食需求</label>
                <textarea
                  v-model.trim="pet.food"
                  rows="3"
                  placeholder="例如：自備飼料、餵食時間、食量、食物過敏..."
                ></textarea>
              </div>

              <div class="form-group full-width">
                <label>特殊照護需求</label>
                <textarea
                  v-model.trim="pet.careNeeds"
                  rows="3"
                  placeholder="例如：需要餵藥、容易緊張、怕生或需要特別注意的事項..."
                ></textarea>
              </div>

            </div>
          </div>

          <div class="room-capacity-status">
            <span v-if="room.groupType === 'dog'">
              已使用 {{ getUsedPoints(room.roomKey) }} /
              {{ room.capacityPoints }} 點
            </span>
            <span v-else>
              已入住 {{ getRoomPets(room.roomKey).length }} /
              {{ room.capacity }} 隻
            </span>

            <span v-if="room.groupType === 'dog'">
              大型犬 {{ getLargeDogCount(room.roomKey) }} /
              {{ room.maxLargeDogs }} 隻
            </span>
          </div>

          <button
            type="button"
            class="add-pet-button"
            :disabled="getRemainingPoints(room.roomKey) <= 0"
            @click="addPet(room)"
          >
            ＋ 在這間房新增毛孩
          </button>
        </article>
      </section>

      <!-- 共住確認 -->
      <section class="info-card">
        <h2>03. 狗狗共同入住確認</h2>
        <p class="form-description">
          若同一房間安排多隻狗狗，請確認牠們能接受共同住宿。
        </p>

        <label class="agreement-option">
          <input
            type="checkbox"
            v-model="customer.compatible"
          />
          我已確認同房狗狗彼此熟悉，或能接受共同住宿。
        </label>

        <p class="form-description">
          若有攻擊性、容易緊張或需要隔離照護的情況，請在各隻毛孩的特殊照護需求中註明。
        </p>
      </section>

      <!-- 聯絡資訊 -->
      <section class="info-card">
        <h2>04. 聯絡資訊</h2>
        <p class="form-description">
          請填寫正確資料，以便接收預約通知。
        </p>

        <div class="form-fields">
          <div class="form-group">
            <label>姓名 <span>*</span></label>
            <input
              v-model.trim="customer.name"
              type="text"
              placeholder="請輸入姓名"
              required
            />
          </div>

          <div class="form-group">
            <label>聯絡電話 <span>*</span></label>
            <input
              v-model.trim="customer.phone"
              type="tel"
              placeholder="0912345678"
              pattern="09[0-9]{8}"
              required
            />
          </div>

          <div class="form-group full-width">
            <label>電子信箱 <span>*</span></label>
            <input
              v-model.trim="customer.email"
              type="email"
              placeholder="example@gmail.com"
              required
            />
          </div>
        </div>
      </section>

      <!-- 付款方式 -->
      <section class="info-card">
        <h2>05. 付款方式</h2>

        <div class="payment-options">
          <label
            class="payment-option"
            :class="{ active: customer.payment === '銀行轉帳' }"
          >
            <input
              type="radio"
              v-model="customer.payment"
              value="銀行轉帳"
              required
            />
            <span class="payment-icon">🏦</span>
            <span class="payment-text">
              <strong>銀行轉帳</strong>
              <small>預約保留 3 天，逾期未付款將自動取消。</small>
            </span>
          </label>

          <label
            class="payment-option"
            :class="{ active: customer.payment === '信用卡' }"
          >
            <input
              type="radio"
              v-model="customer.payment"
              value="信用卡"
            />
            <span class="payment-icon">💳</span>
            <span class="payment-text">
              <strong>信用卡</strong>
              <small>後續將串接線上付款功能。</small>
            </span>
          </label>
        </div>
      </section>

      <div class="info-actions">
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
          @click="submitInfo"
        >
          下一步：確認預約 →
        </button>
      </div>

    </div>
  </main>
</template>

<style scoped>
.info-page {
  min-height: 80vh;
  padding: 55px 20px;
  background: var(--cream);
}

.info-container {
  max-width: 900px;
  margin: auto;
}

.info-heading {
  margin-bottom: 35px;
  text-align: center;
}

.info-heading h1 {
  font-size: 2rem;
}

.info-heading p:last-child {
  color: var(--muted);
}

.info-card {
  margin-bottom: 24px;
  padding: 30px;
  border: 1px solid #d9ddd2;
  border-radius: 20px;
  background: #fffefa;
  box-shadow: 0 8px 24px rgba(45, 58, 43, 0.05);
}

.info-card h2 {
  margin-bottom: 12px;
  font-size: 1.25rem;
}

.form-description {
  margin-bottom: 20px;
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.7;
}

.summary-list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
  margin-top: 22px;
}

.summary-list div {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.summary-list span {
  color: var(--muted);
  font-size: 0.85rem;
}

.room-summary-list {
  margin-top: 25px;
  padding-top: 20px;
  border-top: 1px solid var(--line);
}

.room-summary-list h3 {
  margin-bottom: 14px;
}

.room-summary-item {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 10px;
}

.summary-total {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: 25px;
  padding-top: 20px;
  border-top: 1px solid var(--line);
}

.summary-total strong {
  color: var(--green-dark);
  font-size: 1.4rem;
}

.room-pet-section {
  margin-top: 25px;
  padding: 24px;
  border: 1px solid #d5dbcf;
  border-radius: 16px;
  background: #f7f8f3;
}

.room-pet-heading,
.pet-card-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}

.room-pet-heading h3 {
  font-size: 1.05rem;
}

.room-pet-heading p {
  margin-top: 6px;
  color: var(--muted);
  font-size: 0.85rem;
}

.room-pet-count {
  color: var(--green-dark);
  font-weight: 600;
}

.pet-card {
  margin-top: 18px;
  padding: 22px;
  border: 1px solid #d5dbcf;
  border-radius: 14px;
  background: #ffffff;
  box-shadow: 0 3px 12px rgba(45, 58, 43, 0.04);
}

.pet-card-heading {
  margin-bottom: 20px;
}

.pet-card-heading h4 {
  font-size: 1rem;
}

.remove-button {
  border: none;
  background: none;
  color: #c66b5d;
  cursor: pointer;
}

.form-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 9px;
  margin-bottom: 20px;
}

.form-group label {
  font-size: 0.95rem;
  font-weight: 600;
}

.form-group label span {
  color: #c66b5d;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  min-height: 52px;
  padding: 14px 16px;
  border: 1.5px solid #cbd2c5;
  border-radius: 11px;
  background: #f8f9f5;
  color: var(--text);
  font: inherit;
  outline: none;
  transition: border-color .2s, box-shadow .2s, background .2s;
}

.form-group input::placeholder,
.form-group textarea::placeholder {
  color: #92988e;
  opacity: 1;
}

.form-group input:hover,
.form-group select:hover,
.form-group textarea:hover {
  border-color: #9eaa98;
  background: #ffffff;
}

.form-group input:focus,
.form-group select:focus,
.form-group textarea:focus {
  border-color: var(--green);
  background: #ffffff;
  box-shadow: 0 0 0 3px rgba(88, 108, 85, .14);
}

.form-group textarea {
  min-height: 112px;
}

.form-group input:disabled,
.form-group select:disabled {
  border-color: #d7dbd1;
  background: #ecefe8;
  color: #626b5f;
  opacity: 1;
}

.form-group textarea {
  resize: vertical;
}

.full-width {
  grid-column: 1 / -1;
}

.room-capacity-status {
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin: 18px 0 12px;
  padding: 12px;
  border-radius: 10px;
  background: var(--sage);
  color: var(--green-dark);
  font-size: 0.85rem;
  font-weight: 600;
}

.add-pet-button {
  width: 100%;
  padding: 13px;
  border: 1px dashed var(--green);
  border-radius: 10px;
  background: var(--sage);
  color: var(--green-dark);
  font: inherit;
  font-weight: 600;
  cursor: pointer;
}

.add-pet-button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.agreement-option {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  line-height: 1.6;
  cursor: pointer;
}

.agreement-option input {
  margin-top: 5px;
  accent-color: var(--green);
}

.payment-options {
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.payment-option {
  display: flex;
  align-items: center;
  gap: 15px;
  padding: 20px;
  border: 1.5px solid #cbd2c5;
  border-radius: 14px;
  background: #f8f9f5;
  cursor: pointer;
  transition: border-color .2s, background .2s, box-shadow .2s;
}

.payment-option:hover {
  border-color: #9eaa98;
  background: #ffffff;
}

.payment-option.active {
  border: 2px solid var(--green);
  background: #edf1e9;
  box-shadow: 0 0 0 3px rgba(88, 108, 85, .10);
}

.payment-option input {
  accent-color: var(--green);
}

.payment-icon {
  font-size: 1.7rem;
}

.payment-text {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.payment-text small {
  color: var(--muted);
  font-size: 0.8rem;
}

.info-actions {
  display: flex;
  justify-content: space-between;
  gap: 15px;
}

@media (max-width: 600px) {
  .info-page {
    padding: 35px 16px;
  }

  .info-card {
    padding: 22px 18px;
  }

  .form-fields,
  .summary-list {
    grid-template-columns: 1fr;
  }

  .room-summary-item {
    flex-direction: column;
    gap: 5px;
  }

  .info-actions {
    flex-direction: column-reverse;
  }

  .info-actions button {
    width: 100%;
  }
}

/* 表單欄位強制提高辨識度：避免被其他全域樣式覆蓋 */
.info-page .info-container .info-card .form-fields .form-group input,
.info-page .info-container .info-card .form-fields .form-group select,
.info-page .info-container .info-card .form-fields .form-group textarea {
  display: block !important;
  width: 100% !important;
  min-height: 56px !important;
  padding: 14px 16px !important;
  border: 2px solid #b8c4b2 !important;
  border-radius: 12px !important;
  background-color: #f0f3ec !important;
  color: #30382f !important;
  box-shadow: inset 0 1px 2px rgba(45, 58, 43, .04) !important;
  font: inherit !important;
  opacity: 1 !important;
}

.info-page .info-container .info-card .form-fields .form-group textarea {
  min-height: 120px !important;
  resize: vertical;
}

.info-page .info-container .info-card .form-fields .form-group input::placeholder,
.info-page .info-container .info-card .form-fields .form-group textarea::placeholder {
  color: #858d80 !important;
  opacity: 1 !important;
}

.info-page .info-container .info-card .form-fields .form-group input:focus,
.info-page .info-container .info-card .form-fields .form-group select:focus,
.info-page .info-container .info-card .form-fields .form-group textarea:focus {
  border-color: #586c55 !important;
  background-color: #ffffff !important;
  box-shadow: 0 0 0 4px rgba(88, 108, 85, .18) !important;
  outline: none !important;
}

.info-page .info-container .info-card .form-fields .form-group select:disabled {
  background-color: #e5eae1 !important;
  color: #626b5f !important;
  -webkit-text-fill-color: #626b5f !important;
}

.info-page .info-container .info-card .form-fields .form-group label {
  display: block;
  margin-bottom: 2px;
  color: #30382f;
  font-weight: 700;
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
</style>
