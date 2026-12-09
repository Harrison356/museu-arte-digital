// 🔥 BASE DE RESPOSTAS DO CHATBOT
//
// Edite este arquivo livremente para ajustar as respostas do assistente
// virtual às informações reais do Museu da Cidade de Manaus.
//
// ─────────────────────────────────────────────────────────────────────────
// ✏️ 1) DADOS DO MUSEU — PREENCHA AQUI
// ─────────────────────────────────────────────────────────────────────────
// Os campos vazios ('') fazem o assistente responder de forma honesta
// ("essa informação não está confirmada, fale com a recepção…").
// Assim que você preencher, a resposta passa a usar o dado real
// automaticamente — em português e em inglês.

export const INFO = {
  // Contato (aparece em várias respostas)
  telefone: '',   // ex: '(92) 3000-0000'
  email: '',      // ex: 'contato@museu.manaus.am.gov.br'
  whatsapp: '',   // ex: '(92) 90000-0000'

  // Horário normal de funcionamento
  horario: {
    pt: 'de terça a domingo, das 9h às 17h. Às segundas-feiras o museu não abre',
    en: 'Tuesday to Sunday, from 9 a.m. to 5 p.m. The museum is closed on Mondays'
  },

  // Os campos abaixo, se preenchidos, substituem a resposta padrão do tema.
  // Use { pt: '...', en: '...' }.
  feriados: null,        // funcionamento em feriados, Natal, Ano Novo
  estacionamento: null,
  acessibilidade: null,  // rampas, elevador, cadeira de rodas
  libras: null,          // Libras, audioguia, audiodescrição
  fotos: null,           // pode fotografar? com flash?
  cafeteria: null,
  guardaVolumes: null,
  animais: null,
  duracao: null,         // tempo médio de visita
  tamanhoGrupo: null,    // limite de pessoas por grupo agendado
  temporarias: null,     // exposições temporárias em cartaz
  historiaPredio: null,  // ano de construção, arquiteto, usos do prédio
  visitantes: null       // número de visitantes
}

// Monta a frase de contato a partir dos dados acima
function contato(l) {
  const partes = []
  if (INFO.telefone) partes.push((l === 'pt' ? 'telefone ' : 'phone ') + INFO.telefone)
  if (INFO.whatsapp) partes.push('WhatsApp ' + INFO.whatsapp)
  if (INFO.email) partes.push('e-mail ' + INFO.email)

  if (partes.length) {
    return l === 'pt'
      ? `Fale com o museu: ${partes.join(' · ')}.`
      : `Contact the museum: ${partes.join(' · ')}.`
  }
  return l === 'pt'
    ? 'Para confirmar, fale com a recepção do museu.'
    : 'Please check with the museum reception.'
}

// Usa o dado do INFO se existir; senão, a resposta padrão
const ou = (campo, padrao) => ({
  pt: INFO[campo]?.pt || padrao.pt,
  en: INFO[campo]?.en || padrao.en
})

// ─────────────────────────────────────────────────────────────────────────
// 2) TEMAS
// ─────────────────────────────────────────────────────────────────────────
// Cada tema tem:
//  - chaves:   palavras ou expressões (em português e inglês). A busca
//              compara PALAVRAS INTEIRAS, ignora acentos e maiúsculas.
//              Termine com * para aceitar variações: 'exposic*' pega
//              "exposição", "exposições"…
//  - peso:     quanto maior, mais prioridade o tema tem quando a pergunta
//              combina com mais de um (temas específicos > temas gerais).
//  - resposta: { pt, en }
//  - link:     (opcional) botão que leva à página do site

