<template>
  <section class="admin">
    <h1>Painel de Agendamentos</h1>

    <!-- 📊 Estatísticas de visitação -->
    <div class="estatisticas">
      <div class="filtros">
        <label>
          Mês:
          <input type="month" v-model="mesSelecionado" />
        </label>
        <label class="check">
          <input type="checkbox" v-model="somenteConfirmados" />
          Somente confirmados
        </label>
      </div>

      <p class="aviso" v-if="resumoMes.instituicoes === 0">
        <template v-if="mesesComVisitas.length">
          Nenhuma visita {{ somenteConfirmados ? "confirmada" : "" }} com data neste mês.
          Os gráficos usam a <strong>data da visita</strong>. Meses com visitas:
          <button
            v-for="m in mesesComVisitas"
            :key="m.mes"
            class="link-mes"
            @click="mesSelecionado = m.mes"
          >{{ m.nome }} ({{ m.total }})</button>
        </template>
        <template v-else>
          Nenhuma visita {{ somenteConfirmados ? "confirmada" : "" }} encontrada.
        </template>
      </p>

      <div class="cards">
        <div class="card">
          <span class="card-titulo">Hoje · Instituições</span>
          <strong>{{ resumoHoje.instituicoes }}</strong>
        </div>
        <div class="card">
          <span class="card-titulo">Hoje · Visitantes</span>
          <strong>{{ resumoHoje.visitantes }}</strong>
        </div>
        <div class="card">
          <span class="card-titulo">{{ nomeMes }} · Instituições</span>
          <strong>{{ resumoMes.instituicoes }}</strong>
        </div>
        <div class="card">
          <span class="card-titulo">{{ nomeMes }} · Visitantes</span>
          <strong>{{ resumoMes.visitantes }}</strong>
          <small>{{ resumoMes.alunos }} alunos · {{ resumoMes.professores }} professores</small>
        </div>
      </div>

      <div class="graficos">
        <div v-for="g in graficos" :key="g.chave" class="grafico">
          <h2>{{ g.titulo }} por dia — {{ nomeMes }}</h2>
          <svg
            :viewBox="`0 0 ${G.largura} ${G.altura}`"
            class="grafico-svg"
            role="img"
            :aria-label="`${g.titulo} por dia em ${nomeMes}`"
            @mouseleave="tooltip = null"
          >
            <!-- grade -->
            <g v-for="t in g.ticks" :key="t">
              <line
                :x1="G.esq" :x2="G.largura - G.dir"
                :y1="escalaY(t, g.max)" :y2="escalaY(t, g.max)"
                class="grade"
              />
              <text :x="G.esq - 6" :y="escalaY(t, g.max) + 4" text-anchor="end" class="eixo">
                {{ t }}
              </text>
            </g>

            <!-- barras -->
            <g v-for="(d, i) in diasDoMes" :key="d.dia">
              <path
                v-if="d[g.chave] > 0"
                :d="barra(i, d[g.chave], g.max)"
                class="barra"
                :class="{ hoje: d.ehHoje }"
              />
              <!-- área de hover maior que a barra -->
              <rect
                :x="G.esq + i * larguraDia" :y="G.topo"
                :width="larguraDia" :height="G.altura - G.topo - G.base"
                fill="transparent"
                @mouseenter="tooltip = { grafico: g.chave, i, d }"
              />
              <text
                v-if="d.dia === 1 || d.dia % 5 === 0"
                :x="G.esq + (i + 0.5) * larguraDia"
                :y="G.altura - G.base + 16"
                text-anchor="middle" class="eixo"
              >{{ d.dia }}</text>
            </g>

            <line
              :x1="G.esq" :x2="G.largura - G.dir"
              :y1="G.altura - G.base" :y2="G.altura - G.base"
              class="base"
            />
          </svg>

          <div
            v-if="tooltip && tooltip.grafico === g.chave"
            class="tooltip"
            :style="{ left: `${((G.esq + (tooltip.i + 0.5) * larguraDia) / G.largura) * 100}%` }"
          >
            <strong>{{ formatarData(tooltip.d.data) }}</strong>
            <span>{{ tooltip.d.instituicoes }} instituição(ões)</span>
            <span>{{ tooltip.d.visitantes }} visitante(s)</span>
          </div>
        </div>
      </div>
    </div>

    <div class="tabela-wrapper">
      <table>
        <thead>
          <tr>
            <th>Instituição</th>
            <th>Data</th>
            <th>Horário</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>

        <tbody>
          <template v-for="item in agendamentos" :key="item.id">

            <!-- Linha principal -->
            <tr>
              <td>{{ item.instituicao }}</td>
              <td>{{ item.data }}</td>
              <td>{{ item.horario }}</td>
              <td>{{ item.status }}</td>
              <td class="acoes">
                <button
                  v-if="item.status !== 'confirmado'"
                  @click="confirmar(item.id)">
                  Confirmar
                </button>

                <button
                  @click="excluir(item.id)"
                  class="btn-excluir">
                  Excluir
                </button>

                <button @click="toggleDetalhes(item.id)">
                  {{ aberto === item.id ? "Fechar" : "Ver detalhes" }}
                </button>
              </td>
            </tr>

            <!-- Linha expandida -->
            <tr v-if="aberto === item.id">
              <td colspan="5" class="detalhes">
                <p><strong>CNPJ:</strong> {{ item.cnpj }}</p>
                <p><strong>Responsável:</strong> {{ item.responsavel }}</p>
                <p><strong>Telefone:</strong> {{ item.telefone }}</p>
                <p><strong>Email:</strong> {{ item.email }}</p>
                <p><strong>Alunos:</strong> {{ item.alunos }}</p>
                <p><strong>Professores:</strong> {{ item.professores }}</p>
                <p><strong>Tipo de visita:</strong> {{ item.tipoVisita }}</p>
                <p><strong>Observações:</strong> {{ item.observacoes }}</p>
              </td>
            </tr>

          </template>
        </tbody>
      </table>
    </div>
  </section>
