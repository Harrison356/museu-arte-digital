import { ref, watch } from "vue"

const CHAVE = "museu-tema"

function temaInicial() {
  try {
    const salvo = localStorage.getItem(CHAVE)
    if (salvo === "dark" || salvo === "light") return salvo
  } catch {}
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light"
}

// Estado global compartilhado por todo o site
export const tema = ref(temaInicial())

function aplicar(valor) {
  document.documentElement.classList.toggle("dark", valor === "dark")
}

aplicar(tema.value)

watch(tema, valor => {
  const html = document.documentElement
  html.classList.add("trocando-tema")
  aplicar(valor)
  setTimeout(() => html.classList.remove("trocando-tema"), 350)
  try { localStorage.setItem(CHAVE, valor) } catch {}
})

export function alternarTema() {
  tema.value = tema.value === "dark" ? "light" : "dark"
}
