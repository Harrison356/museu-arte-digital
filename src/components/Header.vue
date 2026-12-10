<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { idioma } from '../composables/useIdioma'
import { tema, alternarTema } from '../composables/useTema'

const scrolled = ref(false)

const textos = {
  pt: {
    inicio: 'Início',
    exposicoes: 'Exposições',
    agendamento: 'Agendamento',
    sobre: 'Sobre'
  },
  en: {
    inicio: 'Home',
    exposicoes: 'Exhibitions',
    agendamento: 'Booking',
    sobre: 'About'
  }
}

const handleScroll = () => {
  scrolled.value = window.scrollY > 60
}

onMounted(() => {
  window.addEventListener('scroll', handleScroll)
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>

<template>
  <header :class="{ active: scrolled }">

    <!-- LOGO -->
    <RouterLink to="/" aria-label="Início"><img src="/logo-museu.webp" class="logo" alt="Museu da Cidade de Manaus" width="47" height="45" /></RouterLink>

    <!-- MENU -->
    <div class="menu">
      <nav class="nav">
        <RouterLink to="/">{{ textos[idioma].inicio }}</RouterLink>
        <RouterLink to="/exhibitions">{{ textos[idioma].exposicoes }}</RouterLink>
        <RouterLink to="/Agendamento">{{ textos[idioma].agendamento }}</RouterLink>
        <RouterLink to="/Sobre">{{ textos[idioma].sobre }}</RouterLink>
      </nav>

      <!-- BOTÃO IDIOMA -->
      <div class="idioma">
        <button :class="{ ativo: idioma === 'pt' }" @click="idioma = 'pt'">PT</button>
        <button :class="{ ativo: idioma === 'en' }" @click="idioma = 'en'">EN</button>

        <!-- BOTÃO TEMA (sol / lua) -->
        <button
          class="btn-tema"
          @click="alternarTema"
          :aria-label="tema === 'dark'
            ? (idioma === 'pt' ? 'Ativar modo claro' : 'Switch to light mode')
            : (idioma === 'pt' ? 'Ativar modo escuro' : 'Switch to dark mode')"
          :title="tema === 'dark'
            ? (idioma === 'pt' ? 'Modo claro' : 'Light mode')
            : (idioma === 'pt' ? 'Modo escuro' : 'Dark mode')"
        >
          <!-- Sol (aparece no modo escuro) -->
          <svg v-if="tema === 'dark'" viewBox="0 0 24 24" width="16" height="16" fill="none"
               stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
          </svg>
          <!-- Lua (aparece no modo claro) -->
          <svg v-else viewBox="0 0 24 24" width="16" height="16" fill="none"
               stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        </button>
      </div>
    </div>

  </header>
</template>

<style scoped>

/* HEADER */
header {
  position: sticky;
  top: 0;
  left: 0;
  width: 100%;
  height: 70px;
  padding: 0 15px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: var(--bg-ffffff);
  z-index: 999;
  border-bottom: 1px solid var(--bd-eeeeee);
}

/* SCROLL */
header.active {
  box-shadow: 0 4px 15px rgba(0,0,0,0.08);
}

/* LOGO */
.logo {
  height: 45px;
}

/* MENU (NAV + IDIOMA) */
.menu {
  display: flex;
  align-items: center;
  gap: 25px;
}

/* NAV DESKTOP */
.nav {
  display: flex;
  gap: 20px;
}

.nav a {
  text-decoration: none;
  color: var(--fg-111111);
  font-weight: 500;
}

/* BOTÃO IDIOMA */
.idioma {
  display: flex;
  gap: 8px;
}

.idioma button {
  background: transparent;
  border: 1px solid #537bff;
  color: var(--fg-537bff);
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 12px;
  cursor: pointer;
  transition: 0.3s;
}

.idioma button:hover {
  background: #537bff;
  color: white;
}

.idioma .btn-tema {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px 8px;
}

.idioma .ativo {
  background: #537bff;
  color: white;
}

/* 🔥 MOBILE CORRETO */
@media (max-width: 768px) {

  header {
    flex-direction: column;
    height: auto;
    padding: 10px;
  }

  .logo {
    margin-bottom: 5px;
  }

  .menu {
    width: 100%;
    flex-direction: column;
    gap: 10px;
  }

  .nav {
    width: 100%;
    display: flex;
    justify-content: center;
    flex-wrap: wrap;
    gap: 10px;
  }

  .nav a {
    font-size: 14px;
  }

  .idioma {
    justify-content: center;
  }
}

</style>