</template>

<script setup>
import { computed, onMounted, ref } from "vue"
import { 
  collection, 
  getDocs, 
  updateDoc, 
  deleteDoc, 
  doc 
} from "firebase/firestore"

import { db } from "../services/firebase"

const agendamentos = ref([])
const aberto = ref(null)

// 📊 Estatísticas
function hojeISO() {
  const h = new Date()
  const p = n => String(n).padStart(2, "0")
  return `${h.getFullYear()}-${p(h.getMonth() + 1)}-${p(h.getDate())}`
}

const hoje = hojeISO()
const mesSelecionado = ref(hoje.slice(0, 7)) // "AAAA-MM"
const somenteConfirmados = ref(true)
const tooltip = ref(null)

// Dimensões do gráfico (unidades do viewBox)
const G = { largura: 720, altura: 220, esq: 36, dir: 8, topo: 12, base: 24 }

const nomeMes = computed(() => {
  const [a, m] = mesSelecionado.value.split("-").map(Number)
  if (!a || !m) return ""
  const nome = new Date(a, m - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
  return nome.charAt(0).toUpperCase() + nome.slice(1)
})

// Normaliza a data para "AAAA-MM-DD" (aceita também "DD/MM/AAAA")
function normalizarData(valor) {
  if (!valor) return ""
  const s = String(valor).trim()
  const br = s.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (br) return `${br[3]}-${br[2]}-${br[1]}`
  return s.slice(0, 10)
}

const agendamentosValidos = computed(() =>
  agendamentos.value
    .filter(a => {
      const status = String(a.status || "").toLowerCase().trim()
      return somenteConfirmados.value ? status === "confirmado" : status !== "cancelado"
    })
    .map(a => ({ ...a, data: normalizarData(a.data) }))
)

// Meses que possuem visitas (para orientar o administrador)
const mesesComVisitas = computed(() => {
  const contagem = {}
  agendamentosValidos.value.forEach(a => {
    const mes = a.data.slice(0, 7)
    if (mes) contagem[mes] = (contagem[mes] || 0) + 1
  })
  return Object.keys(contagem).sort().map(mes => {
    const [ano, m] = mes.split("-").map(Number)
    const nome = new Date(ano, m - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })
    return { mes, nome, total: contagem[mes] }
  })
})

