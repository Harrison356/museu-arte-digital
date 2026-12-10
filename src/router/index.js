import { createRouter, createWebHistory } from 'vue-router'

// Lazy Loading
const Home = () => import('../pages/Home.vue')
const Agendamento = () => import('../pages/Agendamento.vue')
const Sobre = () => import('../pages/Sobre.vue')
const Exhibitions = () => import('../pages/Exhibitions.vue')
const Admin = () => import('../pages/AdminAgendamento.vue')
const Login = () => import('../pages/Login.vue')
const NotFound = () => import('../pages/NotFound.vue')

// Exibições
const Afluente = () => import('../pages/Exibitions/Afluente.vue')
const Cabecas = () => import('../pages/Exibitions/Cabecas.vue')
const Arqueologia = () => import('../pages/Exibitions/Arqueologia.vue')
const Rios = () => import('../pages/Exibitions/Rios.vue')
const Aneis = () => import('../pages/Exibitions/Aneis.vue')
const Banho = () => import('../pages/Exibitions/Banho.vue')
const Prefeitos = () => import('../pages/Exibitions/Prefeitos.vue')

// Subpáginas
const Videos = () => import('../pages/Exibitions/Afluente/Videos.vue')
const Galeria = () => import('../pages/Exibitions/Casas/Galeria.vue')
const DetalheGaleria = () => import('../pages/Exibitions/Casas/DetalheGaleria.vue')
const LinhaTempo = () => import('../pages/Exibitions/Afluente/linhatempo.vue')
const PrefeitosDetalhes = () => import('../pages/Exibitions/Prefeitos/PrefeitosDetalhes.vue')

const routes = [
  { path: '/', component: Home, meta: { title: 'Museu da Cidade de Manaus' } },
  { path: '/agendamento', component: Agendamento, meta: { title: 'Agendamento | Museu de Manaus' } },
  { path: '/sobre', component: Sobre, meta: { title: 'Sobre | Museu de Manaus' } },
  { path: '/exhibitions', component: Exhibitions, meta: { title: 'Exposições | Museu de Manaus' } },

  // 🔐 Login
  { path: '/login', component: Login, meta: { title: 'Login | Admin' } },

  // 🔒 Admin protegido
  { 
    path: '/admin', 
    component: Admin, 
    meta: { requiresAuth: true, title: 'Admin | Museu de Manaus' } 
  },

  // Exposições
  { path: '/afluente', component: Afluente, meta: { title: 'Afluentes dos Rios | Museu de Manaus' } },
  { path: '/cabecas', component: Cabecas, meta: { title: 'Casas - Cabeças | Museu de Manaus' } },
  { path: '/arqueologia', component: Arqueologia, meta: { title: 'Arqueologia | Museu de Manaus' } },
  { path: '/rios', component: Rios, meta: { title: 'Rios Voadores | Museu de Manaus' } },
  { path: '/aneis', component: Aneis, meta: { title: 'Anéis de Crescimento | Museu de Manaus' } },
  { path: '/banho', component: Banho, meta: { title: 'Banho de Origens | Museu de Manaus' } },
  { path: '/prefeitos', component: Prefeitos, meta: { title: 'Sala dos Prefeitos | Museu de Manaus' } },

  // Subpáginas
  { path: '/videos', component: Videos, meta: { title: 'Vídeos | Museu de Manaus' } },
  { path: '/galeria', component: Galeria, meta: { title: 'Galeria | Museu de Manaus' } },
  { path: '/galeria/:id', component: DetalheGaleria, meta: { title: 'Galeria | Museu de Manaus' } },
  { path: '/linhatempo', component: LinhaTempo, meta: { title: 'Linha do Tempo | Museu de Manaus' } },
  { path: '/prefeitos/:id', component: PrefeitosDetalhes, meta: { title: 'Sala dos Prefeitos | Museu de Manaus' } },

  // 404
  { path: '/:pathMatch(.*)*', component: NotFound, meta: { title: 'Página não encontrada | Museu de Manaus' } }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0, behavior: 'smooth' }
  }
})

// 🔐 Proteção + título
router.beforeEach(async (to) => {
  if (to.meta.title) {
    document.title = to.meta.title
  }

  // Firebase só é carregado quando a rota exige login
  if (to.meta.requiresAuth) {
    const { auth } = await import('../services/firebase')
    await auth.authStateReady()
    if (!auth.currentUser) return '/login'
  }
})

export default router
