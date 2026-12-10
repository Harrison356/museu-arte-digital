<template>
  <section class="agendamento">

    <h1>{{ textos[idioma].titulo }}</h1>

    <form @submit.prevent="enviarFormulario">

      <label class="campo">
        <span>{{ textos[idioma].instituicao }}</span>
        <input
          v-model="form.instituicao"
          type="text"
          autocomplete="organization"
          required
        />
      </label>

      <label class="campo">
        <span>CNPJ</span>
        <input
          :value="form.cnpj"
          @input="form.cnpj = mascaraCnpj($event.target.value); $event.target.value = form.cnpj"
          type="text"
          inputmode="numeric"
          placeholder="00.000.000/0000-00"
          maxlength="18"
          pattern="\d{2}\.\d{3}\.\d{3}/\d{4}-\d{2}"
          :title="textos[idioma].cnpjInvalido"
          required
        />
      </label>

      <label class="campo">
        <span>{{ textos[idioma].responsavel }}</span>
        <input
          v-model="form.responsavel"
          type="text"
          autocomplete="name"
          required
        />
      </label>

      <div class="linha-dupla">
        <label class="campo">
          <span>{{ textos[idioma].telefone }}</span>
          <input
            :value="form.telefone"
            @input="form.telefone = mascaraTelefone($event.target.value); $event.target.value = form.telefone"
            type="tel"
            inputmode="tel"
            autocomplete="tel"
            placeholder="(92) 90000-0000"
            maxlength="15"
            required
          />
        </label>

        <label class="campo">
          <span>Email</span>
          <input
            v-model="form.email"
            type="email"
            inputmode="email"
            autocomplete="email"
            required
          />
        </label>
      </div>

      <div class="linha-dupla">
        <label class="campo">
          <span>{{ textos[idioma].alunos }}</span>
          <input
            v-model="form.alunos"
            type="number"
            inputmode="numeric"
            min="0"
            max="999"
            required
          />
        </label>

        <label class="campo">
          <span>{{ textos[idioma].professores }}</span>
          <input
            v-model="form.professores"
            type="number"
            inputmode="numeric"
            min="0"
            max="999"
            required
          />
        </label>
      </div>

      <div class="linha-dupla">
        <label class="campo">
          <span>{{ textos[idioma].dataVisita }}</span>
          <input
            v-model="form.data"
            type="date"
            :min="dataMinima"
            :max="dataMaxima"
            :class="{ invalido: erroData }"
            required
          />
        </label>

        <label class="campo">
          <span>{{ textos[idioma].horarioVisita }}</span>
          <select v-model="form.horario" required>
            <option disabled value="">{{ textos[idioma].selecioneHorario }}</option>
            <option value="08:00">08:00</option>
            <option value="10:00">10:00</option>
            <option value="14:00">14:00</option>
          </select>
        </label>
      </div>

      <p v-if="erroData" class="erro-campo" role="alert">{{ erroData }}</p>

      <label class="campo">
        <span>{{ textos[idioma].tipoVisita }}</span>
        <select v-model="form.tipoVisita" required>
          <option disabled value="">{{ textos[idioma].selecione }}</option>
          <option value="Visita Guiada">{{ textos[idioma].visitaGuiada }}</option>
          <option value="Visita Livre">{{ textos[idioma].visitaLivre }}</option>
          <option value="Oficina Educativa">{{ textos[idioma].oficinaEducativa }}</option>
        </select>
      </label>

      <label class="campo">
        <span>{{ textos[idioma].observacoes }} <small>({{ textos[idioma].opcional }})</small></span>
        <textarea
          v-model="form.observacoes"
          :placeholder="textos[idioma].observacoesDica">
        </textarea>
      </label>

      <button type="submit" :disabled="loading">
        {{ loading ? textos[idioma].enviando : textos[idioma].enviarSolicitacao }}
      </button>

    </form>

    <p v-if="mensagem" class="mensagem">
      {{ mensagem }}
    </p>

    <!-- 🔥 LISTA DE AGENDAMENTOS -->
    <div class="lista-agendamentos">
      <h2>{{ textos[idioma].datasJaSolicitadas }}</h2>

      <div
        v-if="agendamentos.length === 0"
        class="vazio">
        {{ textos[idioma].nenhumAgendamento }}
      </div>

      <div 
        v-for="item in agendamentos" 
        :key="item.id"
        class="card-agendamento">

        <div>
          <strong>📅 {{ textos[idioma].data }}</strong>
          {{ formatarData(item.data) }}
        </div>

        <div>
          <strong>⏰ {{ textos[idioma].horario }}</strong>
          {{ item.horario }}
        </div>


        <div>
          <strong>{{ textos[idioma].status }}</strong>

          <span
            :class="[
              'status',
              item.status === 'confirmado'
                ? 'confirmado'
                : 'pendente'
            ]">

            {{ item.status === 'confirmado' ? textos[idioma].statusConfirmado : textos[idioma].statusPendente }}

          </span>
        </div>

      </div>
    </div>

  </section>