function resumir(lista) {
  const alunos = lista.reduce((s, a) => s + (Number(a.alunos) || 0), 0)
  const professores = lista.reduce((s, a) => s + (Number(a.professores) || 0), 0)
  return { instituicoes: lista.length, alunos, professores, visitantes: alunos + professores }
}

const resumoHoje = computed(() =>
  resumir(agendamentosValidos.value.filter(a => a.data === hoje))
)

const resumoMes = computed(() =>
  resumir(agendamentosValidos.value.filter(a => a.data?.startsWith(mesSelecionado.value)))
)

const diasDoMes = computed(() => {
  const [a, m] = mesSelecionado.value.split("-").map(Number)
  if (!a || !m) return []
  const total = new Date(a, m, 0).getDate()
  return Array.from({ length: total }, (_, i) => {
    const data = `${mesSelecionado.value}-${String(i + 1).padStart(2, "0")}`
    const r = resumir(agendamentosValidos.value.filter(x => x.data === data))
    return { dia: i + 1, data, ehHoje: data === hoje, ...r }
  })
})

const larguraDia = computed(() =>
  diasDoMes.value.length ? (G.largura - G.esq - G.dir) / diasDoMes.value.length : 0
)

// Escala "redonda" e marcações do eixo Y
function gerarEixo(maxValor) {
  if (maxValor <= 0) return { max: 1, ticks: [0, 1] }
  const passoBruto = maxValor / 4
  const mag = 10 ** Math.floor(Math.log10(passoBruto))
  const passo = Math.max(1, [1, 2, 5, 10].map(f => f * mag).find(p => p >= passoBruto))
  const max = Math.ceil(maxValor / passo) * passo
  const ticks = []
  for (let t = 0; t <= max; t += passo) ticks.push(t)
  return { max, ticks }
}

const graficos = computed(() =>
  [
    { chave: "visitantes", titulo: "Visitantes" },
    { chave: "instituicoes", titulo: "Instituições" }
  ].map(g => ({ ...g, ...gerarEixo(Math.max(0, ...diasDoMes.value.map(d => d[g.chave]))) }))
)

function escalaY(v, max) {
  const alturaUtil = G.altura - G.topo - G.base
  return G.topo + alturaUtil * (1 - v / max)
}

// Barra com topo arredondado (4px) apoiada na base
function barra(i, valor, max) {
  const gap = 2
  const w = Math.max(1, larguraDia.value - gap)
  const x = G.esq + i * larguraDia.value + gap / 2
  const yBase = G.altura - G.base
  const y = escalaY(valor, max)
  const r = Math.min(4, w / 2, yBase - y)
  return `M${x},${yBase} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${yBase} Z`
}

function formatarData(iso) {
  const [a, m, d] = iso.split("-")
  return `${d}/${m}/${a}`
}

// 🔥 Carregar dados
async function carregarAgendamentos() {
  try {
    const snapshot = await getDocs(collection(db, "agendamentos"))

    agendamentos.value = snapshot.docs.map(d => ({
      id: d.id,
      ...d.data()
    }))
  } catch (error) {
    console.error("Erro ao carregar agendamentos:", error)
  }
}

// 🔥 Mostrar/ocultar detalhes
function toggleDetalhes(id) {
  aberto.value = aberto.value === id ? null : id
}

// 🔥 Confirmar
async function confirmar(id) {
  try {
    const refDoc = doc(db, "agendamentos", id)
    await updateDoc(refDoc, { status: "confirmado" })

    await carregarAgendamentos()
  } catch (error) {
    console.error("Erro ao confirmar:", error)
  }
}

