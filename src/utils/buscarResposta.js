// 🔎 Motor de busca do assistente virtual
// Compara palavras inteiras, pontua os temas e responde no idioma da pergunta.
import { respostasChatbot, respostaPadrao, palavrasIdioma } from '../data/chatbotRespostas.js'

// intervalo de marcas de acento combinadas (Unicode 768 a 879), usado para remover acentos após normalize('NFD')
const REGEX_ACENTOS = new RegExp('[' + String.fromCharCode(768) + '-' + String.fromCharCode(879) + ']', 'g')

function normalizar(texto) {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(REGEX_ACENTOS, '')
}

// Quebra o texto em palavras inteiras ("guarda-volumes" → ["guarda", "volumes"])
function palavras(texto) {
  return normalizar(texto).split(/[^a-z0-9*]+/).filter(Boolean)
}

// Compara uma palavra da pergunta com uma da chave ('exposic*' aceita prefixo)
function combina(palavraPergunta, palavraChave) {
  return palavraChave.endsWith('*')
    ? palavraPergunta.startsWith(palavraChave.slice(0, -1))
    : palavraPergunta === palavraChave
}

// A chave (uma ou mais palavras) aparece em sequência na pergunta?
function contemChave(tokens, chave) {
  const partes = palavras(chave)
  if (!partes.length) return false
  for (let i = 0; i + partes.length <= tokens.length; i++) {
    if (partes.every((p, j) => combina(tokens[i + j], p))) return true
  }
  return false
}

// Descobre o idioma da pergunta; em caso de empate usa o idioma do site
function detectarIdioma(tokens, idiomaSite) {
  const contar = lista => tokens.filter(t => lista.includes(t)).length
  const en = contar(palavrasIdioma.en)
  const pt = contar(palavrasIdioma.pt)
  if (en > pt) return 'en'
  if (pt > en) return 'pt'
  return idiomaSite
}

// Pontua todos os temas e escolhe o mais específico.
// Expressões com mais palavras valem mais; cada tema tem seu "peso".
export function buscarResposta(pergunta, idiomaSite = 'pt') {
  const tokens = palavras(pergunta)
  const lingua = detectarIdioma(tokens, idiomaSite)

  let melhor = null
  let melhorPontos = 0

  for (const tema of respostasChatbot) {
    const peso = tema.peso ?? 1
    let pontos = 0
    for (const chave of tema.chaves) {
      if (contemChave(tokens, chave)) pontos += palavras(chave).length * peso
    }
    if (pontos > melhorPontos) {
      melhor = tema
      melhorPontos = pontos
    }
  }

  if (!melhor) return { texto: respostaPadrao[lingua], link: null }

  return {
    texto: melhor.resposta[lingua],
    link: melhor.link
      ? { rota: melhor.link.rota, externo: melhor.link.externo, rotulo: melhor.link[lingua] }
      : null
  }
}