export const respostasChatbot = [
  // ── Saudações e cortesia (peso baixo: só respondem se não houver outro assunto)
  {
    peso: 0.2,
    chaves: ['oi', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'eae', 'e ai', 'hello', 'hi', 'hey', 'good morning', 'good afternoon', 'good evening'],
    resposta: {
      pt: 'Olá! 👋 Sou o assistente virtual do Museu da Cidade de Manaus. Posso ajudar com horários, localização, exposições, ingressos, acessibilidade e agendamento de visitas. Como posso te ajudar?',
      en: 'Hello! 👋 I am the virtual assistant of the Manaus City Museum. I can help with opening hours, location, exhibitions, tickets, accessibility and booking a visit. How can I help you?'
    }
  },
  {
    peso: 0.3,
    chaves: ['obrigad*', 'valeu', 'agradeco', 'agradecid*', 'thanks', 'thank you', 'thx'],
    resposta: {
      pt: 'Por nada! 😊 Se precisar de mais alguma informação sobre o museu, é só perguntar.',
      en: 'You are welcome! 😊 If you need anything else about the museum, just ask.'
    }
  },
  {
    peso: 0.3,
    chaves: ['tchau', 'ate mais', 'ate logo', 'flw', 'bye', 'goodbye', 'see you'],
    resposta: {
      pt: 'Até mais! Esperamos sua visita ao Museu da Cidade de Manaus. 👋',
      en: 'See you! We look forward to your visit to the Manaus City Museum. 👋'
    }
  },

  // ── Funcionamento
  {
    chaves: ['horario*', 'funciona*', 'aberto', 'fechado', 'abre', 'fecha', 'que horas', 'opening hours', 'hours', 'open', 'opening', 'close', 'closed', 'closing'],
    resposta: {
      pt: `O museu funciona ${INFO.horario.pt}. ${contato('pt')}`,
      en: `The museum is open ${INFO.horario.en}. ${contato('en')}`
    }
  },
  {
    peso: 2,
    chaves: ['feriado*', 'natal', 'ano novo', 'reveillon', 'carnaval', 'semana santa', 'pascoa', 'holiday*', 'christmas', 'new year', 'new years', 'easter', 'carnival'],
    resposta: ou('feriados', {
      pt: `Em feriados (como Natal, Ano Novo e Carnaval) o funcionamento pode ser diferente do horário normal (${INFO.horario.pt}), e o site ainda não tem a programação desses dias. ${contato('pt')}`,
      en: `On public holidays (such as Christmas, New Year and Carnival) the schedule may differ from the regular hours (${INFO.horario.en}), and the holiday schedule is not on the website yet. ${contato('en')}`
    })
  },
  {
    peso: 2,
    chaves: ['quanto tempo', 'duracao', 'dura', 'demora', 'tempo de visita', 'how long', 'duration'],
    resposta: ou('duracao', {
      pt: 'Não há uma duração oficial: cada visitante percorre as salas no seu ritmo. Como referência, os grupos agendados são recebidos às 8h, 10h e 14h. Se quiser aproveitar as instalações interativas (projeções, realidade virtual), reserve um tempo a mais.',
      en: 'There is no official duration: each visitor explores the rooms at their own pace. As a reference, booked groups are received at 8 a.m., 10 a.m. and 2 p.m. If you want to enjoy the interactive installations (projections, virtual reality), allow some extra time.'
    })
  },

  // ── Localização e transporte
  {
    chaves: ['onde fica', 'onde', 'endereco', 'localizacao', 'localiza*', 'mapa', 'where', 'address', 'location', 'located', 'map'],
    resposta: {
      pt: 'Estamos no Paço da Liberdade, na Praça Dom Pedro II, Centro Histórico de Manaus - Amazonas, próximo ao Rio Negro. O mapa completo está na página "Sobre".',
      en: 'We are at the Paço da Liberdade, Praça Dom Pedro II, Historic Center of Manaus - Amazonas, near the Rio Negro. The full map is on the "About" page.'
    },
    link: { rota: '/sobre', pt: 'Ver mapa', en: 'See map' }
  },
  {
    peso: 2,
    chaves: ['onibus', 'transporte', 'como chegar', 'chegar', 'uber', 'taxi', 'bus', 'get there', 'how to get', 'public transport', 'transport'],
    resposta: {
      pt: 'O museu fica no Centro Histórico (Praça Dom Pedro II), região atendida por várias linhas de ônibus que vão ao Centro. Para ver a melhor linha a partir de onde você está, abra a rota no Google Maps pelo link abaixo e escolha "transporte público". De táxi ou aplicativo, use o destino "Paço da Liberdade".',
      en: 'The museum is in the Historic Center (Praça Dom Pedro II), an area served by many bus lines going downtown. To find the best route from where you are, open the link below in Google Maps and choose "public transport". By taxi or ride app, use "Paço da Liberdade" as the destination.'
    },
    link: {
      externo: 'https://www.google.com/maps/dir/?api=1&destination=Pa%C3%A7o+da+Liberdade+Manaus&travelmode=transit',
      pt: 'Abrir rota no Google Maps',
      en: 'Open route in Google Maps'
    }
  },
  {
    peso: 2,
    chaves: ['estacionamento', 'estacionar', 'carro', 'vaga*', 'parking', 'park', 'car'],
    resposta: ou('estacionamento', {
      pt: `O site ainda não tem informações sobre estacionamento no museu. Por ficar no Centro Histórico, as vagas na região podem ser limitadas. ${contato('pt')}`,
      en: `The website does not have parking information yet. Since the museum is in the Historic Center, parking nearby may be limited. ${contato('en')}`
    })
  },

  // ── Ingressos e agendamento
  {
    chaves: ['ingresso*', 'entrada', 'preco', 'quanto custa', 'custa', 'valor', 'gratuit*', 'gratis', 'pagar', 'pago', 'ticket*', 'price', 'cost', 'free', 'fee', 'how much', 'admission'],
    resposta: {
      pt: 'A entrada é gratuita. Para grupos escolares e institucionais, recomendamos fazer o agendamento prévio pela página "Agendamento".',
      en: 'Admission is free. For school and institutional groups, we recommend booking in advance on the "Booking" page.'
    },
    link: { rota: '/agendamento', pt: 'Agendar visita', en: 'Book a visit' }
  },
  {
    chaves: ['agendar', 'agendamento', 'agenda', 'marcar', 'reservar', 'reserva', 'visita escolar', 'grupo', 'escola', 'book', 'booking', 'schedule', 'reservation', 'school'],
    resposta: {
      pt: 'Para agendar, acesse a página "Agendamento" e preencha o formulário com os dados da instituição, quantidade de alunos e professores, data, horário (8h, 10h ou 14h) e tipo de visita: Visita Guiada, Visita Livre ou Oficina Educativa. A solicitação fica como "pendente" até o museu confirmar.',
      en: 'To book, go to the "Booking" page and fill in the form with your institution\'s details, number of students and teachers, date, time (8 a.m., 10 a.m. or 2 p.m.) and type of visit: Guided Visit, Free Visit or Educational Workshop. The request stays "pending" until the museum confirms it.'
    },
    link: { rota: '/agendamento', pt: 'Ir para Agendamento', en: 'Go to Booking' }
  },
  {
    peso: 3,
    chaves: ['cancelar', 'cancelamento', 'desmarcar', 'remarcar', 'reagendar', 'mudar a data', 'alterar', 'trocar a data', 'mudar o horario', 'cancel', 'cancellation', 'reschedule', 'change my booking', 'change the date'],
    resposta: {
      pt: `Ainda não é possível cancelar ou remarcar pelo site. Para isso, fale com o museu informando o nome da instituição, a data e o horário do agendamento. ${INFO.telefone || INFO.email || INFO.whatsapp ? contato('pt') : 'Procure a recepção do museu.'} Por favor, não envie um novo pedido sem cancelar o anterior, para não ocupar duas datas.`,
      en: `It is not yet possible to cancel or reschedule on the website. Please contact the museum with your institution\'s name and the booking date and time. ${INFO.telefone || INFO.email || INFO.whatsapp ? contato('en') : 'Please contact the museum reception.'} Please do not send a new request without cancelling the previous one, so that two dates are not blocked.`
    }
  },
  {
    peso: 2,
    chaves: ['tamanho do grupo', 'quantos alunos', 'quantas pessoas', 'limite', 'maximo', 'capacidade', 'group size', 'how many people', 'how many students', 'maximum'],
    resposta: ou('tamanhoGrupo', {
      pt: `No formulário de agendamento você informa a quantidade de alunos e de professores. O site ainda não informa um limite máximo por grupo. ${contato('pt')}`,
      en: `In the booking form you enter the number of students and teachers. The website does not state a maximum group size yet. ${contato('en')}`
    }),
    link: { rota: '/agendamento', pt: 'Ir para Agendamento', en: 'Go to Booking' }
  },
  {
    peso: 2,
    chaves: ['guiada', 'guia', 'monitor*', 'mediador*', 'mediacao', 'guided', 'guide', 'tour'],
    resposta: {
      pt: 'Sim! Ao agendar, você pode escolher entre três tipos de visita: Visita Guiada, Visita Livre ou Oficina Educativa. Escolha a opção no formulário da página "Agendamento".',
      en: 'Yes! When booking, you can choose between three types of visit: Guided Visit, Free Visit or Educational Workshop. Choose the option in the form on the "Booking" page.'
    },
    link: { rota: '/agendamento', pt: 'Agendar visita guiada', en: 'Book a guided visit' }
  },
  {
    peso: 2,
    chaves: ['crianca*', 'infantil', 'filho*', 'kids', 'kid', 'children', 'child', 'oficina*', 'workshop*', 'educativ*', 'atividade*', 'activities', 'activity'],
    resposta: {
      pt: 'O museu é bastante interativo, o que agrada muito as crianças: há projeções sobre a água acionadas pelo toque (Afluentes dos Rios), troncos de árvore interativos (Anéis de Crescimento), realidade virtual (Arqueologia) e uma simulação de chuva e nuvens (Rios Voadores). Para escolas, também é possível agendar uma Oficina Educativa.',
      en: 'The museum is very interactive, which children love: touch-activated projections on water (Tributary Rivers), interactive tree trunks (Growth Rings), virtual reality (Archaeology) and a rain and cloud simulation (Flying Rivers). Schools can also book an Educational Workshop.'
    },
    link: { rota: '/agendamento', pt: 'Agendar Oficina Educativa', en: 'Book a workshop' }
  },

  // ── Contato
  {
    chaves: ['contato', 'telefone', 'email', 'e mail', 'whatsapp', 'zap', 'ligar', 'falar com', 'atendimento', 'contact', 'phone', 'call', 'telephone'],
    resposta: {
      pt: INFO.telefone || INFO.email || INFO.whatsapp
        ? contato('pt')
        : 'O telefone e o e-mail do museu ainda não estão publicados no site. Você pode falar com a recepção pessoalmente ou, se for um pedido de visita, usar o campo "Observações" do formulário de Agendamento.',
      en: INFO.telefone || INFO.email || INFO.whatsapp
        ? contato('en')
        : 'The museum\'s phone number and e-mail are not published on the website yet. You can speak to the reception in person or, for a visit request, use the "Notes" field in the Booking form.'
    }
  },

  // ── Serviços e regras
  {
    peso: 2,
    chaves: ['acessib*', 'cadeirante*', 'cadeira de rodas', 'rampa*', 'elevador*', 'deficien*', 'pcd', 'mobilidade', 'wheelchair', 'accessib*', 'disabled', 'disability', 'elevator', 'ramp*'],
    resposta: ou('acessibilidade', {
      pt: `O site ainda não tem informações detalhadas sobre acessibilidade física (rampas, elevador, cadeira de rodas). Para garantir a melhor recepção, avise sobre a necessidade no campo "Observações" ao agendar. ${contato('pt')}`,
      en: `The website does not have detailed information on physical accessibility (ramps, elevator, wheelchairs) yet. To ensure the best welcome, mention your needs in the "Notes" field when booking. ${contato('en')}`
    }),
    link: { rota: '/agendamento', pt: 'Ir para Agendamento', en: 'Go to Booking' }
  },
  {
    peso: 3,
    chaves: ['libras', 'surdo*', 'interprete', 'audioguia', 'audio guia', 'audiodescri*', 'braille', 'cego*', 'sign language', 'deaf', 'audio guide', 'audioguide', 'blind'],
    resposta: ou('libras', {
      pt: `O site ainda não informa se há intérprete de Libras, audioguia ou audiodescrição. Se precisar desses recursos, informe no campo "Observações" ao agendar, para o museu se preparar. ${contato('pt')}`,
      en: `The website does not yet say whether sign language interpreters, audio guides or audio description are available. If you need them, mention it in the "Notes" field when booking so the museum can prepare. ${contato('en')}`
    }),
    link: { rota: '/agendamento', pt: 'Ir para Agendamento', en: 'Go to Booking' }
  },
  {
    peso: 2,
    chaves: ['foto*', 'fotograf*', 'filmar', 'filmagem', 'selfie', 'flash', 'photo*', 'picture*', 'camera'],
    resposta: ou('fotos', {
      pt: `As regras para fotos e filmagens ainda não estão publicadas no site. Na dúvida, evite usar flash e pergunte à equipe do museu na entrada. ${contato('pt')}`,
      en: `The rules for photos and filming are not published on the website yet. If in doubt, avoid using flash and ask the museum staff at the entrance. ${contato('en')}`
    })
  },
  {
    peso: 2,
    chaves: ['cafe', 'cafeteria', 'lanchonete', 'lanche', 'comer', 'comida', 'restaurante', 'food', 'eat', 'coffee', 'snack*', 'restaurant', 'cafe'],
    resposta: ou('cafeteria', {
      pt: `O site ainda não informa se há cafeteria ou lanchonete no museu. Como fica no Centro Histórico, há opções de alimentação nos arredores. ${contato('pt')}`,
      en: `The website does not yet say whether there is a café inside the museum. Since it is in the Historic Center, there are places to eat nearby. ${contato('en')}`
    })
  },
  {
    peso: 2,
    chaves: ['guarda volume*', 'guardavolume*', 'mochila*', 'bolsa*', 'armario*', 'bagagem', 'mala*', 'locker*', 'bag', 'bags', 'luggage', 'backpack*', 'cloakroom'],
    resposta: ou('guardaVolumes', {
      pt: `O site ainda não informa se há guarda-volumes. Se for com mochilas ou bolsas grandes, confirme antes. ${contato('pt')}`,
      en: `The website does not yet say whether there is a cloakroom or lockers. If you are bringing large bags, please check in advance. ${contato('en')}`
    })
  },
  {
    peso: 2,
    chaves: ['animal', 'animais', 'cachorro*', 'cao', 'caes', 'pet', 'pets', 'gato*', 'dog', 'dogs', 'cat', 'cats', 'cao guia'],
    resposta: ou('animais', {
      pt: `As regras sobre animais de estimação ainda não estão publicadas no site. Cães-guia costumam ter entrada garantida por lei; para outros animais, confirme antes. ${contato('pt')}`,
      en: `The rules on pets are not published on the website yet. Guide dogs are generally allowed by law; for other animals, please check in advance. ${contato('en')}`
    })
  },
  {
    peso: 2,
    chaves: ['quantos visitantes', 'numero de visitantes', 'publico', 'visitas por ano', 'visitantes por ano', 'how many visitors', 'number of visitors'],
    resposta: ou('visitantes', {
      pt: 'O museu ainda não divulga no site o número de visitantes. Se for para um trabalho ou pesquisa, solicite os dados diretamente ao museu.',
      en: 'The museum does not publish visitor numbers on the website yet. If you need them for a project or research, please request them directly from the museum.'
    })
  },

  // ── Exposições
  {
    peso: 3,
    chaves: ['temporari*', 'temporary', 'nova exposicao', 'novas exposicoes', 'em cartaz', 'current exhibition*', 'new exhibition*'],
    resposta: ou('temporarias', {
      pt: 'No momento, o site apresenta as exposições de longa duração do museu: Afluentes dos Rios, Casas - Cabeças, Banho de Origens, Sala dos Prefeitos, Anéis de Crescimento, Mercado, Rios Voadores e Arqueologia. Ainda não há informações sobre exposições temporárias aqui. Para saber se há alguma em cartaz, fale com a recepção.',
      en: 'At the moment, the website shows the museum\'s long-term exhibitions: Tributary Rivers, Houses - Heads, Bath of Origins, Mayors\' Room, Growth Rings, Market, Flying Rivers and Archaeology. There is no information on temporary exhibitions here yet. To find out if one is on, please ask the reception.'
    }),
    link: { rota: '/exhibitions', pt: 'Ver exposições', en: 'See exhibitions' }
  },
  {
    chaves: ['exposic*', 'expo', 'mostra*', 'o que tem', 'o que ver', 'atrac*', 'salas', 'sala', 'acervo', 'exhibit*', 'what to see', 'collection', 'rooms'],
    resposta: {
      pt: 'O museu tem oito espaços expositivos: Afluentes dos Rios (história de Manaus em projeções sobre a água), Casas - Cabeças e Banho de Origens (a diversidade cultural da cidade), Sala dos Prefeitos, Anéis de Crescimento (crescimento urbano e desmatamento), Mercado, Rios Voadores (clima da Amazônia) e Arqueologia (sítio arqueológico sob o prédio). Pergunte sobre qualquer uma para saber mais!',
      en: 'The museum has eight exhibition spaces: Tributary Rivers (the history of Manaus in projections on water), Houses - Heads and Bath of Origins (the city\'s cultural diversity), Mayors\' Room, Growth Rings (urban growth and deforestation), Market, Flying Rivers (Amazon climate) and Archaeology (archaeological site under the building). Ask about any of them to learn more!'
    },
    link: { rota: '/exhibitions', pt: 'Ver exposições', en: 'See exhibitions' }
  },
  {
    peso: 5,
    chaves: ['afluente*', 'linha do tempo', 'tributary', 'timeline'],
    resposta: {
      pt: 'Afluentes dos Rios conta a história de Manaus, desde os primeiros indícios de ocupação humana na região (há pelo menos 9.000 anos) até hoje. Um sistema de projeções interativas sobre a água, acionado pelo toque das mãos, revela imagens, vídeos e textos. A cidade nasceu no encontro de dois rios gigantes, o Negro e o Solimões.',
      en: 'Tributary Rivers tells the history of Manaus, from the first signs of human occupation in the region (at least 9,000 years ago) to the present day. An interactive projection system on water, activated by touch, reveals images, videos and texts. The city was born at the meeting of two giant rivers, the Negro and the Solimões.'
    },
    link: { rota: '/afluente', pt: 'Ver Afluentes dos Rios', en: 'See Tributary Rivers' }
  },
  {
    peso: 5,
    chaves: ['aneis', 'anel', 'aneis de crescimento', 'crescimento', 'desmatamento', 'growth rings', 'growth', 'deforestation'],
    resposta: {
      pt: 'Anéis de Crescimento mostra a relação entre o crescimento urbano de Manaus e o desmatamento, desde 1848, quando Manaus foi elevada à categoria de cidade, até hoje. Em dois troncos de árvore interativos, os anéis exibem mapas, imagens aéreas e de satélite em timelapse. Hoje Manaus tem mais de 2 milhões de habitantes.',
      en: 'Growth Rings shows the relationship between the urban growth of Manaus and deforestation, from 1848, when Manaus became a city, to the present day. On two interactive tree trunks, the rings display maps, aerial and satellite images in timelapse. Today Manaus has more than 2 million inhabitants.'
    },
    link: { rota: '/aneis', pt: 'Ver Anéis de Crescimento', en: 'See Growth Rings' }
  },
  {
    peso: 5,
    chaves: ['arqueolog*', 'urna*', 'paredao', 'sitio arqueologico', 'realidade virtual', 'indigena*', 'archaeolog*', 'archeolog*', 'urn', 'urns', 'virtual reality'],
    resposta: {
      pt: 'A sala de Arqueologia fica sobre um sítio arqueológico: sob o Paço da Liberdade e a Praça Dom Pedro II, escavações em 2003 encontraram urnas funerárias dos séculos VII a XII d.C. (cultura Paredão), e uma delas pode ser vista sob o piso. Um aplicativo de realidade virtual, guiado pelo arqueólogo Eduardo Góes Neves, leva o visitante a sítios arqueológicos da região de Manaus.',
      en: 'The Archaeology room sits on an archaeological site: under the Paço da Liberdade and Praça Dom Pedro II, excavations in 2003 found funerary urns from the 7th to 12th centuries AD (Paredão culture), and one of them can be seen under the floor. A virtual reality app, guided by archaeologist Eduardo Góes Neves, takes visitors to archaeological sites in the Manaus region.'
    },
    link: { rota: '/arqueologia', pt: 'Ver Arqueologia', en: 'See Archaeology' }
  },
  {
    peso: 5,
    chaves: ['banho de origens', 'banho', 'origens', 'depoimento*', 'bath of origins', 'bath'],
    resposta: {
      pt: 'Em Banho de Origens, depoimentos de oito moradores de Manaus, de origens diferentes, se misturam às águas do Rio Negro. Eles falam sobre suas raízes, suas experiências com a cidade e o grande rio que a rodeia.',
      en: 'In Bath of Origins, testimonies from eight Manaus residents of different backgrounds blend into the waters of the Rio Negro. They talk about their roots, their experiences with the city and the great river around it.'
    },
    link: { rota: '/banho', pt: 'Ver Banho de Origens', en: 'See Bath of Origins' }
  },
  {
    peso: 5,
    chaves: ['casas cabecas', 'cabecas', 'casas', 'imigrante*', 'imigracao', 'houses heads', 'houses', 'heads', 'immigrant*'],
    resposta: {
      pt: 'Casas - Cabeças mostra a diversidade cultural de Manaus, formada por povos indígenas e por imigrantes de todo o Brasil e do mundo, muitos chegados no período da borracha (a partir de 1870). Um aplicativo interativo leva o visitante para dentro das casas de moradores da cidade.',
      en: 'Houses - Heads shows the cultural diversity of Manaus, shaped by Indigenous peoples and immigrants from all over Brazil and the world, many of whom arrived during the rubber boom (from the 1870s). An interactive app takes visitors inside the homes of city residents.'
    },
    link: { rota: '/cabecas', pt: 'Ver Casas - Cabeças', en: 'See Houses - Heads' }
  },
  {
    peso: 5,
    chaves: ['rios voadores', 'voadores', 'clima', 'chuva*', 'nuvem', 'nuvens', 'flying rivers', 'flying', 'climate', 'rain'],
    resposta: {
      pt: 'Rios Voadores explica o papel da Amazônia no clima da Terra: os ciclos da água e do carbono e os "rios voadores", correntes de vapor que levam chuva para a América do Sul. Numa bancada com vidros interligados, o visitante vê a evaporação, a formação de nuvens e a chuva sobre maquetes de floresta, plantações e cidades.',
      en: 'Flying Rivers explains the Amazon\'s role in Earth\'s climate: the water and carbon cycles and the "flying rivers", streams of vapor that bring rain to South America. On a bench with interconnected glassware, visitors watch evaporation, cloud formation and rain over models of forest, farmland and cities.'
    },
    link: { rota: '/rios', pt: 'Ver Rios Voadores', en: 'See Flying Rivers' }
  },
  {
    peso: 5,
    chaves: ['prefeito*', 'sala dos prefeitos', 'mayor*', 'mayors room'],
    resposta: {
      pt: 'A Sala dos Prefeitos reúne a memória dos prefeitos que governaram Manaus, contando a história política da cidade. No site você encontra a lista completa e os detalhes de cada um.',
      en: 'The Mayors\' Room preserves the memory of the mayors who governed Manaus, telling the city\'s political history. On the website you can find the full list and details about each one.'
    },
    link: { rota: '/prefeitos', pt: 'Ver Sala dos Prefeitos', en: 'See Mayors\' Room' }
  },
  {
    peso: 5,
    chaves: ['mercado', 'market'],
    resposta: {
      pt: 'O espaço Mercado trata da cultura e do comércio tradicional de Manaus. Veja as fotos na página de Exposições.',
      en: 'The Market space is about the traditional culture and trade of Manaus. See the photos on the Exhibitions page.'
    },
    link: { rota: '/exhibitions', pt: 'Ver exposições', en: 'See exhibitions' }
  },

  // ── O museu e o prédio
  {
    peso: 2,
    chaves: ['historia', 'paco da liberdade', 'paco', 'predio', 'edificio', 'construid*', 'construcao', 'inaugura*', 'arquitet*', 'fundad*', 'fundacao', 'em que ano', 'antigo', 'history', 'building', 'built', 'architect*', 'founded', 'opened', 'inaugurated', 'what year'],
    resposta: ou('historiaPredio', {
      pt: 'O museu ocupa o Paço da Liberdade, prédio histórico na Praça Dom Pedro II, no Centro Histórico de Manaus. O prédio fica sobre um sítio arqueológico: escavações em 2003 encontraram ali urnas funerárias indígenas dos séculos VII a XII. O site ainda não traz o ano de construção e de inauguração nem o nome do arquiteto. Para esses detalhes, consulte a equipe do museu.',
      en: 'The museum is housed in the Paço da Liberdade, a historic building on Praça Dom Pedro II, in the Historic Center of Manaus. The building stands on an archaeological site: excavations in 2003 found Indigenous funerary urns from the 7th to 12th centuries there. The website does not yet include the year it was built or opened, or the architect\'s name. For those details, please ask the museum staff.'
    }),
    link: { rota: '/sobre', pt: 'Sobre o museu', en: 'About the museum' }
  },
  {
    chaves: ['museu', 'sobre o museu', 'o que e', 'quem somos', 'museum', 'about'],
    resposta: {
      pt: 'O Museu da Cidade de Manaus - Paço da Liberdade é um museu histórico, arqueológico e da cidade, no Centro Histórico de Manaus, perto do Rio Negro. Ele conta a história de Manaus com instalações interativas, da ocupação indígena há milhares de anos até hoje. A entrada é gratuita.',
      en: 'The Manaus City Museum - Paço da Liberdade is a historical, archaeological and city museum in the Historic Center of Manaus, near the Rio Negro. It tells the story of Manaus through interactive installations, from Indigenous occupation thousands of years ago to the present day. Admission is free.'
    },
    link: { rota: '/sobre', pt: 'Sobre o museu', en: 'About the museum' }
  }
]