// 🔥 Excluir
async function excluir(id) {
  const confirmarExclusao = confirm("Tem certeza que deseja excluir este agendamento?")
  if (!confirmarExclusao) return

  try {
    const refDoc = doc(db, "agendamentos", id)
    await deleteDoc(refDoc)

    await carregarAgendamentos()
  } catch (error) {
    console.error("Erro ao excluir:", error)
  }
}

onMounted(() => {
  carregarAgendamentos()
})
</script>

<style scoped>
.admin {
  padding: 2.5rem 2rem 3rem;
}

/* 📊 Estatísticas */
.estatisticas {
  margin: 1.5rem 0 2.5rem;
}

.filtros {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem 1.5rem;
  align-items: center;
  margin-bottom: 1rem;
}

.filtros label {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 14px;
}

.filtros input[type="month"] {
  padding: 5px 8px;
  border: 1px solid var(--bd-cccccc);
  border-radius: 4px;
}

.aviso {
  font-size: 14px;
  background: var(--bg-fef9c3);
  border-left: 4px solid #ca8a04;
  padding: 10px 12px;
  border-radius: 4px;
  margin: 0 0 1rem;
  line-height: 1.8;
}

.link-mes {
  background: var(--bg-1e3a5f);
  font-size: 13px;
  padding: 3px 10px;
  border-radius: 12px;
}

.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 12px;
  margin-bottom: 1.5rem;
}

.card {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 14px 16px;
  background: var(--bg-f3f4f6);
  border-left: 4px solid var(--bd-1e3a5f);
  border-radius: 6px;
}

.card-titulo {
  font-size: 13px;
  color: var(--fg-4b5563);
}

.card strong {
  font-size: 28px;
  color: var(--fg-111827);
  font-variant-numeric: tabular-nums;
}

.card small {
  font-size: 12px;
  color: var(--fg-6b7280);
}

.graficos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 20px;
}

.grafico {
  position: relative;
}

.grafico h2 {
  font-size: 15px;
  font-weight: 600;
  margin: 0 0 8px;
  color: var(--fg-111827);
}

.grafico-svg {
  width: 100%;
  height: auto;
  display: block;
}

.grade {
  stroke: var(--stroke-e5e7eb);
  stroke-width: 1;
}

.base {
  stroke: var(--stroke-9ca3af);
  stroke-width: 1;
}

.eixo {
  font-size: 11px;
  fill: var(--fill-6b7280);
  font-variant-numeric: tabular-nums;
}

.barra {
  fill: var(--fill-1e3a5f);
}

.barra.hoje {
  fill: var(--fill-3b6ea5);
}

.tooltip {
  position: absolute;
  top: 28px;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 6px 10px;
  background: var(--bg-111827);
  color: #fff;
  font-size: 12px;
  border-radius: 4px;
  pointer-events: none;
  white-space: nowrap;
  z-index: 2;
}

.tabela-wrapper {
  width: 100%;
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th, td {
  border: 1px solid var(--bd-cccccc);
  padding: 8px;
  text-align: center;
  white-space: nowrap;
}

.acoes {
  white-space: normal;
}

button {
  padding: 6px 12px;
  background: var(--bg-1e3a5f);
  color: white;
  border: none;
  cursor: pointer;
  margin: 2px;
}

.btn-excluir {
  background: #b91c1c;
}

/* 🔥 Detalhes expandido */
.detalhes {
  text-align: left;
  background: var(--bg-f3f4f6);
  padding: 15px;
  white-space: normal;
}

.detalhes p {
  margin: 5px 0;
}

/* MOBILE */
@media (max-width: 768px) {
  .admin {
    padding: 1.5rem 1rem 2rem;
  }

  h1 {
    font-size: 22px;
    text-align: center;
  }

  th, td {
    padding: 6px;
    font-size: 13px;
  }

  button {
    padding: 5px 9px;
    font-size: 12px;
  }
}
</style>