</template>

<script setup>
import { computed, reactive, ref, onMounted } from "vue"

import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  where,
  getDocs
} from "firebase/firestore"

import { db } from "../services/firebase"
import emailjs from "@emailjs/browser"
import { idioma } from "../composables/useIdioma"

const textos = {
  pt: {
    titulo: "Agendar Visita",
    instituicao: "Nome da Instituição",
    responsavel: "Responsável",
    telefone: "Telefone",
    alunos: "Qtd. de Alunos",
    professores: "Qtd. de Professores",
    selecioneHorario: "Selecione",
    selecione: "Selecione",
    dataVisita: "Data da visita",
    horarioVisita: "Horário",
    opcional: "opcional",
    observacoesDica: "Ex.: série dos alunos, necessidades de acessibilidade…",
    cnpjInvalido: "Digite os 14 números do CNPJ",
    dataPassada: "Escolha uma data a partir de amanhã.",
    dataSegunda: "O museu não abre às segundas-feiras. Escolha outra data.",
    tipoVisita: "Tipo de visita",
    visitaGuiada: "Visita Guiada",
    visitaLivre: "Visita Livre",
    oficinaEducativa: "Oficina Educativa",
    observacoes: "Observações",
    enviando: "Enviando...",
    enviarSolicitacao: "Enviar Solicitação",
    datasJaSolicitadas: "Últimos Agendamentos",
    nenhumAgendamento: "Nenhum agendamento encontrado.",
    data: "Data:",
    horario: "Horário:",
    status: "Status:",
    statusPendente: "Pendente",
    statusConfirmado: "Confirmado",
    conflito: "Data e horário já estão reservados.",
    sucesso: "Solicitação enviada com sucesso!",
    erro: "Erro ao enviar solicitação."
  },
  en: {
    titulo: "Schedule a Visit",
    instituicao: "Institution Name",
    responsavel: "Responsible Person",
    telefone: "Phone",
    alunos: "Number of Students",
    professores: "Number of Teachers",
    selecioneHorario: "Select",
    selecione: "Select",
    dataVisita: "Visit date",
    horarioVisita: "Time",
    opcional: "optional",
    observacoesDica: "E.g.: students' grade, accessibility needs…",
    cnpjInvalido: "Enter the 14 digits of the CNPJ",
    dataPassada: "Choose a date from tomorrow onwards.",
    dataSegunda: "The museum is closed on Mondays. Please choose another date.",
    tipoVisita: "Visit type",
    visitaGuiada: "Guided Visit",
    visitaLivre: "Free Visit",
    oficinaEducativa: "Educational Workshop",
    observacoes: "Notes",
    enviando: "Sending...",
    enviarSolicitacao: "Submit Request",
    datasJaSolicitadas: "Latest Bookings",
    nenhumAgendamento: "No appointments found.",
    data: "Date:",
    horario: "Time:",
    status: "Status:",
    statusPendente: "Pending",
    statusConfirmado: "Confirmed",
    conflito: "This date and time are already booked.",
    sucesso: "Request submitted successfully!",
    erro: "Error submitting request."
  }
}

const mensagem = ref("")
const loading = ref(false)
const agendamentos = ref([])

const form = reactive({
  instituicao: "",
  cnpj: "",
  responsavel: "",
  telefone: "",
  email: "",
  alunos: "",
  professores: "",
  data: "",
  horario: "",
  tipoVisita: "",
  observacoes: ""
})

