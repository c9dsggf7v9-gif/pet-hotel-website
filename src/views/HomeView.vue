<script setup>
import { ref } from 'vue'
import { RouterLink } from 'vue-router'
import StayCard from '../components/StayCard.vue'
import RoomCard from '../components/roomCard.vue'
import NoticeCard from '../components/NoticeCard.vue'

const menuOpen = ref(false)
const currentYear = new Date().getFullYear()

function closeMenu(event) {
  if (event.target.closest('a')) menuOpen.value = false
}

const stayServices = [
  {
    id: 1,
    petType: 'cat',
    number: '01 / CAT STAY',
    title: '貓咪專屬住宿',
    content: '安靜、自在的獨立空間，讓貓咪慢慢熟悉新環境。',
    image: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?auto=format&fit=crop&w=900&q=85',
    price: 'NT$500'
  },
  {
    id: 2,
    petType: 'dog',
    number: '02 / DOG STAY',
    title: '狗狗舒適住宿',
    content: '依照毛孩體型與空間需求，安排合適的房間。',
    image: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=900&q=85',
    price: 'NT$900'
  }
]

const roomTypes = [
  {
    id: 1,
    tag: 'CAT COLLECTION',
    petType: 'cat',
    title: '貓咪獨立房型',
    content: '從溫馨單人房到舒適景觀房，依照貓咪需求選擇。',
    image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=1000&q=85',
    link: '/booking/date'
  },
  {
    id: 2,
    tag: 'DOG COLLECTION',
    petType: 'dog',
    title: '狗狗舒適房型',
    content: '標準、寬敞與家庭房，依照毛孩體型及空間點數安排。',
    image: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=1000&q=85',
    link: '/booking/date'
  },
  {
  id: 3,
  tag: 'THOUGHTFUL CARE',
  title: '貼心日常照護',
  content: '飲食、生活習慣與特別需求，都能在預約時一併填寫。',
  image: new URL('../assets/daily-care.png', import.meta.url).href,
  link: '/booking/date'
  }
]

const notices = [
  { id: 1, icon: '📅', title: '提前預約', content: '目前開放入住日前至少 7 天的日期預約。' },
  { id: 2, icon: '🍚', title: '飲食需求', content: '可於預約資料中選擇餐食，並備註毛孩的飲食習慣。' },
  { id: 3, icon: '🩺', title: '健康與照護', content: '請事先告知健康狀況、餵藥需求及其他照護注意事項。' },
  { id: 4, icon: '💳', title: '付款期限', content: '選擇銀行轉帳，請於預約成立後 72 小時內完成付款。' }
]

const bookingSteps = [
  { number: '01', title: '選擇日期', content: '先選擇入住與退房日期，查詢可預約房型。' },
  { number: '02', title: '挑選房間', content: '依照毛孩種類與需求，選擇合適的房間數量。' },
  { number: '03', title: '填寫資料', content: '提供毛孩資訊、照護需求與聯絡方式。' },
  { number: '04', title: '確認預約', content: '確認訂單內容與付款方式，完成預約程序。' }
]
</script>

