import { createApp } from 'vue'
import App from './App.vue'
import router from './router'

// ✅ ESTILOS GLOBAIS (responsividade)
import './styles/global.css'
import './styles/responsive.css'
import './styles/theme.css'

createApp(App)
  .use(router)
  .mount('#app')