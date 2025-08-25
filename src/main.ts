import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import './index.css'
import VueGtag from 'vue-gtag-next'

const app = createApp(App)

if (import.meta.env.VITE_GA_ID) {
  app.use(VueGtag, {
    property: {
      id: import.meta.env.VITE_GA_ID
    }
  })
}

app.mount('#app')