<template>
  <div class="home-page">
    <header class="header">
      <RouterLink to="/" class="logo" aria-label="毛日子首頁">
        <span class="logo-icon">🐾</span>
        <span class="logo-word">毛日子<small>PET HOTEL</small></span>
      </RouterLink>

      <button class="menu-toggle" type="button" aria-label="切換導覽選單" :aria-expanded="menuOpen" @click="menuOpen = !menuOpen">
        {{ menuOpen ? '✕' : '☰' }}
      </button>

      <nav class="nav" :class="{ open: menuOpen }" @click="closeMenu">
        <a href="#home">首頁</a>
        <a href="#about">關於我們</a>
        <a href="#services">住宿服務</a>
        <a href="#rooms">房型介紹</a>
        <a href="#notice">入住須知</a>
        <RouterLink to="/booking/date" class="nav-button">立即預約 <span>↗</span></RouterLink>
      </nav>
    </header>

    <main>
      <section class="hero" id="home">
        <div class="hero-copy">
          <p class="eyebrow"><span></span> A HOME AWAY FROM HOME</p>
          <h1>把想念的時間，<br><em>交給安心的<span class="no-break">照顧。</span></em></h1>
          <p class="hero-description">每一段旅程，都值得被好好照顧。為貓咪與狗狗準備舒適的住宿空間，讓毛孩自在生活，也讓你放心出發。</p>
          <div class="hero-actions">
            <RouterLink to="/booking/date" class="button button-primary">預約毛孩住宿 <span>↗</span></RouterLink>
            <a href="#about" class="text-link hero-more">認識毛日子 <span>↓</span></a>
          </div>
          <div class="hero-trust"><span class="trust-mark">✳</span><span>溫柔照護・舒適空間・安心預約</span></div>
        </div>
        <div class="hero-visual">
          <div class="hero-photo-main">
            <img src="../assets/home-hero.png" alt="毛日子寵物旅館中的貓狗溫馨互動畫面" fetchpriority="high">
          </div>
          <div class="hero-stamp"><span>GOOD</span><strong>CARE</strong><small>FOR EVERY PAW</small></div>
          <p class="visual-caption">A little place full of love.</p>
        </div>
      </section>

      <section class="intro-strip" aria-label="品牌理念">
        <span>讓毛孩自在</span><i>✳</i><span>讓家長放心</span><i>✳</i><span>讓每一天都溫柔</span>
      </section>

      <section class="about section" id="about">
        <div class="about-visual">
          <img src="../assets/about-care.png" alt="照護人員溫柔撫摸狗狗的照護時光" loading="lazy">
          <span class="about-image-note">A PLACE TO FEEL AT HOME</span>
        </div>
        <div class="about-content">
          <p class="eyebrow">A LITTLE ABOUT US / 01</p>
          <h2>不只是暫住，<br>而是另一個<span>安心的家。</span></h2>
          <p class="about-description">毛日子相信，好的照顧藏在每個細節裡。從房間的選擇、熟悉的飲食，到每一項生活需求，我們希望讓毛孩在住宿期間，也能保有安心與自在。</p>
          <ul class="about-list">
            <li><span>01</span> 依照貓狗需求選擇合適房型</li>
            <li><span>02</span> 預約時填寫飲食與照護備註</li>
            <li><span>03</span> 線上確認房型與預約資訊</li>
          </ul>
          <RouterLink to="/booking/date" class="button button-outline">安排一段安心住宿 <span>↗</span></RouterLink>
        </div>
      </section>

      <section class="section services" id="services">
        <div class="section-heading heading-row">
          <div><p class="eyebrow">OUR SERVICES / 02</p><h2>不同的毛孩，<br>都有適合自己的位置。</h2></div>
          <p class="heading-description">我們依照毛孩的種類、體型與生活需求，安排合適的住宿空間，讓每一次入住都更自在。</p>
        </div>
        <div class="service-grid">
          <StayCard v-for="service in stayServices" :key="service.id" :pet-type="service.petType" :number="service.number" :title="service.title" :content="service.content" :image="service.image" :price="service.price" />
        </div>
        <p class="section-footnote">※ 顯示價格為各類房型起始示意價，實際費用依預約時選擇的房型與入住晚數計算。</p>
      </section>

      <section class="section room-section" id="rooms">
        <div class="section-heading">
          <p class="eyebrow">ROOMS & COMFORT / 03</p>
          <h2>為牠，挑一個舒服的小天地。</h2>
          <p>從房間空間到日常照護，找到最適合毛孩的住宿方式。</p>
        </div>
        <div class="room-grid">
          <RoomCard v-for="room in roomTypes" :key="room.id" :tag="room.tag" :title="room.title" :content="room.content" :image="room.image" :link="room.link" :pet-type="room.petType || ''" />
        </div>
      </section>

      <section class="section booking-section" id="booking">
        <div class="section-heading">
          <p class="eyebrow">HOW TO BOOK / 04</p>
          <h2>簡單四步驟，<br>把安心住宿安排好。</h2>
          <p>清楚的預約流程，讓你輕鬆完成每一個步驟。</p>
        </div>
        <div class="steps-grid">
          <article v-for="step in bookingSteps" :key="step.number" class="step"><span class="step-number">{{ step.number }}</span><span class="step-line"></span><h3>{{ step.title }}</h3><p>{{ step.content }}</p></article>
        </div>
        <div class="booking-cta">
          <div><p class="eyebrow">YOUR PET'S NEXT STAY</p><h2>下一段旅程，讓我們一起照顧。</h2><p>先選擇入住日期，開始尋找適合毛孩的房間。</p></div>
          <RouterLink to="/booking/date" class="button button-light">查詢可預約日期 <span>↗</span></RouterLink>
          <span class="cta-decoration">🐾</span>
        </div>
      </section>


      <section class="section notice-section" id="notice">
        <div class="section-heading">
          <p class="eyebrow">A NOTE BEFORE STAY / 05</p>
          <h2>入住前的小提醒。</h2>
          <p>提前了解預約與照護事項，讓入住準備更順利。</p>
        </div>
        <div class="notice-grid">
          <NoticeCard v-for="notice in notices" :key="notice.id" :icon="notice.icon" :title="notice.title" :content="notice.content" />
        </div>
      </section>
      <section class="contact-section">
        <p class="eyebrow">SAY HELLO</p>
        <h2>讓每一個毛日子，<br>都值得期待。</h2>
        <p>想了解住宿安排？歡迎透過預約流程查看房型與相關資訊。</p>
        <RouterLink to="/booking/date" class="button button-primary">開始預約 <span>↗</span></RouterLink>
      </section>
    </main>

    <footer class="footer">
      <RouterLink to="/" class="logo footer-logo"><span class="logo-icon">🐾</span><span class="logo-word">毛日子<small>PET HOTEL</small></span></RouterLink>
      <p class="footer-slogan">給毛孩一個安心的家。</p>
      <div class="footer-bottom"><span>© {{ currentYear }} 毛日子 PET HOTEL</span><span>Made with love for every paw.</span></div>
    </footer>
  </div>
</template>