// Resposta usada quando nenhuma palavra-chave é encontrada
export const respostaPadrao = {
  pt: 'Desculpe, ainda não sei responder isso. 🙏 Você pode perguntar sobre horários, feriados, localização, como chegar, ingressos, agendamento, exposições, acessibilidade ou serviços do museu.',
  en: 'Sorry, I don\'t know the answer to that yet. 🙏 You can ask about opening hours, holidays, location, how to get here, tickets, booking, exhibitions, accessibility or museum services.'
}

// Mensagem enviada automaticamente quando o chat é aberto pela primeira vez
export const mensagemBoasVindas = {
  pt: 'Olá! 👋 Sou o assistente virtual do Museu da Cidade de Manaus. Como posso te ajudar hoje?',
  en: 'Hello! 👋 I am the virtual assistant of the Manaus City Museum. How can I help you today?'
}

// Palavras típicas de cada idioma, usadas para descobrir em que língua
// o visitante escreveu (e responder na mesma língua)
export const palavrasIdioma = {
  en: ['what', 'whats', 'how', 'where', 'when', 'is', 'are', 'the', 'does', 'can', 'i', 'you', 'your', 'much', 'there', 'have', 'which', 'who', 'many', 'any', 'it', 'please', 'hello', 'hi', 'thanks', 'museum', 'open', 'ticket', 'tickets', 'hours', 'to', 'of', 'and', 'for', 'my', 'we'],
  pt: ['o', 'a', 'os', 'as', 'que', 'qual', 'quais', 'como', 'onde', 'quando', 'e', 'tem', 'posso', 'voces', 'de', 'da', 'das', 'dos', 'para', 'pra', 'ola', 'oi', 'obrigado', 'obrigada', 'quanto', 'museu', 'um', 'uma', 'no', 'na', 'com', 'meu', 'minha', 'nao', 'sim', 'ha']
}