// 📅 Datas permitidas: de amanhã até 1 ano à frente, sem segundas-feiras
function isoLocal(d) {
  const p = n => String(n).padStart(2, "0")
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

const amanha = new Date()
amanha.setDate(amanha.getDate() + 1)
const daquiUmAno = new Date()
daquiUmAno.setFullYear(daquiUmAno.getFullYear() + 1)

const dataMinima = isoLocal(amanha)
const dataMaxima = isoLocal(daquiUmAno)

const erroData = computed(() => {
  if (!form.data) return ""
  if (form.data < dataMinima) return textos[idioma.value].dataPassada
  const [a, m, d] = form.data.split("-").map(Number)
  if (new Date(a, m - 1, d).getDay() === 1) return textos[idioma.value].dataSegunda
  return ""
})

// ✏️ Máscaras (só números, formatados enquanto digita)
function mascaraCnpj(valor) {
  const n = valor.replace(/\D/g, "").slice(0, 14)
  return n
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2")
}

function mascaraTelefone(valor) {
  const n = valor.replace(/\D/g, "").slice(0, 11)
  if (n.length <= 2) return n.replace(/^(\d{1,2})/, "($1")
  if (n.length <= 6) return n.replace(/^(\d{2})(\d+)/, "($1) $2")
  if (n.length <= 10) return n.replace(/^(\d{2})(\d{4})(\d+)/, "($1) $2-$3")
  return n.replace(/^(\d{2})(\d{5})(\d+)/, "($1) $2-$3")
}

// Data no formato brasileiro para a lista
function formatarData(iso) {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso
  const [a, m, d] = iso.split("-")
  return `${d}/${m}/${a}`
}

async function carregarAgendamentos() {
  try {
    const snapshot = await getDocs(collection(db, "agendamentos"))

    // Mostra só os 3 pedidos mais recentes (pela data em que foram enviados)
    const criadoEm = item => item.createdAt?.toMillis?.() ?? 0

    agendamentos.value = snapshot.docs
      .map(doc => ({
        id: doc.id,
        ...doc.data()
      }))
      .sort((a, b) => criadoEm(b) - criadoEm(a))
      .slice(0, 3)

  } catch (error) {
    console.error("Erro ao carregar agendamentos:", error)
  }
}

async function verificarDisponibilidade() {

  const q = query(
    collection(db, "agendamentos"),
    where("data", "==", form.data),
    where("horario", "==", form.horario),
    where("status", "in", ["pendente", "confirmado"])
  )

  const snapshot = await getDocs(q)

  return snapshot.empty
}

async function enviarFormulario() {

  mensagem.value = ""

  // Não envia com data inválida (passada ou segunda-feira)
  if (erroData.value) return

  loading.value = true

  try {

    const disponivel = await verificarDisponibilidade()

    if (!disponivel) {
      mensagem.value = textos[idioma.value].conflito
      loading.value = false
      return
    }

    await addDoc(collection(db, "agendamentos"), {
      ...form,
      status: "pendente",
      createdAt: serverTimestamp()
    })

    // ✅ O agendamento já foi salvo: a partir daqui é sucesso,
    // mesmo que o e-mail de aviso falhe.
    const dadosEmail = {
      instituicao: form.instituicao,
      responsavel: form.responsavel,
      email: form.email,
      data: form.data,
      horario: form.horario,
      alunos: form.alunos
    }

    mensagem.value = textos[idioma.value].sucesso

    Object.keys(form).forEach(key => {
      form[key] = ""
    })

    try {
      await emailjs.send(
        "service_gp0sxwq",
        "template_t2fs9sd",
        dadosEmail,
        "oN2rgcDHercgp6D7g"
      )
    } catch (erroEmail) {
      console.error("Agendamento salvo, mas o e-mail não foi enviado:", erroEmail)
    }

    // 🔥 Atualiza lista
    await carregarAgendamentos()

  } catch (error) {

    console.error("Erro:", error)
    mensagem.value = textos[idioma.value].erro

  }

  loading.value = false
}

onMounted(() => {
  carregarAgendamentos()
})
</script>

<style scoped>

.agendamento {
  max-width: 850px;
  margin: 0 auto;
  padding: 40px 24px 80px;
}

/* TITULOS */

h1 {
  text-align: center;
  margin-bottom: 40px;
  font-size: 2.4rem;
  color: var(--fg-1e3a5f);
  font-weight: 700;
}

.lista-agendamentos h2 {
  font-size: 2rem;
  margin-bottom: 28px;
  color: var(--fg-1e3a5f);
}

/* FORM */

form {
  display: flex;
  flex-direction: column;
  gap: 18px;

  background: var(--bg-ffffff);
  padding: 40px;
  border-radius: 18px;

  box-shadow:
    0 4px 20px rgba(0,0,0,0.05);
}

/* INPUTS */

input,
select,
textarea {
  width: 100%;

  padding: 16px 18px;

  border-radius: 10px;
  border: 1px solid var(--bd-d6d6d6);

  font-size: 1rem;

  transition: 0.2s ease;
  background: var(--bg-fafafa);
}

input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: var(--bd-1e3a5f);
  background: var(--bg-ffffff);

  box-shadow:
    0 0 0 4px rgba(30,58,95,0.08);
}

