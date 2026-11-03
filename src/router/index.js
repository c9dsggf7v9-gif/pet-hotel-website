import { createRouter, createWebHistory } from 'vue-router'

import HomeView from '../views/HomeView.vue'
import DateView from '../views/DateView.vue'
import RoomsView from '../views/RoomsView.vue'
import InfoView from '../views/InfoView.vue'
import ConfirmView from '../views/ConfirmView.vue'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: HomeView
  },
  {
    path: '/booking/date',
    name: 'Date',
    component: DateView
  },
  {
    path: '/booking/rooms',
    name: 'Rooms',
    component: RoomsView
  },
  {
    path: '/booking/info',
    name: 'Info',
    component: InfoView
  },
  {
    path: '/booking/confirm',
    name: 'Confirm',
    component: ConfirmView
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router