/* TEXTAREA */

textarea {
  resize: vertical;
  min-height: 120px;
  line-height: 1.6;
}

/* Todos os campos usam a fonte do site (o textarea vinha em fonte monoespaçada) */
input,
select,
textarea {
  font-family: inherit;
  color: inherit;
}

/* RÓTULOS */
.campo {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.campo > span {
  font-size: 0.95rem;
  font-weight: 600;
}

.campo small {
  font-weight: 400;
  opacity: 0.7;
}

/* Dois campos lado a lado (empilha em telas pequenas) */
.linha-dupla {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

@media (max-width: 560px) {
  .linha-dupla {
    grid-template-columns: 1fr;
  }
}

/* iPhone: campo de data vazio fica sem altura e desalinhado */
input[type="date"] {
  min-height: 3.4rem;
  display: block;
}

@supports (-webkit-touch-callout: none) {
  input[type="date"] {
    -webkit-appearance: none;
    appearance: none;
    text-align: left;
  }
}

input.invalido {
  border-color: #b91c1c;
}

.erro-campo {
  margin-top: -8px;
  color: #b91c1c;
  font-size: 0.9rem;
  font-weight: 600;
}

:global(html.dark) .erro-campo {
  color: #f87171;
}

/* BOTÃO */

button {
  padding: 16px;

  background-color: var(--bg-1e3a5f);
  color: white;

  border: none;
  border-radius: 10px;

  cursor: pointer;

  font-size: 1rem;
  font-weight: 600;

  transition: 0.25s ease;
}

button:hover {
  transform: translateY(-2px);

  background: var(--bg-16314f);
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* MENSAGEM */

.mensagem {
  margin-top: 24px;
  text-align: center;
  font-weight: bold;
  font-size: 1rem;
}

/* LISTA */

.lista-agendamentos {
  margin-top: 70px;
}

/* CARD */

.card-agendamento {
  border: 1px solid var(--bd-e5e5e5);

  border-radius: 16px;

  padding: 24px;

  margin-bottom: 20px;

  background: var(--bg-ffffff);

  display: flex;
  flex-direction: column;

  gap: 12px;

  box-shadow:
    0 2px 10px rgba(0,0,0,0.04);
}

/* TEXTO DO CARD */

.card-agendamento div {
  font-size: 1rem;
  line-height: 1.7;
}

/* STATUS */

.status {
  padding: 6px 14px;
  border-radius: 999px;

  color: white;
  font-weight: 700;

  font-size: 0.9rem;
}

.confirmado {
  background: #15803d;
}

.pendente {
  background: #b45309;
}

/* VAZIO */

.vazio {
  text-align: center;
  color: var(--fg-777777);
  margin-top: 30px;
  font-size: 1rem;
}

/* RESPONSIVO */

@media (max-width: 768px) {

  .agendamento {
    padding: 30px 18px 60px;
  }

  form {
    padding: 24px;
  }

  h1 {
    font-size: 2rem;
  }

  .lista-agendamentos h2 {
    font-size: 1.6rem;
  }

}

</style>

