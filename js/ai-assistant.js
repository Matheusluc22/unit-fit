/* ==========================================================================
   UNIFIT FITNESS SPECIALIST AI ENGINE v6.0
   Assistente Especialista em Musculação, Biomecânica, Fisiologia & Nutrição
   - Arquitetura modular de Base de Conhecimento (KNOWLEDGE_BASE)
   - Interpretação Semântica por Intenção, Grupo Muscular e Região Anatômica
   - Sistema de Contexto Multi-Turno com Preservação de Assunto
   - Camada Rígida de Validação Anti-Mismatch, Desambiguação e Limites Éticos
   - Integração com Perfil, Plano de Treino, Catálogo e Histórico Real do UniFit
   ========================================================================== */

(function () {
  "use strict";

  const KNOWLEDGE_BASE = [
    // ========================================================================
    // 1. PEITO (CHEST)
    // ========================================================================
    {
      id: "peito_geral",
      title: "Desenvolvimento Completo do Peitoral",
      category: "musculacao",
      muscleGroup: "peito",
      anatomicalRegion: "geral",
      intents: ["desenvolvimento", "exercicios", "execucao", "geral", "melhorar"],
      keywords: ["peito", "peitoral", "peitoral maior", "empurrar", "supino", "crucifixo", "peito definido", "ganhar peito"],
      phrases: ["como melhorar meu peito", "desenvolver o peito", "aumentar o peito", "treino de peito", "crescer o peito"],
      directAnswer: "Para desenvolver o peitoral com consistência, priorize **estabilidade escapular nos empurrões**, amplitude completa sob controle excêntrico e estímulo equilibrado nas porções clavicular (superior), esternocostal (média) e inferior.",
      technicalExplanation: "O peitoral maior realiza principalmente a adução horizontal e a flexão/extensão do úmero conforme o ângulo das fibras. Sem estabilizar as escápulas (leve retração e depressão), o deltoide anterior assume grande parte da tensão e reduz a eficiência mecânica sobre o peitoral.",
      musclesInvolved: [
        "Peitoral maior (porções clavicular, esternocostal e abdominal/inferior)",
        "Deltoide anterior (sinergista nos movimentos de empurrar)",
        "Tríceps braquial (extensão do cotovelo nos supinos e paralelas)",
        "Serrátil anterior e trapézio médio/inferior (estabilização escapular)"
      ],
      recommendedExercises: [
        "Supino reto (barra, halteres ou máquina articulada) — ênfase na porção esternocostal/média",
        "Supino inclinado (banco a 15°–30°) — ênfase na porção clavicular (superior)",
        "Crucifixo na máquina (Peck Deck) ou crossover — adução horizontal com tensão contínua",
        "Crossover na polia alta ou paralelas inclinadas — ênfase nas fibras inferiores"
      ],
      executionGuidelines: [
        "Antes de iniciar o supino, posicione os pés firmes no chão, retraia e abaixe suavemente as escápulas contra o banco.",
        "Mantenha os ombros encaixados (longe das orelhas) e os cotovelos a ~45°–60° em relação ao tronco, evitando abertura a 90°.",
        "Controle a fase excêntrica por 2–3 segundos até o alongamento confortável próximo ao esterno, sem perder tensão.",
        "Empurre de forma firme mantendo os punhos alinhados aos antebraços."
      ],
      commonMistakes: [
        "Usar carga excessiva quicando a barra no esterno ou encurtando a metade inferior da amplitude.",
        "Protrair os ombros no topo do movimento perdendo o encaixe escapular.",
        "Abrir demais os cotovelos (90°), sobrecarregando o manguito rotador."
      ],
      practicalTips: [
        "Distribua entre 10 e 18 séries semanais válidas para o peitoral (conforme nível e recuperação), divididas em 2 sessões na semana.",
        "Combine um padrão de empurrar (supino) com um padrão de adução (crucifixo/crossover) e aplique progressão dupla de carga/repetições."
      ],
      finalSummary: "Peitoral forte nasce de escápulas estáveis, controle da descida, amplitude real, seleção inteligente de ângulos e progressão consistente de cargas.",
      relatedIds: ["peito_superior", "peito_medio", "peito_inferior"]
    },
    {
      id: "peito_superior",
      title: "Porção Clavicular (Parte Superior do Peito)",
      category: "musculacao",
      muscleGroup: "peito",
      anatomicalRegion: "clavicular",
      intents: ["desenvolvimento", "exercicios", "execucao", "geral"],
      keywords: ["parte superior", "peito superior", "clavicular", "inclinado", "superior do peito", "peito de cima", "regiao superior do peito"],
      phrases: ["parte superior do peito", "porcao clavicular", "peitoral superior", "desenvolver a parte superior do peito", "supino inclinado"],
      directAnswer: "Para dar ênfase à **porção clavicular (superior) do peitoral**, utilize bancos com inclinação moderada entre **15° e 30°**, mantendo cotovelos a ~45° e direção do empurrão voltada para cima em arco suave.",
      technicalExplanation: "As fibras claviculares originam-se na metade medial da clavícula e atuam mais favoravelmente quando o úmero é flexionado e aduzido em planos levemente ascendentes (~15°–30°). Inclinações muito íngremes (>= 45°) transferem grande parte da carga para o deltoide anterior. Vale destacar que nenhum exercício isola 100% a porção clavicular: as fibras esternocostais e o ombro anterior continuam participando como sinergistas.",
      musclesInvolved: [
        "Peitoral maior — porção clavicular (foco principal)",
        "Peitoral maior — porção esternocostal (sinergista)",
        "Deltoide anterior (sinergista importante pela inclinação)",
        "Tríceps braquial (extensão de cotovelo)"
      ],
      recommendedExercises: [
        "Supino inclinado com halteres (banco 15°–30°)",
        "Supino inclinado na barra, Smith ou máquina articulada",
        "Crucifixo inclinado com halteres ou na polia baixa (trajetória diagonal ascendente)"
      ],
      executionGuidelines: [
        "Ajuste o banco entre 15° e 30°; evite 45°+ se o foco principal for peitoral e não ombros.",
        "Retraia e deprima as escápulas antes de descer o peso para evitar anteriorização dos ombros.",
        "Desça os halteres ou barra na direção da parte alta do esterno (abaixo da clavícula), com cotovelos em ~45°.",
        "Controle 2–3s na descida até sentir bom alongamento sem afundar demais os ombros."
      ],
      commonMistakes: [
        "Inclinar demais o banco (45°–60°), transformando o exercício em desenvolvimento de ombro.",
        "Descer os halteres na linha do abdômen/peito baixo em vez da linha clavicular.",
        "Bater os halteres no topo e relaxar a contração entre as repetições."
      ],
      practicalTips: [
        "Se a parte superior for prioridade no seu físico, posicione o supino inclinado como o **primeiro exercício do treino de peito**, quando o sistema nervoso e o glicogênio estão no auge.",
        "Progrida primeiro no número de repetições limpas (ex: 8 para 12) antes de subir 1–2 kg por halter."
      ],
      finalSummary: "Banco em 15°–30°, escápulas estáveis, cotovelos a 45° e prioridade logo no início do treino maximizam o estímulo na porção clavicular.",
      relatedIds: ["peito_geral", "peito_medio"]
    },
    {
      id: "peito_medio",
      title: "Porção Esternocostal (Região Média do Peito)",
      category: "musculacao",
      muscleGroup: "peito",
      anatomicalRegion: "esternal",
      intents: ["desenvolvimento", "exercicios", "execucao"],
      keywords: ["porcao esternocostal", "meio do peito", "regiao media do peito", "miolo do peito", "supino reto", "peck deck", "voador"],
      phrases: ["regiao media do peito", "porcao esternocostal", "meio do peitoral", "peitoral medio"],
      directAnswer: "A **porção esternocostal (região média)** responde melhor a movimentos horizontais perpendiculares ao tronco, como supinos retos e crucifixo na máquina/halteres com plena amplitude e adução controlada.",
      technicalExplanation: "A porção esternocostal compõe o maior volume do peitoral maior e suas fibras correm horizontalmente do esterno ao úmero. Movimentos de adução horizontal no plano transversal (banco plano) alinham perfeitamente a linha de tração dessas fibras, gerando alta tensão mecânica principalmente quando há bom alongamento na posição inicial.",
      musclesInvolved: [
        "Peitoral maior — porção esternocostal (principal)",
        "Peitoral maior — porção clavicular e abdominal (sinergistas)",
        "Deltoide anterior e tríceps braquial"
      ],
      recommendedExercises: [
        "Supino reto com barra ou halteres",
        "Supino reto na máquina articulada (ótimo para proximidade segura da falha)",
        "Peck Deck (voador na máquina) ou crucifixo reto na polia"
      ],
      executionGuidelines: [
        "No supino reto, mantenha 5 pontos de apoio (cabeça, escápulas, glúteos e os dois pés) e leve arco torácico natural.",
        "No Peck Deck, ajuste o banco para que os cotovelos fiquem ligeiramente abaixo da linha dos ombros e una os braços pensando em aproximar os bíceps, não apenas as mãos."
      ],
      commonMistakes: [
        "Deixar os ombros rolarem para frente no ponto final da adução.",
        "Dobrar excessivamente os cotovelos no crucifixo transformando-o em um supino curto."
      ],
      practicalTips: [
        "Combine um composto pesado (supino reto) com um exercício de tensão constante (Peck Deck) para estimular tanto alongamento quanto contração máxima."
      ],
      finalSummary: "Empurrões e aduções no plano horizontal, com punhos neutros e escápulas fixas, desenvolvem o centro e o volume geral do peitoral.",
      relatedIds: ["peito_geral", "peito_superior", "peito_inferior"]
    },
    {
      id: "peito_inferior",
      title: "Fibras Inferiores do Peitoral (Peito Inferior)",
      category: "musculacao",
      muscleGroup: "peito",
      anatomicalRegion: "inferior",
      intents: ["desenvolvimento", "exercicios", "execucao", "geral"],
      keywords: ["parte inferior", "peito inferior", "peito de baixo", "fibras inferiores", "declinado", "paralelas", "polia alta", "crossover alto"],
      phrases: ["parte inferior do peito", "parte de baixo do peito", "fibras inferiores do peitoral", "desenvolver a parte inferior do peito", "supino declinado"],
      directAnswer: "Para enfatizar as **fibras inferiores do peitoral**, utilize movimentos de empurrar em trajetória descendente ou oblíqua para baixo — como **supino declinado**, **paralelas com leve projeção do tronco à frente** e **crucifixo em polia alta**.",
      technicalExplanation: "As fibras inferiores (esternocostais baixas/abdominais) estendem o úmero a partir da flexão e o aduzem diagonalmente de cima para baixo e de fora para dentro. Exercícios em polia alta e paralelas com o tronco projetado à frente alinham a resistência exatamente nessa direção. Como em qualquer variação de peitoral, todo o peitoral maior participa, mas o torque relativo aumenta nas fibras inferiores.",
      musclesInvolved: [
        "Peitoral maior — fibras inferiores/esternocostais baixas (ênfase principal)",
        "Peitoral maior — região média",
        "Tríceps braquial e deltoide anterior (especialmente nas paralelas)"
      ],
      recommendedExercises: [
        "Supino declinado (barra, halteres ou máquina — declive suave de ~15°)",
        "Crucifixo / Crossover na polia alta (cabos trazidos na direção do umbigo/quadril)",
        "Paralelas (Dips) com leve projeção do tronco à frente (~20°–30°) e cotovelos levemente abertos"
      ],
      executionGuidelines: [
        "Mantenha as escápulas deprimidas (ombros baixos, longe das orelhas) em toda a execução.",
        "No crossover na polia alta, dê um passo à frente, incline levemente o tronco, traga os cabos em arco descendente até a frente do quadril inferior e controle o retorno.",
        "Nas paralelas, desça apenas até o braço ficar paralelo ao chão (ou pouco abaixo) para proteger a cápsula anterior do ombro."
      ],
      commonMistakes: [
        "Descer além da mobilidade do ombro nas paralelas, provocando dor anterior na articulação.",
        "Fechar os cotovelos totalmente rente ao tronco nas paralelas (isso transfere foco maior para o tríceps).",
        "Usar impulso de tronco no crossover de polia alta."
      ],
      practicalTips: [
        "Se sentir desconforto na cabeça em bancos muito declinados, prefira o **crossover em polia alta** ou **paralelas controladas**, que geram excelente alinhamento das fibras sem desconforto cefálico.",
        "Duas a quatro séries focadas em trajetória descendente já costumam complementar bem um plano completo de peito."
      ],
      finalSummary: "Trajetórias descendentes (declinado, polia alta, paralelas inclinadas) com ombros baixos e amplitude segura dão ótimo suporte à porção inferior do peitoral.",
      relatedIds: ["peito_geral", "peito_medio"]
    },

    // ========================================================================
    // 2. COSTAS & TRAPÉZIO (BACK) — LARGURA, ESPESSURA & LOMBAR SEPARADOS
    // ========================================================================
    {
      id: "costas_geral",
      title: "Desenvolvimento Completo das Costas",
      category: "musculacao",
      muscleGroup: "costas",
      anatomicalRegion: "geral",
      intents: ["desenvolvimento", "exercicios", "execucao", "geral"],
      keywords: ["costas", "dorsal", "costas completas", "melhorar costas", "treino de costas"],
      phrases: ["como melhorar minhas costas", "desenvolver as costas", "treino completo de costas"],
      directAnswer: "Um treino completo de costas combina **puxadas verticais** (para largura/latíssimo do dorso), **remadas horizontais** (para espessura/romboides/trapézio) e, quando adequado ao plano, trabalho de **estabilização e extensão da coluna** (eretores da espinha).",
      technicalExplanation: "As costas reúnem vários músculos com vetores distintos: o latíssimo do dorso e o redondo maior atuam principalmente na adução e extensão do ombro (puxadas verticais e remadas com cotovelos próximos ao tronco); trapézio médio/inferior e romboides retraem as escápulas (remadas horizontais); e os eretores da espinha sustentam e estendem a coluna vertebral.",
      musclesInvolved: [
        "Latíssimo do dorso e redondo maior",
        "Trapézio (superior, médio e inferior) e romboides",
        "Deltoide posterior (sinergista em puxadas e remadas)",
        "Eretor da espinha (estabilização em remadas livres e extensão lombar)",
        "Bíceps braquial, braquial e antebraços (flexores auxiliares)"
      ],
      recommendedExercises: [
        "Puxada aberta na polia alta (Lat Pulldown) ou Barra Fixa — largura",
        "Remada curvada, remada na máquina ou serrote unilateral — dorsal e espessura",
        "Remada baixa com triângulo ou pegada aberta — região média das costas",
        "Extensão de tronco no banco romano / prancha e bird-dog — fortalecimento lombar"
      ],
      executionGuidelines: [
        "Inicie cada repetição movimentando as escápulas (depressão nas puxadas verticais; retração controlada nas remadas) antes de dobrar os cotovelos.",
        "Visualize puxar pelos cotovelos em direção ao quadril ou costelas, evitando 'roubar' com balanço lombar e excesso de bíceps."
      ],
      commonMistakes: [
        "Encolher os ombros para as orelhas e puxar usando principalmente bíceps e trapézio superior.",
        "Encurtar a fase excêntrica sem permitir alongamento escapular controlado."
      ],
      practicalTips: [
        "Equilibre puxadas verticais e remadas horizontais na proporção aproximada de 1:1 ao longo da semana.",
        "Se a pegada falhar antes das costas em cargas altas, o uso pontual de straps nas séries principais pode ajudar."
      ],
      finalSummary: "Combine puxadas verticais para largura, remadas para espessura e estabilidade lombar com técnica escapular limpa.",
      relatedIds: ["costas_largura", "costas_espessura", "costas_lombar"]
    },
    {
      id: "costas_largura",
      title: "Largura das Costas (Latíssimo do Dorso & Redondo Maior)",
      category: "musculacao",
      muscleGroup: "costas",
      anatomicalRegion: "largura",
      intents: ["desenvolvimento", "exercicios", "execucao", "geral"],
      keywords: ["largura", "costas largas", "asa", "latissimo", "latissimo do dorso", "redondo maior", "puxada alta", "barra fixa", "pulldown", "formato em v"],
      phrases: ["aumentar a largura das costas", "largura das costas", "como abrir as costas", "desenvolver o latissimo", "costas em v"],
      directAnswer: "Para aumentar a **largura das costas**, o foco recai sobre o **latíssimo do dorso** e o **redondo maior** por meio de puxadas verticais e extensões de ombro em linha descendente, como **puxada alta na polia**, **barra fixa** e **pulldown com braços estendidos**.",
      technicalExplanation: "O latíssimo do dorso realiza adução do ombro (puxadas com pegada um pouco além da largura dos ombros no plano frontal) e extensão do ombro (puxadas com pegada neutra/pulldown com cotovelos próximos ao tronco). Quando você deprime as escápulas antes de puxar e permite alongamento completo no topo sem soltar o tronco, o latíssimo recebe máximo estímulo mecânico.",
      musclesInvolved: [
        "Latíssimo do dorso (foco principal na amplitude lateral / 'asa')",
        "Redondo maior (forte sinergista na adução superior do úmero)",
        "Trapézio inferior e romboides (depressão e rotação inferior escapular)",
        "Bíceps braquial e braquial (auxiliares)"
      ],
      recommendedExercises: [
        "Puxada alta na polia (pegada aberta pronada ou neutra média)",
        "Barra fixa (pronada ou neutra — ou assistida no graviton/elástico)",
        "Pulldown na polia alta com corda ou barra reta (foco em extensão de ombro)"
      ],
      executionGuidelines: [
        "No topo do movimento, permita que os braços estendam e as escápulas elevem levemente (sem perder controle postural).",
        "Inicie abaixando os ombros (depressão escapular) e só então puxe os cotovelos para baixo e ligeiramente à frente, em direção às costelas/quadril.",
        "Traga a barra à parte superior do peito (linha clavicular) mantendo o tronco quase vertical (leve inclinação de ~10°–15°)."
      ],
      commonMistakes: [
        "Inclinar o tronco para trás a 45° na puxada alta, transformando-a em uma remada horizontal.",
        "Puxar atrás da nuca (sobrecarga desnecessária na articulação do ombro e cervical).",
        "Usar pegada exageradamente aberta, o que reduz a amplitude útil de movimento."
      ],
      practicalTips: [
        "Pense em 'empurrar os cotovelos para o bolso da calça' em vez de puxar a barra com as mãos — isso ativa muito mais o latíssimo.",
        "Adicione uma variação de extensão sagital (pulldown na polia ou remada serrote justa ao quadril) para completar as fibras baixas do latíssimo."
      ],
      finalSummary: "Puxada alta, barra fixa e pulldown executados com depressão escapular, grande amplitude no topo e cotovelos direcionados para baixo constroem a largura dorsal.",
      relatedIds: ["costas_espessura", "costas_geral"]
    },
    {
      id: "costas_espessura",
      title: "Espessura e Região Média/Superior das Costas",
      category: "musculacao",
      muscleGroup: "costas",
      anatomicalRegion: "espessura",
      intents: ["desenvolvimento", "exercicios", "execucao", "geral"],
      keywords: ["espessura", "miolo das costas", "costas densas", "romboides", "trapezio medio", "remada curvada", "remada baixa", "remada unilateral", "serrote", "regiao media das costas"],
      phrases: ["espessura das costas", "miolo das costas", "desenvolver a espessura", "regiao media das costas", "regiao superior das costas"],
      directAnswer: "Para desenvolver a **espessura das costas** (região média e superior), priorize **remadas horizontais** com retração escapular completa e controlada — como **remada curvada**, **remada baixa** e **remada unilateral (serrote)**.",
      technicalExplanation: "Diferente das puxadas verticais (foco em largura), as remadas horizontais recrutam fortemente os **romboides** e as fibras médias e inferiores do **trapézio**, além do redondo maior, deltoide posterior e porções médias do latíssimo. O segredo biomecânico está em permitir a protração escapular controlada na ida (alongamento) e realizar a retração firme das escápulas na puxada (aproximação em direção à coluna).",
      musclesInvolved: [
        "Romboides maior e menor (retração escapular)",
        "Trapézio médio e inferior (estabilização e adução escapular)",
        "Latíssimo do dorso e redondo maior (extensão do ombro nas remadas mais baixas)",
        "Deltoide posterior e infraespinhal",
        "Eretor da espinha e core (sustentação isométrica em remadas livres)"
      ],
      recommendedExercises: [
        "Remada curvada com barra ou halteres (coluna neutra)",
        "Remada baixa na polia (triângulo ou pegada aberta pronada/neutra)",
        "Remada unilateral com halter (Serrote) ou remada apoiada no peito (Chest-Supported Row)"
      ],
      executionGuidelines: [
        "Mantenha a coluna neutra e o abdômen contraído (especialmente na remada curvada).",
        "Na fase excêntrica, deixe os ombros avançarem suavemente sem arredondar a coluna lombar.",
        "Na fase concêntrica, leve os cotovelos para trás retraindo as escápulas e segure 1 segundo antes de retornar devagar.",
        "Pegada mais aberta com cotovelos a ~45°–60° enfatiza mais trapézio médio/romboides/deltoide posterior; pegada neutra mais fechada junto ao corpo divide mais carga com o latíssimo."
      ],
      commonMistakes: [
        "Subir o tronco dando trancos lombares na remada curvada.",
        "Encolher os ombros em direção às orelhas durante a puxada.",
        "Puxar só com os braços mantendo as escápulas travadas e imóveis."
      ],
      practicalTips: [
        "Se a fadiga lombar limitar sua carga na remada curvada, alterne com **remada apoiada na máquina** ou **serrote** para extrair maior volume limpo dos romboides e trapézio.",
        "Inclua uma pausa isométrica curta no pico de contração das remadas em máquina/polia."
      ],
      finalSummary: "Remadas variadas com retração ativa das escápulas, zero impulso de tronco e controle excêntrico são a chave para densidade e espessura das costas.",
      relatedIds: ["costas_largura", "trapezio_geral", "costas_lombar"]
    },
    {
      id: "costas_lombar",
      title: "Região Lombar e Eretor da Espinha (Parte Baixa das Costas)",
      category: "musculacao",
      muscleGroup: "costas",
      anatomicalRegion: "lombar",
      intents: ["desenvolvimento", "exercicios", "execucao", "geral", "fortalecimento"],
      keywords: ["lombar", "parte baixa das costas", "parte inferior das costas", "eretor da espinha", "eretores", "banco romano", "hiperextensao", "bird dog", "estabilizacao lombar"],
      phrases: ["parte baixa das costas", "parte inferior das costas", "fortalecer a lombar", "melhorar a lombar", "eretor da espinha", "dores leves na lombar como fortalecer"],
      directAnswer: "A **parte baixa das costas (região lombar)** é formada pelos **eretores da espinha** e músculos estabilizadores profundos — **não deve ser confundida com a porção inferior do latíssimo do dorso**. Para fortalecê-la com segurança, combine **extensões de tronco controladas** e **exercícios isométricos de estabilização do core**.",
      technicalExplanation: "Os eretores da espinha (iliocostal, longuíssimo e espinhal) e os multífidos têm como função primária manter o alinhamento da coluna vertebral contra forças de flexão (resistência/anti-flexão) e realizar a extensão controlada do tronco. Exercícios de estabilização ensinam controle motor sem cisalhamento excessivo, enquanto extensões progressivas fortalecem a musculatura paravertebral de forma gradual.",
      musclesInvolved: [
        "Eretor da espinha (iliocostal, longuíssimo e espinhal — músculo principal da região lombar)",
        "Multífidos e quadrado lombar (estabilização segmentar da coluna)",
        "Glúteo máximo e isquiotibiais (sinergistas na extensão do quadril em banco romano)",
        "Transverso do abdômen (co-contração via bracing abdominal para proteção vertebral)"
      ],
      recommendedExercises: [
        "Extensão de tronco no banco romano a 45° (com peso corporal antes de adicionar anilhas)",
        "Perdigueiro (Bird-Dog) e Prancha frontal/lateral (estabilização sem carga axial)",
        "Ponte glútea / Elevação pélvica e Good Morning ou Stiff com carga moderada e técnica estrita"
      ],
      executionGuidelines: [
        "Antes de qualquer extensão ou remada livre, ative o *bracing* (contração firme em 360° do abdômen, como se fosse receber um leve impacto).",
        "No banco romano, ajuste o apoio abaixo da crista ilíaca para o movimento acontecer no quadril e na extensão controlada até alinhar o tronco com as pernas — **pare na linha neutra**, sem hiperestender para trás.",
        "No Bird-Dog, estenda braço e perna opostos mantendo pelve e lombar perfeitamente niveladas."
      ],
      commonMistakes: [
        "Hiperestender exageradamente a coluna lombar no topo do banco romano comprimindo as facetas vertebrais.",
        "Confundir treino de dorsal inferior (puxadas/remadas) com fortalecimento específico de eretores lombares.",
        "Progredir peso muito rápido antes de suportar 12–15 repetições limpas no próprio peso corporal."
      ],
      practicalTips: [
        "Trabalhe a lombar com **2 a 6 séries semanais diretas** se você já realiza agachamentos, remadas curvadas ou stiff (que já exigem forte trabalho isométrico dos eretores).",
        "Respeite a recuperação: eretores fatigados reduzem a segurança em agachamentos e remadas livres. Em caso de dor aguda ou irradiada para pernas, suspenda e procure avaliação médica."
      ],
      finalSummary: "Fortaleça os eretores da espinha com extensões de tronco até a linha neutra, estabilizações como Bird-Dog/prancha e progressão paciente sem hiperextensão.",
      relatedIds: ["abdomen_core_estabilizacao", "costas_espessura"]
    },
    {
      id: "trapezio_geral",
      title: "Trapézio (Fibras Superiores, Médias e Inferiores)",
      category: "musculacao",
      muscleGroup: "trapezio",
      anatomicalRegion: "geral",
      intents: ["desenvolvimento", "exercicios", "execucao"],
      keywords: ["trapezio", "encolhimento", "shrug", "trapezio superior", "trapezio inferior"],
      phrases: ["como melhorar o trapezio", "desenvolver o trapezio", "crescer o trapezio", "trabalhar trapezio"],
      directAnswer: "O **trapézio** possui três regiões com funções diferentes: **fibras superiores** (elevação escapular — encolhimentos), **fibras médias** (retração — remadas abertas) e **fibras inferiores** (depressão e rotação superior — face pull e elevação em Y).",
      technicalExplanation: "Focar apenas em encolhimentos desenvolve a parte alta do pescoço, mas um trapézio completo e funcional exige também retração horizontal (fibras médias) e controle de depressão escapular (fibras inferiores), fundamentais para a saúde dos ombros.",
      musclesInvolved: [
        "Trapézio superior, médio e inferior",
        "Levantador da escápula e romboides (sinergistas)",
        "Deltoide posterior (sinergista nas remadas altas e face pull)"
      ],
      recommendedExercises: [
        "Encolhimento com halteres ou barra (leve inclinação do tronco de ~10° acompanha melhor a linha das fibras superiores)",
        "Remada alta aberta / Face Pull com corda — trapézio médio/inferior e deltoide posterior",
        "Elevação em Y no banco inclinado (Y-Raise) — trapézio inferior"
      ],
      executionGuidelines: [
        "Nos encolhimentos, eleve os ombros em direção às orelhas em linha levemente para cima e para trás, pause 1s no topo e desça alongando completamente.",
        "Evite fazer círculos/rotações nos ombros durante o encolhimento — o risco de impacto subacromial aumenta sem benefício extra."
      ],
      commonMistakes: [
        "Girar os ombros em círculos durante o encolhimento.",
        "Usar peso excessivo realizando 'meias repetições' rápidas com flexão de cotovelos."
      ],
      practicalTips: [
        "Treine o trapézio junto com costas ou ombros e priorize controle no pico de contração."
      ],
      finalSummary: "Encolhimentos em linha reta sem rotação + remadas abertas/face pull desenvolvem as três porções do trapézio com saúde escapular.",
      relatedIds: ["costas_espessura", "ombros_posterior"]
    },

    // ========================================================================
    // 3. OMBROS (SHOULDERS)
    // ========================================================================
    {
      id: "ombros_geral",
      title: "Desenvolvimento Completo dos Três Feixes do Deltoide",
      category: "musculacao",
      muscleGroup: "ombros",
      anatomicalRegion: "geral",
      intents: ["desenvolvimento", "exercicios", "execucao", "geral"],
      keywords: ["ombro", "ombros", "deltoide", "tres feixes", "ombro completo", "manguito rotador", "desenvolvimento"],
      phrases: ["tres feixes do deltoide", "desenvolver os ombros", "como melhorar os ombros", "ombros completos"],
      directAnswer: "O ombro estético e saudável depende do equilíbrio entre os três feixes do **deltoide (anterior, lateral e posterior)** somado ao fortalecimento preventivo do **manguito rotador**.",
      technicalExplanation: "Na maioria das rotinas de musculação, o deltoide anterior recebe alto volume indireto nos supinos retos e inclinados, enquanto os feixes **lateral** (abdução do braço — largura visual dos ombros) e **posterior** (abdução horizontal/extensão — aspecto 3D e saúde postural) tendem a ficar subdesenvolvidos sem trabalho específico.",
      musclesInvolved: [
        "Deltoide anterior (flexão de ombro / empurrar acima da cabeça)",
        "Deltoide lateral/médio (abdução do ombro)",
        "Deltoide posterior (abdução horizontal e rotação externa)",
        "Manguito rotador (supraespinhal, infraespinhal, redondo menor e subescapular — estabilização articular)"
      ],
      recommendedExercises: [
        "Desenvolvimento com halteres ou máquina — força global e deltoide anterior/lateral",
        "Elevação lateral (halteres ou polia baixa) — foco na porção lateral",
        "Crucifixo invertido ou Face Pull — foco no deltoide posterior e manguito"
      ],
      executionGuidelines: [
        "No desenvolvimento, mantenha os cotovelos ~30° à frente do tronco (plano escapular) em vez de abertos a 90° em linha reta lateral.",
        "Controle a descida de qualquer elevação sem usar balanço lombar."
      ],
      commonMistakes: [
        "Fazer excesso de elevação frontal sendo que o deltoide anterior já trabalha em todo treino de peito.",
        "Negligenciar completamente o deltoide posterior e rotações externas."
      ],
      practicalTips: [
        "Dê maior prioridade de séries para **elevação lateral** e **posterior de ombro** dentro do seu volume semanal de deltoides (10–18 séries no total)."
      ],
      finalSummary: "Empurrar no plano escapular + alto foco nos feixes lateral e posterior + cuidado com o manguito garantem ombros largos e resistentes.",
      relatedIds: ["ombros_lateral", "ombros_posterior", "ombros_anterior_manguito"]
    },
    {
      id: "ombros_lateral",
      title: "Deltoide Lateral (Largura dos Ombros)",
      category: "musculacao",
      muscleGroup: "ombros",
      anatomicalRegion: "lateral",
      intents: ["desenvolvimento", "exercicios", "execucao", "geral"],
      keywords: ["deltoide lateral", "lateral do ombro", "lateral dos ombros", "ombro lateral", "elevacao lateral", "ombros mais largos"],
      phrases: ["lateral dos ombros", "deltoide lateral", "desenvolver o deltoide lateral", "crescer lateral do ombro", "como fazer elevacao lateral"],
      directAnswer: "Para desenvolver o **deltoide lateral**, o exercício-chave é a **elevação lateral** (com halteres ou polia) executada no **plano escapular (~30° à frente do corpo)**, subindo até a altura dos ombros sem impulso nem encolhimento de trapézio.",
      technicalExplanation: "O deltoide lateral é o principal abdutor do úmero entre ~15° e ~90°. Trabalhar no plano da escápula (braços ~20°–30° à frente da linha lateral pura) oferece alinhamento mais natural do tubérculo maior com o acrômio, reduzindo risco de impacto subacromial enquanto mantém excelente linha de tração sobre as fibras laterais.",
      musclesInvolved: [
        "Deltoide lateral / acromial (motor primário após os primeiros ~15°)",
        "Supraespinhal (inicia os primeiros graus de abdução e estabiliza a cabeça umeral)",
        "Trapézio superior e deltoide anterior/posterior (auxiliares de estabilização)"
      ],
      recommendedExercises: [
        "Elevação lateral com halteres (em pé ou sentado com leve inclinação)",
        "Elevação lateral unilateral na polia baixa (tensão constante desde a base do movimento)",
        "Elevação lateral na máquina dedicada"
      ],
      executionGuidelines: [
        "Mantenha o tronco firme, ombros relaxados para baixo e cotovelos com leve flexão fixa (~10°–20°).",
        "Eleve os braços lateralmente ~30° à frente do plano do corpo pensando em 'empurrar os halteres para longe das paredes', não para cima das orelhas.",
        "Pare quando os braços atingirem a horizontal (linha dos ombros) e desça em 2–3 segundos sem despencar."
      ],
      commonMistakes: [
        "Jogar o quadril/tronco para impulsionar halteres pesados demais.",
        "Rodar o polegar agressivamente para baixo ('despejar jarra'), o que aumenta risco de pinçamento no ombro.",
        "Subir os trapézios antes dos braços."
      ],
      practicalTips: [
        "O deltoide lateral recupera relativamente rápido e responde muito bem a faixas de **12 a 20 repetições** controladas com boa técnica.",
        "Alternar halteres e polia baixa entrega estímulo complementar: pico de tensão no topo (halteres) e no alongamento inicial (polia)."
      ],
      finalSummary: "Cargas moderadas, movimento fluido no plano escapular até a altura dos ombros e descida controlada geram máximo estímulo no deltoide lateral.",
      relatedIds: ["ombros_geral", "ombros_posterior"]
    },
    {
      id: "ombros_posterior",
      title: "Deltoide Posterior",
      category: "musculacao",
      muscleGroup: "ombros",
      anatomicalRegion: "posterior",
      intents: ["desenvolvimento", "exercicios", "execucao", "geral"],
      keywords: ["deltoide posterior", "posterior de ombro", "ombro posterior", "parte de tras do ombro", "crucifixo invertido", "face pull"],
      phrases: ["deltoide posterior", "posterior de ombro", "melhorar o deltoide posterior", "parte de tras do ombro"],
      directAnswer: "O **deltoide posterior** é estimulado pela **abdução horizontal e extensão do úmero**, com destaque para **crucifixo invertido (polia/máquina/halteres)** e **face pull**, mantendo o foco em mover o braço para trás sem juntar as escápulas cedo demais.",
      technicalExplanation: "Um erro clássico ao treinar o deltoide posterior é retrair fortemente as escápulas logo no início, transferindo quase todo o trabalho para romboides e trapézio médio. Mantendo as escápulas relativamente estáveis/protraídas no início e movendo o úmero em arco de fora para trás (~45° em relação ao tronco), o deltoide posterior realiza a maior parte do trabalho.",
      musclesInvolved: [
        "Deltoide posterior (foco principal)",
        "Infraespinhal e redondo menor (rotação externa e estabilização)",
        "Trapézio médio e romboides (sinergistas escapulares)"
      ],
      recommendedExercises: [
        "Crucifixo invertido no Peck Deck invertido ou na polia cruzada",
        "Crucifixo invertido inclinado com halteres",
        "Face Pull na polia alta com corda (puxando em direção à testa com rotação externa no final)"
      ],
      executionGuidelines: [
        "No Peck Deck invertido ou crucifixo inclinado, segure os pegadores em pegada neutra ou levemente pronada e leve os cotovelos para fora e para trás.",
        "Evite 'esmagar' as escápulas no meio das costas logo no início; foque na abertura dos braços até alinhar com o tronco.",
        "Controle a volta em 2–3 segundos mantendo tensão constante."
      ],
      commonMistakes: [
        "Transformar o exercício em uma remada fechada flexionando demais os cotovelos.",
        "Usar peso excessivo dando trancos lombares no crucifixo com halteres."
      ],
      practicalTips: [
        "Inclua 2 a 4 séries diretas ao final dos treinos de costas ou ombros, com repetições limpas entre 12 e 20."
      ],
      finalSummary: "Movimento amplo do úmero com cotovelos abertos, cargas moderadas e menor roubo escapular ativam com precisão o deltoide posterior.",
      relatedIds: ["ombros_geral", "costas_espessura"]
    },
    {
      id: "ombros_anterior_manguito",
      title: "Deltoide Anterior & Manguito Rotador",
      category: "musculacao",
      muscleGroup: "ombros",
      anatomicalRegion: "anterior_manguito",
      intents: ["desenvolvimento", "exercicios", "execucao", "prevencao"],
      keywords: ["deltoide anterior", "manguito rotador", "elevacao frontal", "rotacao externa", "estabilidade do ombro"],
      phrases: ["manguito rotador", "deltoide anterior", "como fortalecer o manguito", "frente do ombro"],
      directAnswer: "O **deltoide anterior** já recebe estímulo pesado em desenvolvimentos e supinos, enquanto o **manguito rotador** deve ser fortalecido com **rotações externas/internas leves e controladas** para estabilizar a cabeça do úmero.",
      technicalExplanation: "O manguito rotador (supraespinhal, infraespinhal, redondo menor e subescapular) centraliza a cabeça do úmero na cavidade glenoide durante qualquer exercício de peito, costas ou ombros. Sem força nos rotadores externos, ombros que fazem muitos supinos tendem a rolar para frente.",
      musclesInvolved: [
        "Deltoide anterior (flexão e empurrar vertical/inclinado)",
        "Supraespinhal, infraespinhal, redondo menor e subescapular (estabilidade dinâmica do ombro)"
      ],
      recommendedExercises: [
        "Desenvolvimento com halteres no plano escapular (deltoide anterior + lateral)",
        "Rotação externa na polia ou com elástico (cotovelo apoiado ao lado do tronco a 90°)",
        "Rotação externa em 90° de abdução ou Face Pull leve"
      ],
      executionGuidelines: [
        "Nas rotações externas, mantenha o cotovelo fixo junto à cintura (pode colocar uma toalha dobrada entre braço e tronco) e gire apenas o antebraço para fora sem mover tronco ou punho.",
        "Use carga leve: manguito rotador é músculo estabilizador de precisão, não de força bruta."
      ],
      commonMistakes: [
        "Fazer rotações externas com halteres em pé (a gravidade puxa para baixo, não contra a rotação externa — prefira polia horizontal, elástico ou deitado de lado!).",
        "Acumular excesso de elevações frontais após dias pesados de supino."
      ],
      practicalTips: [
        "2 séries rápidas de rotação externa (12–15 reps) no aquecimento ou fim de treino mantêm a articulação estável."
      ],
      finalSummary: "Equilibre desenvolvimentos no plano escapular com trabalho leve de rotação externa na polia/elástico para proteger seus ombros.",
      relatedIds: ["ombros_geral", "ombros_posterior"]
    },

    // ========================================================================
    // 4. BRAÇOS (BÍCEPS, TRÍCEPS, ANTEBRAÇOS)
    // ========================================================================
    {
      id: "biceps_geral",
      title: "Desenvolvimento Completo de Bíceps e Flexores do Cotovelo",
      category: "musculacao",
      muscleGroup: "biceps",
      anatomicalRegion: "geral",
      intents: ["desenvolvimento", "exercicios", "execucao", "geral"],
      keywords: ["biceps", "biceps braquial", "rosca", "melhorar biceps", "crescer braco", "crescer biceps"],
      phrases: ["como desenvolver o biceps", "como melhorar o biceps", "treino de biceps", "aumentar o biceps"],
      directAnswer: "Para desenvolver o **bíceps**, execute roscas com **cotovelos estáveis ao lado do tronco ou apoiados**, controlando toda a descida e combinando diferentes ângulos de ombro (neutra, inclinada e concentrada/Scott) mais pegada neutra para o braquial.",
      technicalExplanation: "O bíceps braquial possui duas cabeças (longa e curta) que flexionam o cotovelo, supinam o antebraço (girar a palma para cima) e participam levemente da flexão do ombro. O **braquial** fica abaixo do bíceps, dando projeção lateral ao braço, enquanto o **braquiorradial** compõe parte importante do antebraço superior.",
      musclesInvolved: [
        "Bíceps braquial — cabeças longa e curta (flexão de cotovelo + supinação)",
        "Braquial (flexor puro de cotovelo sob o bíceps)",
        "Braquiorradial e flexores de punho (auxiliares)"
      ],
      recommendedExercises: [
        "Rosca direta com barra W ou halteres (força e base geral)",
        "Rosca inclinada com halteres (banco 45°–60° — maior alongamento da cabeça longa)",
        "Rosca martelo (estímulo forte no braquial e braquiorradial)",
        "Rosca Scott ou na polia baixa (tensão constante em diferentes pontos da curva)"
      ],
      executionGuidelines: [
        "Mantenha escápulas estabilizadas e cotovelos próximos às costelas sem lançá-los à frente na subida.",
        "Estenda quase totalmente o cotovelo na descida sem relaxar a articulação por completo e segure o retorno por 2 segundos.",
        "Na rosca alternada com halteres, supinar o punho durante a subida aproveita a segunda função anatômica do bíceps."
      ],
      commonMistakes: [
        "Balançar a lombar para jogar o peso para cima (ego lifting).",
        "Encurtar o final da descida reduzindo drasticamente a fase de alongamento sob carga."
      ],
      practicalTips: [
        "Como o bíceps já trabalha como sinergista em puxadas e remadas, **6 a 12 séries diretas semanais** com ótima técnica costumam gerar evolução consistente.",
        "Varie entre um exercício com braço estendido atrás do tronco (rosca inclinada) e outro ao lado/frente (rosca direta ou Scott)."
      ],
      finalSummary: "Amplitude completa, supinação controlada, cotovelos imóveis e variação entre ângulos inclinado, neutro e martelo desenvolvem o bíceps por completo.",
      relatedIds: ["biceps_rosca_direta_vs_inclinada", "biceps_braquial"]
    },
    {
      id: "biceps_rosca_direta_vs_inclinada",
      title: "Diferença Entre Rosca Direta e Rosca Inclinada",
      category: "biomecanica",
      muscleGroup: "biceps",
      anatomicalRegion: "comparacao_ombro",
      intents: ["diferenca", "execucao", "exercicios", "biomecanica"],
      keywords: ["rosca direta", "rosca inclinada", "diferenca rosca", "direta e inclinada", "inclinada e direta"],
      phrases: ["diferenca entre rosca direta e rosca inclinada", "rosca direta vs rosca inclinada", "qual melhor rosca direta ou inclinada"],
      directAnswer: "A principal diferença é a **posição do ombro**: na **rosca direta** os braços ficam ao lado do tronco (permitindo maior carga e pico de tensão no meio), enquanto na **rosca inclinada** os ombros ficam estendidos atrás do corpo, gerando **maior alongamento inicial na cabeça longa do bíceps**.",
      technicalExplanation: "Como a cabeça longa do bíceps cruza a articulação do ombro (é biarticular), levar os braços para trás em um banco inclinado a 45°–60° pré-estira essas fibras desde o início da repetição. Na rosca direta em pé, o ombro parte neutro (~0°), permitindo mover cargas absolutas maiores com mais estabilidade postural.",
      musclesInvolved: [
        "Bíceps braquial (ambas trabalham as duas cabeças em conjunto)",
        "Cabeça longa do bíceps (recebe maior pré-alongamento na rosca inclinada)",
        "Braquial e braquiorradial (flexores auxiliares)"
      ],
      recommendedExercises: [
        "Rosca direta (barra W, reta ou polia baixa) para progressão principal de carga",
        "Rosca inclinada com halteres (banco 45°–60°) para estímulo em alto alongamento"
      ],
      executionGuidelines: [
        "Na rosca inclinada, mantenha a cabeça e escápulas apoiadas no encosto e os cotovelos apontando para o chão o tempo inteiro — evite puxar os cotovelos à frente ao subir.",
        "Na rosca direta, trave o tronco (quadril e abdômen firmes) para que apenas os cotovelos se movam."
      ],
      commonMistakes: [
        "Usar a mesma carga da rosca direta na rosca inclinada e acabar balançando os ombros para frente.",
        "Descer no banco inclinado sem estender o braço o suficiente para aproveitar o alongamento."
      ],
      practicalTips: [
        "Você não precisa escolher só uma: usar rosca direta (ou na polia) + rosca inclinada com halteres na semana entrega estímulos complementares na curva de força."
      ],
      finalSummary: "Rosca direta prioriza carga total e estabilidade no plano neutro; rosca inclinada prioriza alongamento sob tensão da cabeça longa do bíceps.",
      relatedIds: ["biceps_geral", "biceps_braquial"]
    },
    {
      id: "biceps_braquial",
      title: "Braquial e Braquiorradial (Espessura do Braço e Antebraço)",
      category: "musculacao",
      muscleGroup: "biceps",
      anatomicalRegion: "braquial",
      intents: ["desenvolvimento", "exercicios", "execucao"],
      keywords: ["braquial", "braquiorradial", "rosca martelo", "rosca inversa", "pegada neutra", "pegada pronada"],
      phrases: ["como trabalhar o braquial", "desenvolver o braquial", "trabalhar braquiorradial", "diferenca rosca martelo"],
      directAnswer: "Para trabalhar fortemente o **braquial** e o **braquiorradial**, utilize roscas com **pegada neutra (rosca martelo)** ou **pegada pronada (rosca inversa)**, pois reduzem a vantagem mecânica de supinação do bíceps braquial.",
      technicalExplanation: "O músculo **braquial** insere-se na ulna e não faz supinação: ele atua com máxima eficiência como flexor puro do cotovelo independentemente da rotação do antebraço. Já o **braquiorradial** ganha grande alavancagem na pegada neutra (martelo) e pronada (palmas para baixo). Desenvolver o braquial 'empurra' o bíceps para cima, aumentando visualmente a largura e densidade do braço.",
      musclesInvolved: [
        "Braquial (foco principal na rosca martelo e inversa)",
        "Braquiorradial (antebraço superior — forte participação em pegadas neutra e pronada)",
        "Bíceps braquial (participa ainda como flexor sinergista)"
      ],
      recommendedExercises: [
        "Rosca martelo com halteres ou na polia com corda (pegada neutra)",
        "Rosca martelo cruzada (alternada em direção ao ombro oposto)",
        "Rosca inversa com barra W ou reta (pegada pronada — palmas para baixo)"
      ],
      executionGuidelines: [
        "Mantenha o punho alinhado e firme (não deixe o punho dobrar para baixo na rosca inversa).",
        "Suba de forma explosiva controlada e segure a descida por 2 segundos para estresse mecânico eficaz no braquial."
      ],
      commonMistakes: [
        "Girar o punho para cima durante a rosca martelo (transformando em rosca supinada comum).",
        "Usar impulso de ombro levantando os cotovelos."
      ],
      practicalTips: [
        "Adicionar 2–3 séries de **rosca martelo** no final do treino de bíceps ou costas traz evolução perceptível tanto na força de pegada quanto no preenchimento entre bíceps e tríceps."
      ],
      finalSummary: "Pegadas neutra (martelo) e pronada (inversa) transferem maior protagonismo para o braquial e braquiorradial sem eliminar o bíceps.",
      relatedIds: ["biceps_geral", "antebraco_geral"]
    },
    {
      id: "triceps_geral",
      title: "Desenvolvimento Completo do Tríceps Braquial",
      category: "musculacao",
      muscleGroup: "triceps",
      anatomicalRegion: "geral",
      intents: ["desenvolvimento", "exercicios", "execucao", "geral"],
      keywords: ["triceps", "triceps braquial", "melhorar triceps", "tchauzinho", "crescer triceps", "treino de triceps"],
      phrases: ["como desenvolver o triceps", "como melhorar o triceps", "treino de triceps", "aumentar o triceps"],
      directAnswer: "Como o **tríceps** representa a maior porção do volume do braço, seu desenvolvimento completo exige combinar **extensões com braços acima da cabeça** (foco maior na cabeça longa) e **extensões na polia ou paralelas com braços ao lado do tronco**.",
      technicalExplanation: "O tríceps possui três cabeças: **lateral**, **medial** e **longa**. Todas estendem o cotovelo juntas em qualquer exercício de tríceps, mas apenas a **cabeça longa** é biarticular (origina-se na escápula). Portanto, variar a posição do ombro altera o grau de alongamento e o aproveitamento de cada cabeça.",
      musclesInvolved: [
        "Tríceps braquial — cabeça longa (biarticular, maior massa total)",
        "Tríceps braquial — cabeça lateral (contorno externo do braço)",
        "Tríceps braquial — cabeça medial (ativa em todos os ângulos de extensão)"
      ],
      recommendedExercises: [
        "Tríceps francês ou extensão acima da cabeça na polia — ênfase na cabeça longa",
        "Tríceps corda ou barra reta na polia alta (pushdown) — controle e cabeça lateral/medial",
        "Tríceps testa com barra W/halteres ou paralelas/supino fechado — carga estrutural"
      ],
      executionGuidelines: [
        "Mantenha os cotovelos apontando em direção fixa durante toda a série (evite movimentar os ombros como se estivesse fazendo remada/pullover).",
        "Complete a extensão do cotovelo sem 'bater' a articulação e controle a flexão até máximo alongamento confortável."
      ],
      commonMistakes: [
        "Abrir os ombros e usar o peso do corpo na polia alta (transformando em abdominal/pullover).",
        "Fazer apenas polia empurrando para baixo sem nenhum exercício com flexão de ombro (cabeça longa subtreinada)."
      ],
      practicalTips: [
        "Equilibre 1 exercício acima da cabeça (ex: francês ou polia overhead) + 1 exercício com braços ao lado/frente (ex: pushdown ou testa) totalizando 6–12 séries diretas semanais."
      ],
      finalSummary: "Combine extensão acima da cabeça com pushdown/testa mantendo cotovelos estáveis e amplitude total para preencher as três cabeças do tríceps.",
      relatedIds: ["triceps_cabeca_longa", "triceps_cabeca_lateral_medial"]
    },
    {
      id: "triceps_cabeca_longa",
      title: "Cabeça Longa do Tríceps & Extensão Acima da Cabeça",
      category: "musculacao",
      muscleGroup: "triceps",
      anatomicalRegion: "cabeca_longa",
      intents: ["desenvolvimento", "exercicios", "execucao", "biomecanica", "funcao"],
      keywords: ["cabeca longa", "extensao acima da cabeca", "triceps frances", "overhead", "porcao longa do triceps", "parte de tras do braco"],
      phrases: ["cabeca longa do triceps", "funcao da extensao acima da cabeca", "extensao acima da cabeca", "como desenvolver a cabeca longa"],
      directAnswer: "A **extensão acima da cabeça** coloca o ombro em flexão elevada (~150°–180°), gerando **máximo alongamento prévio na cabeça longa do tríceps** (única porção que cruza a articulação do ombro), tornando-a a melhor estratégia para desenvolvê-la.",
      technicalExplanation: "Diferente das cabeças lateral e medial (que se originam no úmero), a **cabeça longa** origina-se no tubérculo infraglenoidal da escápula. Quando você eleva os braços acima da cabeça (tríceps francês ou polia acima da cabeça), distancia as duas extremidades desse músculo antes mesmo de dobrar os cotovelos — produzindo grande tensão em alongamento (hipertrofia mediada por estiramento). Ainda assim, as cabeças lateral e medial continuam participando conjuntamente na extensão do cotovelo.",
      musclesInvolved: [
        "Tríceps braquial — cabeça longa (ênfase pelo pré-estiramento escapular)",
        "Tríceps braquial — cabeças lateral e medial (sinergistas constantes da extensão)",
        "Core e serratil anterior (estabilização postural se executado em pé)"
      ],
      recommendedExercises: [
        "Tríceps na polia baixa/média acima da cabeça (corda ou barra — Overhead Cable Extension)",
        "Tríceps francês com halteres (sentado com apoio lombar) ou na polia",
        "Tríceps testa declinado ou inclinado levando a barra ligeiramente atrás da cabeça"
      ],
      executionGuidelines: [
        "Se usar polia, dê um passo à frente, estabilize o tronco e deixe os cotovelos apontados para frente/cima em ângulo confortável (~135°–160°) para não pinçar o ombro.",
        "Flexione os cotovelos ao máximo atrás da cabeça sentindo o alongamento na região medial/posterior do braço, depois estenda mantendo os cotovelos estáveis."
      ],
      commonMistakes: [
        "Hiperextender a coluna lombar (arquear a barriga) por falta de mobilidade de ombro ou excesso de peso.",
        "Abrir os cotovelos excessivamente para os lados durante a descida."
      ],
      practicalTips: [
        "A versão **unilateral com halter** ou **na polia com cabo** costuma ser muito mais gentil para os cotovelos e ombros do que halteres pesados demais com as duas mãos.",
        "Aqueça com uma série leve de corda antes de ir para alongamentos profundos acima da cabeça."
      ],
      finalSummary: "Elevar os braços acima da cabeça alonga a cabeça longa biarticular do tríceps — usar polia overhead ou francês controlado gera estímulo superior nessa região.",
      relatedIds: ["triceps_geral", "triceps_cabeca_lateral_medial"]
    },
    {
      id: "triceps_cabeca_lateral_medial",
      title: "Cabeça Lateral e Medial do Tríceps",
      category: "musculacao",
      muscleGroup: "triceps",
      anatomicalRegion: "cabeca_lateral_medial",
      intents: ["desenvolvimento", "exercicios", "execucao"],
      keywords: ["cabeca lateral", "cabeca medial", "pushdown", "triceps corda", "triceps barra", "ferradura do triceps"],
      phrases: ["cabeca lateral do triceps", "cabeca medial do triceps", "trabalhar a cabeca lateral"],
      directAnswer: "Com os **braços posicionados ao lado do tronco**, como no **pushdown na polia (barra reta, V ou corda)** e nas **paralelas mais verticais**, as cabeças **lateral** e **medial** atuam com alta eficiência mecânica ao longo da extensão final.",
      technicalExplanation: "Quando o ombro está neutro (ao lado do corpo), a cabeça longa trabalha em comprimento menor, dando vantagem relativa às cabeças lateral e medial na produção de torque de extensão — lembrando sempre que as três cabeças contraem juntas e não existe isolamento absoluto de apenas uma delas.",
      musclesInvolved: [
        "Tríceps braquial — cabeça lateral (contorno externo em 'ferradura')",
        "Tríceps braquial — cabeça medial (extensão completa próxima ao cotovelo)",
        "Tríceps braquial — cabeça longa (sinergista)"
      ],
      recommendedExercises: [
        "Tríceps pushdown na polia alta com barra reta, V ou pegada unilateral",
        "Tríceps corda na polia alta (estendendo completamente ao lado das coxas sem girar demais os punhos)",
        "Paralelas com tronco mais vertical (ou mergulho na máquina)"
      ],
      executionGuidelines: [
        "Cole os cotovelos ao lado das costelas (ou levemente à frente) e evite que se desloquem para trás e para frente durante o exercício.",
        "Suba as mãos na flexão até pouco acima de 90° (até os antebraços quase encostarem nos bíceps) para manter o tríceps sob tensão e estenda por completo embaixo."
      ],
      commonMistakes: [
        "Apoiar o peso do corpo em cima da barra dobrando as costas e os ombros.",
        "Subir só até 90° encurtando metade do movimento."
      ],
      practicalTips: [
        "Use pegada neutra (corda/V) ou barra reta de acordo com o conforto articular dos seus punhos e cotovelos; ambas recrutam muito bem a região lateral e medial."
      ],
      finalSummary: "Pushdowns limpos na polia e paralelas verticais, com amplitude total e cotovelos fixos ao corpo, otimizam o trabalho das cabeças lateral e medial.",
      relatedIds: ["triceps_geral", "triceps_cabeca_longa"]
    },
    {
      id: "antebraco_geral",
      title: "Antebraços e Força de Pegada",
      category: "musculacao",
      muscleGroup: "antebraco",
      anatomicalRegion: "geral",
      intents: ["desenvolvimento", "exercicios", "execucao"],
      keywords: ["antebraco", "antebracos", "punho", "forca de pegada", "grip", "flexao de punho"],
      phrases: ["como melhorar o antebraco", "crescer antebraco", "treinar antebraco", "fortalecer pegada"],
      directAnswer: "Os **antebraços** desenvolvem-se com a combinação do trabalho pesado de **pegada** (remadas, barras e farmer's walk), além de exercícios diretos de **braquiorradial (rosca inversa/martelo)**, **flexores** e **extensores de punho**.",
      technicalExplanation: "O antebraço contém quase vinte músculos divididos em compartimento anterior (flexores do punho e dedos) e posterior/lateral (extensores e braquiorradial). Pegadas livres sem auxílio constante de straps e variações pronadas recrutam bastante essa musculatura.",
      musclesInvolved: [
        "Braquiorradial (região superior lateral do antebraço)",
        "Flexores radiais/ulnares do carpo e flexores dos dedos",
        "Extensores do carpo e pronador redondo"
      ],
      recommendedExercises: [
        "Rosca inversa com barra W e rosca martelo",
        "Flexão de punho com barra ou halteres (com antebraços apoiados nas coxas/banco)",
        "Extensão de punho leve com halteres + Caminhada do Fazendeiro (Farmer's Walk)"
      ],
      executionGuidelines: [
        "Nas flexões e extensões de punho, apoie bem os antebraços mantendo o movimento apenas na articulação do punho em amplitude completa e sem cargas exageradas."
      ],
      commonMistakes: [
        "Sobrecarregar tendões do punho com cargas muito altas e execuções curtas e rápidas (risco de epicondilite/tendinite)."
      ],
      practicalTips: [
        "Faça 2–4 séries diretas ao final de treinos de costas/braços com repetições entre 12 e 20."
      ],
      finalSummary: "Rosca inversa/martelo + flexão e extensão de punho controladas + pegada firme em exercícios livres constroem antebraços fortes e resistentes.",
      relatedIds: ["biceps_braquial"]
    },

    // ========================================================================
    // 5. PERNAS (QUADRÍCEPS, POSTERIORES, GLÚTEOS, PANTURRILHAS, ADUTORES/ABDUTORES)
    // ========================================================================
    {
      id: "quadriceps_geral",
      title: "Desenvolvimento Completo do Quadríceps",
      category: "musculacao",
      muscleGroup: "quadriceps",
      anatomicalRegion: "geral",
      intents: ["desenvolvimento", "exercicios", "execucao", "geral"],
      keywords: ["quadriceps", "frente da coxa", "perna da frente", "vasto lateral", "reto femoral", "agachamento", "leg press", "hack"],
      phrases: ["como desenvolver o quadriceps", "como melhorar o quadriceps", "crescer quadriceps", "treino de quadriceps"],
      directAnswer: "Para desenvolver o **quadríceps** por inteiro (incluindo os vastos e o reto femoral), combine exercícios com **grande flexão de joelho** (como agachamento profundo/hack/leg press 45°) e a **cadeira extensora**, mantendo controle excêntrico e progressão consistente.",
      technicalExplanation: "Os três vastos (lateral, medial e intermédio) cruzam apenas o joelho, respondendo diretamente a grandes amplitudes de flexão de joelho sob carga (como agachamento, hack squat e leg press com pés mais baixos na plataforma). Já o **reto femoral** é biarticular (cruza quadril e joelho), sendo pouco estimulado no agachamento (onde encurta no quadril enquanto alonga no joelho) — por isso a **cadeira extensora** é indispensável para um desenvolvimento completo.",
      musclesInvolved: [
        "Vasto lateral, vasto medial e vasto intermédio (foco principal na extensão do joelho)",
        "Reto femoral (biarticular — melhor ativado na cadeira extensora)",
        "Glúteo máximo e adutor magno (sinergistas importantes em agachamentos e leg press)"
      ],
      recommendedExercises: [
        "Agachamento livre com barra, Hack Squat ou Leg Press 45° (pés em altura média/baixa conforme mobilidade de tornozelo)",
        "Agachamento búlgaro ou afundo (estabilidade unilateral e alta demanda de quadríceps/glúteo)",
        "Cadeira extensora (tensão direta nos quatro músculos, especialmente no reto femoral)"
      ],
      executionGuidelines: [
        "Nos agachamentos e leg press, mantenha os pés firmes (calcanhares sem levantar do chão/plataforma) e os joelhos acompanhando a direção da ponta dos pés.",
        "Desça de forma controlada (2–3s) até boa profundidade (paralela ou abaixo conforme mobilidade sem perder neutralidade lombar — evitando 'butt wink' severo).",
        "Na extensora, ajuste o encosto de modo que o eixo do joelho fique alinhado ao pivô da máquina."
      ],
      commonMistakes: [
        "Fazer 'meio agachamento' com peso excessivo reduzindo drasticamente a tensão nos vastos.",
        "Deixar os joelhos caírem para dentro (valgo dinâmico) na subida.",
        "Retirar os calcanhares do chão ou tirar a lombar do encosto do leg press no fundo da descida."
      ],
      practicalTips: [
        "Se a mobilidade de tornozelo limitar a flexão de joelho no agachamento, utilize tênis de solado firme com leve elevação no calcanhar ou foque no Hack Squat/Leg Press.",
        "10 a 18 séries semanais bem executadas entre compostos e cadeira extensora produzem excelente hipertrofia."
      ],
      finalSummary: "Unir grandes amplitudes de flexão de joelho (agachamento/hack/leg press) com cadeira extensora desenvolve tanto os vastos quanto o reto femoral.",
      relatedIds: ["quadriceps_vasto_medial", "quadriceps_agachamento_vs_extensora"]
    },
    {
      id: "quadriceps_vasto_medial",
      title: "Vasto Medial ('Gota' / Parte Interna Inferior da Coxa)",
      category: "musculacao",
      muscleGroup: "quadriceps",
      anatomicalRegion: "vasto_medial",
      intents: ["desenvolvimento", "exercicios", "execucao", "biomecanica"],
      keywords: ["vasto medial", "vmo", "gota da coxa", "parte interna do quadriceps", "perto do joelho"],
      phrases: ["como trabalhar o vasto medial", "desenvolver o vasto medial", "ativar vasto medial"],
      directAnswer: "Não é possível isolar o **vasto medial** separadamente dos outros vastos, mas você maximiza seu recrutamento com **grande amplitude de flexão de joelho (avanço controlado do joelho sobre os pés)** em agachamentos profundos/hack e **cadeira extensora com extensão completa controlada**.",
      technicalExplanation: "Estudos eletromiográficos mostram que as quatro porções do quadríceps trabalham sempre juntas; truques como girar os pés exageradamente para fora na cadeira extensora não 'isolam' o vasto medial e podem gerar torque indesejado no joelho. O que realmente eleva o recrutamento do vasto medial é a **flexão profunda do joelho** (quanto maior a flexão do joelho com o tornozelo permitindo o avanço dos joelhos, maior a exigência sobre todo o quadríceps, inclusive o vasto medial) e os últimos graus de extensão na extensora.",
      musclesInvolved: [
        "Vasto medial (parte integrante da extensão do joelho)",
        "Vasto lateral, vasto intermédio e reto femoral (atuam em sinergia indivisível)"
      ],
      recommendedExercises: [
        "Agachamento no Hack ou Agachamento livre profundo (joelhos avançando naturalmente na linha dos pés)",
        "Agachamento búlgaro ou Step-Up controlado",
        "Cadeira extensora (subindo até extensão completa suave de 0° com pausa de 1s, sem 'trancar' no tranco)"
      ],
      executionGuidelines: [
        "Mantenha pés alinhados em ângulo confortável (~10°–20° para fora) e permita que o joelho avance além da ponta dos dedos se o calcanhar permanecer totalmente apoiado.",
        "Evite rotações forçadas de tíbia/pé na extensora."
      ],
      commonMistakes: [
        "Girar a ponta dos pés forçadamente na cadeira extensora acreditando isolar o VMO.",
        "Interromper o agachamento a 45° e esperar grande desenvolvimento próximo ao joelho."
      ],
      practicalTips: [
        "Melhore sua mobilidade de tornozelo (dorsiflexão) para alcançar amplitudes maiores sem levantar o calcanhar — isso transforma o estímulo no quadríceps."
      ],
      finalSummary: "Esqueça rotações forçadas nos pés: flexão profunda de joelho + extensão completa controlada na cadeira extensora recrutam melhor todo o vasto medial.",
      relatedIds: ["quadriceps_geral", "quadriceps_agachamento_vs_extensora"]
    },
    {
      id: "quadriceps_agachamento_vs_extensora",
      title: "Diferença Entre Agachamento e Cadeira Extensora",
      category: "biomecanica",
      muscleGroup: "quadriceps",
      anatomicalRegion: "comparacao",
      intents: ["diferenca", "biomecanica", "exercicios", "execucao"],
      keywords: ["agachamento e cadeira extensora", "agachamento vs extensora", "diferenca entre agachamento e extensora"],
      phrases: ["diferenca entre agachamento e cadeira extensora", "agachamento ou cadeira extensora", "cadeira extensora substitui agachamento"],
      directAnswer: "O **agachamento** é um exercício **multiarticular em cadeia cinética fechada** (trabalha vastos, glúteos, adutores e core sob grande demanda sistêmica), enquanto a **cadeira extensora** é **monoarticular em cadeia aberta**, isolando o movimento no joelho e recrutando com excelência inclusive o **reto femoral** sem fadigar a lombar.",
      technicalExplanation: "No agachamento, o quadril e o joelho flexionam/estendem ao mesmo tempo; por ser biarticular, o reto femoral alonga no joelho mas encurta no quadril (menor vantagem hipertrófica para ele), enquanto os vastos e glúteo máximo recebem enorme tensão mecânica. Na cadeira extensora, o quadril permanece fixo a ~90°–110° enquanto só o joelho estende — permitindo levar o quadríceps (vastos + reto femoral) próximo à falha com altíssima segurança e zero fadiga axial.",
      musclesInvolved: [
        "Agachamento: vastos do quadríceps, glúteo máximo, adutor magno, eretores da espinha e core",
        "Cadeira extensora: vastos lateral/medial/intermédio e reto femoral em destaque"
      ],
      recommendedExercises: [
        "Comece a sessão com Agachamento (ou Hack/Leg Press) para estímulo composto e força",
        "Complemente com Cadeira Extensora para completar a hipertrofia do reto femoral e exaustão segura do quadríceps"
      ],
      executionGuidelines: [
        "No agachamento, priorize bracing abdominal, coluna neutra e profundidade consistente.",
        "Na extensora, faça controle de 2–3s na descida sem bater as placas no final da série."
      ],
      commonMistakes: [
        "Usar apenas agachamento esperando desenvolvimento máximo do reto femoral, ou fazer só extensora ignorando o ganho sistêmico de força dos compostos."
      ],
      practicalTips: [
        "Em vez de escolher um contra o outro, eles formam a dupla mais complementar do treino de quadríceps."
      ],
      finalSummary: "Agachamento constrói base multiarticular de força (vastos + glúteos + adutores); cadeira extensora completa o estímulo direto nos vastos e principalmente no reto femoral.",
      relatedIds: ["quadriceps_geral", "quadriceps_vasto_medial"]
    },
    {
      id: "posteriores_geral",
      title: "Desenvolvimento Completo dos Posteriores de Coxa (Isquiotibiais)",
      category: "musculacao",
      muscleGroup: "posteriores",
      anatomicalRegion: "geral",
      intents: ["desenvolvimento", "exercicios", "execucao", "geral"],
      keywords: ["posteriores", "posteriores de coxa", "isquiotibiais", "posterior da coxa", "coxa de tras", "biceps femoral", "semitendineo", "semimembranaceo"],
      phrases: ["como desenvolver os posteriores", "posteriores de coxa", "trabalhar os musculos posteriores de forma completa", "melhorar posteriores"],
      directAnswer: "Para desenvolver os **posteriores de coxa de forma completa**, você precisa combinar **um exercício de extensão de quadril** (como Stiff ou RDL) e **um exercício de flexão de joelho** (como Cadeira ou Mesa Flexora).",
      technicalExplanation: "Os isquiotibiais possuem 4 ventres musculares: semitendíneo, semimembranáceo e cabeça longa do bíceps femoral são biarticulares (estendem o quadril E flexionam o joelho); já a **cabeça curta do bíceps femoral** é monoarticular — ela cruza **apenas o joelho** e não participa do Stiff/RDL! Por outro lado, dobradiças de quadril (Stiff) trabalham intensamente o alongamento proximal. Unir ambos os padrões recruta todas as porções ao longo de todo o comprimento da coxa.",
      musclesInvolved: [
        "Semitendíneo e semimembranáceo (região medial/interna posterior)",
        "Bíceps femoral — cabeça longa (biarticular) e cabeça curta (apenas flexão de joelho)",
        "Glúteo máximo e eretores da espinha (sinergistas no Stiff/RDL)"
      ],
      recommendedExercises: [
        "Stiff / RDL com barra ou halteres (padrão de dobradiça de quadril)",
        "Cadeira flexora (sentado — gera maior pré-alongamento nos biarticulares por manter quadril flexionado)",
        "Mesa flexora (deitado — ótimo para amplitude final de contração e cabeça curta)"
      ],
      executionGuidelines: [
        "No Stiff/RDL, mantenha joelhos levemente destravados (~10°–15°), empurre o quadril para trás mantendo a barra rente às pernas e pare a descida assim que o quadril parar de recuar (evitando arredondar a lombar).",
        "Na mesa ou cadeira flexora, mantenha o quadril firme contra o banco sem levantar os glúteos para 'roubar' o peso."
      ],
      commonMistakes: [
        "Treinar apenas Stiff achando que trabalha o posterior inteiro (esquecendo a cabeça curta do bíceps femoral).",
        "Descer no Stiff dobrando as costas depois que os isquiotibiais já atingiram seu limite de mobilidade."
      ],
      practicalTips: [
        "Inclua 1 exercício de dobradiça (Stiff/RDL) + 1 flexora (cadeira ou mesa) na semana, somando 8–14 séries diretas com descida controlada em 2–3s."
      ],
      finalSummary: "Stiff/RDL (extensão de quadril) + Cadeira/Mesa Flexora (flexão de joelho) recrutam todas as cabeças — longa e curta — dos posteriores de coxa.",
      relatedIds: ["posteriores_mesa_vs_stiff", "gluteos_geral"]
    },
    {
      id: "posteriores_mesa_vs_stiff",
      title: "Diferença Entre Mesa Flexora e Stiff",
      category: "biomecanica",
      muscleGroup: "posteriores",
      anatomicalRegion: "comparacao",
      intents: ["diferenca", "biomecanica", "execucao", "exercicios"],
      keywords: ["mesa flexora e stiff", "stiff e mesa flexora", "cadeira flexora", "mesa flexora vs stiff"],
      phrases: ["diferenca entre mesa flexora e stiff", "stiff vs mesa flexora", "mesa flexora ou stiff", "qual melhor stiff ou flexora"],
      directAnswer: "O **Stiff** é um exercício multiarticular de **extensão de quadril** (com alto alongamento proximal dos isquiotibiais + glúteos), enquanto a **mesa flexora** é monoarticular de **flexão pura de joelho**, fundamental por ativar também a **cabeça curta do bíceps femoral**.",
      technicalExplanation: "Anatomicamente, o Stiff recruta as três cabeças biarticulares (semitendíneo, semimembranáceo e cabeça longa do bíceps femoral) junto com glúteos e eretores da espinha, mas quase não aciona a cabeça curta do bíceps femoral (que não cruza o quadril). Na mesa flexora, todas as cabeças flexionam o joelho, com boa tensão próxima ao joelho — embora, se houver **cadeira flexora sentada** disponível, a flexão do quadril deixa os biarticulares ainda mais alongados do que na mesa deitada.",
      musclesInvolved: [
        "Stiff: posteriores biarticulares, glúteo máximo, eretores da espinha e adutor magno",
        "Mesa flexora: todas as porções dos isquiotibiais (incluindo cabeça curta do bíceps femoral) e gastrocnêmio como leve auxiliar no início"
      ],
      recommendedExercises: [
        "Stiff / RDL para força, cadeia posterior e região proximal",
        "Mesa flexora ou Cadeira flexora para flexão isolada de joelho e região distal"
      ],
      executionGuidelines: [
        "Na mesa flexora, mantenha a pelve pressionada para baixo contra o estofado (não empine o quadril durante a flexão) e controle 3s na descida.",
        "No Stiff, coluna sempre neutra: o movimento acaba no limite do recuo do quadril."
      ],
      commonMistakes: [
        "Substituir um pelo outro pensando serem redundantes — eles cobrem funções articulares diferentes.",
        "Levantar o quadril na mesa flexora usando lombar para vencer a carga."
      ],
      practicalTips: [
        "Use ambos na rotina semanal: Stiff para alongamento de quadril e Mesa/Cadeira Flexora para flexão completa de joelho."
      ],
      finalSummary: "Stiff trabalha extensão do quadril (com glúteos e lombar); Mesa/Cadeira Flexora isola a flexão do joelho (única forma de estimular também a cabeça curta do bíceps femoral).",
      relatedIds: ["posteriores_geral"]
    },
    {
      id: "gluteos_geral",
      title: "Desenvolvimento Completo dos Glúteos",
      category: "musculacao",
      muscleGroup: "gluteos",
      anatomicalRegion: "geral",
      intents: ["desenvolvimento", "exercicios", "execucao", "geral"],
      keywords: ["gluteo", "gluteos", "bumbum", "gluteo maximo", "gluteo medio", "elevacao pelvica", "hip thrust", "bulgaro"],
      phrases: ["como desenvolver os gluteos", "melhorar os gluteos", "quais exercicios para gluteo", "treino de gluteos"],
      directAnswer: "Um treino completo de **glúteos** combina exercícios de **pico de contração na extensão completa do quadril** (Hip Thrust), **alto alongamento sob carga** (Agachamento profundo, Búlgaro, RDL/Stiff) e **abdução/estabilidade lateral** (glúteo médio).",
      technicalExplanation: "O glúteo máximo é o principal extensor e rotador externo do quadril: atinge maior torque quando o quadril está flexionado em exercícios como agachamento profundo, búlgaro e stiff (hipertrofia em alongamento), mas atinge pico de ativação máxima no final da extensão em posição horizontal no **Hip Thrust**. Já os glúteos médio e mínimo estabilizam a pelve em apoios unilaterais e realizam abdução do quadril.",
      musclesInvolved: [
        "Glúteo máximo (volume e extensão/rotação externa do quadril)",
        "Glúteo médio e mínimo (porção superior/lateral e estabilidade pélvica)",
        "Adutor magno, quadríceps e posteriores (sinergistas essenciais conforme o exercício)"
      ],
      recommendedExercises: [
        "Elevação pélvica com barra (Hip Thrust) — pico de tensão na contração total",
        "Agachamento búlgaro (leve inclinação do tronco à frente) ou Agachamento profundo",
        "RDL / Stiff com foco no recuo do quadril — alongamento em cadeia posterior",
        "Cadeira abdutora ou abdução na polia baixa — foco em glúteo médio/superior"
      ],
      executionGuidelines: [
        "No agachamento búlgaro para glúteo, mantenha passo ligeiramente mais longo e tronco suavemente inclinado à frente (~15°–20°) mantendo coluna neutra.",
        "Controle sempre a descida de cada exercício em 2–3s sem perder estabilidade do joelho (evitar colapso para dentro)."
      ],
      commonMistakes: [
        "Fazer 6 exercícios diferentes de 'coice na polia' com cargas muito leves e ignorar progressão no Hip Thrust, Búlgaro e RDL.",
        "Hiperextender a lombar tentando compensar falta de mobilidade de quadril."
      ],
      practicalTips: [
        "Combine 1 padrão horizontal (Hip Thrust) + 1 padrão em alongamento (Búlgaro/Agachamento/RDL) + 1 abdução, somando 10–18 séries semanais com progressão real."
      ],
      finalSummary: "Unir extensão horizontal (Hip Thrust), padrões profundos de quadril (Búlgaro/RDL/Agachamento) e abdução entrega desenvolvimento completo dos glúteos.",
      relatedIds: ["gluteos_hip_thrust", "posteriores_geral"]
    },
    {
      id: "gluteos_hip_thrust",
      title: "Execução Correta do Hip Thrust (Elevação Pélvica)",
      category: "biomecanica",
      muscleGroup: "gluteos",
      anatomicalRegion: "hip_thrust",
      intents: ["execucao", "biomecanica", "erros"],
      keywords: ["hip thrust", "elevacao pelvica", "como fazer hip thrust", "executar hip thrust"],
      phrases: ["executar corretamente o hip thrust", "como executar hip thrust", "tecnica hip thrust", "erros no hip thrust"],
      directAnswer: "No **Hip Thrust**, apoie a base das escápulas no banco, posicione os pés para que as **canelas fiquem verticais (~90° de joelho no topo)**, mantenha queixo levemente recolhido/olhar à frente e faça uma **retroversão pélvica controlada** sem arquear a lombar.",
      technicalExplanation: "Quando as canelas ficam verticais no topo (90°), o recrutamento se concentra no glúteo máximo em seu ponto encurtado. Pés muito à frente aumentam tensão nos isquiotibiais; pés muito perto do quadril aumentam participação do quadríceps. Manter costelas conectadas ao abdômen evita hiperextensão lombar.",
      musclesInvolved: [
        "Glúteo máximo (motor principal, especialmente nos graus finais)",
        "Isquiotibiais e adutor magno (sinergistas de extensão)",
        "Quadríceps e core (estabilização de joelho e pelve)"
      ],
      recommendedExercises: [
        "Hip Thrust com barra (com protetor acolchoado sobre os ossos ilíacos)",
        "Hip Thrust na máquina articulada ou unilateral (peso corporal/halter)"
      ],
      executionGuidelines: [
        "Apoie as escápulas (altura do fecho do top/escápula inferior) em banco estável que não escorregue.",
        "Suba empurrando o chão pelos calcanhares/meio do pé até alinhar ombros, quadril e joelhos em linha reta — sem jogar a barriga para cima além da linha neutra.",
        "Segure 1 segundo no topo contraindo glúteos e mova tronco + pelve juntos em bloco na descida (não dobre apenas a cintura!)."
      ],
      commonMistakes: [
        "Jogar a cabeça para trás olhando para o teto, o que induz hiperextensão lombar.",
        "Pés afastados demais para frente ou perto demais dos glúteos.",
        "Usar cargas absurdas sem atingir a extensão completa do quadril (encurtando os últimos 15°, justamente onde o Hip Thrust brilha)."
      ],
      practicalTips: [
        "Se sentir a lombar trabalhando em vez dos glúteos, reduza 15% a carga, traga o queixo levemente para baixo ('olhar no horizonte à frente') e mantenha as costelas abaixadas."
      ],
      finalSummary: "Canelas verticais no topo, movimento do tronco em bloco, pausa de 1s na extensão completa e coluna lombar neutra garantem um Hip Thrust perfeito.",
      relatedIds: ["gluteos_geral"]
    },
    {
      id: "panturrilhas_geral",
      title: "Panturrilhas: Gastrocnêmio vs Sóleo (Joelhos Estendidos vs Flexionados)",
      category: "musculacao",
      muscleGroup: "panturrilhas",
      anatomicalRegion: "gastrocnemio_soleo",
      intents: ["desenvolvimento", "diferenca", "exercicios", "execucao", "biomecanica"],
      keywords: ["panturrilha", "panturrilhas", "gastrocnemio", "soleo", "gemeos", "batata da perna", "joelho estendido", "joelho flexionado", "panturrilha sentado"],
      phrases: ["diferenca entre exercicios com joelhos estendidos e flexionados", "gastrocnemio e soleo", "como desenvolver panturrilha", "melhorar panturrilha"],
      directAnswer: "Exercícios com **joelhos estendidos** (panturrilha em pé / leg press) trabalham fortemente tanto o **gastrocnêmio** quanto o **sóleo**, enquanto exercícios com **joelhos flexionados** (panturrilha sentado) reduzem a vantagem mecânica do gastrocnêmio e colocam ênfase principal no **sóleo**.",
      technicalExplanation: "O **gastrocnêmio** (as duas cabeças visíveis superiores da panturrilha) é biarticular: origina-se no fêmur (acima do joelho) e desce até o tendão calcâneo. Quando você flexiona os joelhos a ~90° sentado, o gastrocnêmio fica encurtado no joelho (insuficiência ativa), deixando o **sóleo** (monoarticular, originado abaixo do joelho) assumir a maior parte da flexão plantar. Em ambos, o tendão calcâneo armazena energia elástica — por isso **pausar 1–2s no alongamento máximo embaixo** é crucial para evitar 'quicar'.",
      musclesInvolved: [
        "Gastrocnêmio — cabeças medial e lateral (ênfase em pé / joelhos estendidos)",
        "Sóleo (músculo profundo e largo — ênfase sentado / joelhos flexionados, dá largura e base)"
      ],
      recommendedExercises: [
        "Gêmeos em pé na máquina, Smith ou degrau (joelhos quase estendidos)",
        "Panturrilha no Leg Press 45° (apoio seguro na ponta dos pés mantendo joelhos quase estendidos)",
        "Panturrilha sentado / Banco Sóleo (joelhos a ~90°)"
      ],
      executionGuidelines: [
        "Desça o calcanhar até o máximo alongamento confortável no degrau e **pause por 1 a 2 segundos** sem relaxar abruptamente.",
        "Suba de forma firme até o ponto máximo na ponta dos pés (alinhando hálux/dedão e segundo dedo) e segure 1s no topo."
      ],
      commonMistakes: [
        "Fazer repetições rápidas 'quicando' sobre a elasticidade do tendão calcâneo sem estimular a fibra muscular.",
        "Dobrar ou estender os joelhos durante a série de panturrilha em pé para ajudar a subir o peso."
      ],
      practicalTips: [
        "Priorize variações com joelho estendido como base (evidências recentes mostram maior crescimento global do gastrocnêmio em pé e ótima ativação do sóleo também!) e complemente com o banco sentado se quiser foco específico no sóleo.",
        "8 a 14 séries semanais bem lentas (3–4x por semana em sessões curtas) superam treinos apressados com carga alta."
      ],
      finalSummary: "Joelhos estendidos recrutam gastrocnêmio + sóleo; joelhos flexionados enfatizam o sóleo. Amplitude máxima com pausa embaixo sem quicar é a regra de ouro.",
      relatedIds: ["quadriceps_geral"]
    },
    {
      id: "adutores_abdutores_geral",
      title: "Adutores e Abdutores de Quadril",
      category: "musculacao",
      muscleGroup: "adutores_abdutores",
      anatomicalRegion: "geral",
      intents: ["desenvolvimento", "exercicios", "execucao"],
      keywords: ["adutor", "adutores", "abdutor", "abdutores", "cadeira adutora", "cadeira abdutora", "parte interna da coxa"],
      phrases: ["como trabalhar adutores", "melhorar adutores", "cadeira abdutora e adutora", "parte interna da coxa"],
      directAnswer: "Os **adutores** (especialmente o adutor magno) participam fortemente em agachamentos profundos e são isolados na **cadeira adutora**; os **abdutores** (glúteo médio e mínimo) atuam na **cadeira abdutora/polia** e estabilizando exercícios unilaterais.",
      technicalExplanation: "O adutor magno atua como poderoso extensor do quadril quando o quadril está bem flexionado (fundo do agachamento/leg press), contribuindo muito para o volume interno da coxa. Já os abdutores impedem o colapso do joelho para dentro durante corridas, passadas e agachamento búlgaro.",
      musclesInvolved: [
        "Adutor magno, longo, curto, pectíneo e grácil (adução e auxílio na extensão do quadril)",
        "Glúteo médio, glúteo mínimo e tensor da fáscia lata (abdução e estabilidade pélvica)"
      ],
      recommendedExercises: [
        "Agachamento profundo / Sumô ou Leg Press com pés mais altos — grande trabalho de adutores",
        "Cadeira adutora — alongamento e adução direta controlada",
        "Cadeira abdutora ou abdução unilateral na polia baixa — glúteo médio e mínimo"
      ],
      executionGuidelines: [
        "Na cadeira adutora e abdutora, mantenha o retorno controlado até o fechamento/abertura máxima confortável, evitando bater os pesos com impulso.",
        "Na abdutora, manter as costas apoiadas ou ligeiramente inclinadas à frente conforme conforto articular evita tensão lombar excessiva."
      ],
      commonMistakes: [
        "Usar balanço de tronco na cadeira abdutora ou abrir bruscamente demais na adutora sem aquecimento."
      ],
      practicalTips: [
        "2 a 4 séries diretas bem controladas complementam agachamentos e búlgaros com segurança."
      ],
      finalSummary: "Combine agachamentos profundos + cadeira adutora/abdutora controlada para estabilidade de joelho e desenvolvimento da face interna e lateral do quadril.",
      relatedIds: ["gluteos_geral", "quadriceps_geral"]
    },

    // ========================================================================
    // 6. ABDÔMEN, CORE & ESTABILIZADORES
    // ========================================================================
    {
      id: "abdomen_geral",
      title: "Desenvolvimento do Abdômen e Reto Abdominal",
      category: "musculacao",
      muscleGroup: "abdomen",
      anatomicalRegion: "reto_abdominal",
      intents: ["desenvolvimento", "exercicios", "execucao", "geral"],
      keywords: ["abdomen", "abdominal", "reto abdominal", "tanquinho", "six pack", "supra", "infra", "obliquos", "barriga"],
      phrases: ["como fortalecer o abdomen", "como desenvolver o abdomen", "como trabalhar o reto abdominal", "treino de abdomen", "definir abdomen"],
      directAnswer: "Para hipertrofiar o **reto abdominal**, trate-o como qualquer outro músculo: realize **flexão real da coluna vertebral com carga progressiva** (ex: abdominal na polia e elevação de pernas com retroversão pélvica), evitando fazer centenas de repetições sem tensão.",
      technicalExplanation: "A função do reto abdominal é **aproximar as costelas da pelve** (flexão espinhal). Em muitos exercícios de 'abdominal infra', o praticante apenas levanta as pernas mantendo a lombar reta — o que trabalha muito o iliopsoas e pouco o abdômen. Já para a aparência visual dos gomos ('definição'), hipertrofiar os músculos ajuda na profundidade dos sulcos, mas a visibilidade depende principalmente do percentual de gordura corporal geral (não existe perda de gordura localizada).",
      musclesInvolved: [
        "Reto abdominal (flexão da coluna e retroversão pélvica)",
        "Oblíquos externo e interno (flexão, rotação e estabilização lateral)",
        "Transverso do abdômen (cinta interna estabilizadora)"
      ],
      recommendedExercises: [
        "Abdominal Supra na polia alta com corda (Cable Crunch) — ótima sobrecarga progressiva",
        "Abdominal Infra nas paralelas ou suspenso — dobrando o quadril e *enrolando a pelve para cima*",
        "Abdominal oblíquo na polia ou prancha lateral — foco nos oblíquos"
      ],
      executionGuidelines: [
        "No abdominal na polia, mantenha o quadril fixo (não sente para trás nos calcanhares) e enrole o tronco levando o esterno em direção ao umbigo.",
        "No infra nas paralelas, pense em apontar o cóccix para frente/cima no topo da subida (retroversão pélvica)."
      ],
      commonMistakes: [
        "Puxar o pescoço com as mãos no supra no chão.",
        "Apenas balançar as pernas sem flexionar a coluna no infra.",
        "Acreditar que centenas de abdominais queimam gordura localizada na barriga."
      ],
      practicalTips: [
        "Treine abdômen 2 a 3 vezes por semana com 3–4 séries de 10–15 repetições desafiadoras com carga ou alavanca difícil."
      ],
      finalSummary: "Flexão real da coluna com sobrecarga progressiva (polia + infra com retroversão pélvica) desenvolve o reto abdominal; a visibilidade estética acompanha o déficit calórico global quando necessário.",
      relatedIds: ["abdomen_core_estabilizacao"]
    },
    {
      id: "abdomen_core_estabilizacao",
      title: "Fortalecimento do Core e Estabilização da Coluna",
      category: "musculacao",
      muscleGroup: "abdomen",
      anatomicalRegion: "core",
      intents: ["desenvolvimento", "exercicios", "execucao", "estabilizacao", "fortalecimento"],
      keywords: ["core", "estabilizacao", "estabilizadores", "prancha", "pallof", "dead bug", "transverso", "anti rotacao", "anti extensao"],
      phrases: ["como fortalecer o core", "exercicios de estabilizacao", "treinar o core", "musculos estabilizadores"],
      directAnswer: "Fortalecer o **core** vai além do reto abdominal superficial: exige exercitar a capacidade de **resistir a movimentos indesejados da coluna** (*anti-extensão*, *anti-rotação* e *anti-inclinação lateral*) com técnica respiratória de **bracing**.",
      technicalExplanation: "O core é um cilindro composto por reto abdominal, oblíquos, transverso do abdômen, diafragma, assoalho pélvico e multífidos/eretores lombares. Em agachamentos, remadas e corridas, sua função primária é estabilizar o tronco e transferir força entre membros inferiores e superiores.",
      musclesInvolved: [
        "Transverso do abdômen e oblíquos interno/externo",
        "Reto abdominal",
        "Multífidos, quadrado lombar e eretores da espinha",
        "Diafragma e assoalho pélvico"
      ],
      recommendedExercises: [
        "Prancha frontal isométrica ou Roda Abdominal (Ab Wheel) — anti-extensão",
        "Pallof Press na polia ou com elástico — anti-rotação do tronco",
        "Prancha lateral e Dead Bug — anti-inclinação lateral e controle lombopélvico"
      ],
      executionGuidelines: [
        "Na prancha frontal, contraia glúteos e abdômen trazendo suavemente a pelve em posição neutra (sem deixar a lombar 'afundar' para o chão).",
        "No Pallof Press, empurre o cabo à frente mantendo o centro do peito alinhado e sem deixar o tronco girar para o lado da polia."
      ],
      commonMistakes: [
        "Ficar 3 minutos na prancha com a lombar afundada sentindo dor nas costas em vez de séries firmes de 20–45s com tensão máxima.",
        "Prender a respiração o tempo inteiro perdendo estabilidade."
      ],
      practicalTips: [
        "Séries curtas com alta intenção de contração (20–45s na prancha ou 8–12 reps no Dead Bug / Pallof) são muito mais eficazes que longas pranchas relaxadas."
      ],
      finalSummary: "Exercícios de anti-extensão (prancha/roda), anti-rotação (Pallof press) e controle lombar (Dead Bug) constroem um core sólido para todos os treinos.",
      relatedIds: ["abdomen_geral", "costas_lombar"]
    },

    // ========================================================================
    // 7. NUTRIÇÃO ESPORTIVA & ALIMENTAÇÃO PARA TREINO
    // ========================================================================
    {
      id: "nutricao_proteinas",
      title: "Proteínas no Treinamento e Hipertrofia",
      category: "nutricao",
      muscleGroup: null,
      anatomicalRegion: null,
      intents: ["nutricao", "fisiologia", "importancia"],
      keywords: ["proteina", "proteinas", "aminoacidos", "leucina", "frango", "ovo", "whey", "quanto de proteina"],
      phrases: ["importancia da proteina", "qual a importancia da proteina", "quanta proteina consumir", "para que serve a proteina"],
      directAnswer: "A **proteína** fornece os aminoácidos essenciais (com destaque para a leucina) necessários para **reparar microlesões e promover a síntese proteica muscular**, viabilizando o ganho e a manutenção de massa magra.",
      technicalExplanation: "O treino de força eleva tanto a síntese quanto a degradação proteica; quando o aporte diário de proteína e energia é adequado, o balanço proteico líquido torna-se positivo ao longo das semanas, permitindo hipertrofia. Em adultos fisicamente ativos buscando hipertrofia, a literatura científica aponta como faixa geral eficaz cerca de **1,6 g a 2,2 g de proteína por kg de peso corporal/dia**, distribuída regularmente.",
      musclesInvolved: [],
      recommendedExercises: [
        "Fontes completas animais: ovos, peito de frango, peixes, carnes magras, leite, iogurte natural e queijo cottage/ricota",
        "Fontes vegetais combinadas: feijão/lentilha/grão-de-bico + arroz, tofu, soja/edamame e proteína vegetal isolada",
        "Whey protein como opção prática quando faltar tempo para refeição sólida (não é obrigatório)"
      ],
      executionGuidelines: [
        "Distribua a meta total do dia em **3 a 5 refeições** (aprox. 20–40g de proteína de boa qualidade por refeição) para estimular picos de síntese proteica ao longo do dia.",
        "Inclua proteína na última refeição do dia e após o treino de forma consistente."
      ],
      commonMistakes: [
        "Concentrar quase toda a proteína em uma única refeição e comer quase nada no café da manhã e lanches.",
        "Exagerar muito além do necessário achando que mais proteína vira músculo automaticamente sem estímulo e sono."
      ],
      practicalTips: [
        "Ajuste individual exato em casos de restrição clínica (ex: função renal) ou meta competitiva deve sempre ser feito com um **Nutricionista**."
      ],
      finalSummary: "Bater cerca de 1,6–2,2 g/kg/dia divididos em 3–5 refeições de qualidade sustenta a reconstrução e o crescimento muscular.",
      relatedIds: ["nutricao_pos_treino", "nutricao_hipertrofia_superavit"]
    },
    {
      id: "nutricao_carboidratos",
      title: "Carboidratos: Energia e Rendimento no Treino",
      category: "nutricao",
      muscleGroup: null,
      anatomicalRegion: null,
      intents: ["nutricao", "fisiologia", "geral"],
      keywords: ["carboidrato", "carboidratos", "carbo", "glicogenio", "arroz", "aveia", "batata", "energia no treino"],
      phrases: ["o que sao carboidratos", "qual a funcao dos carboidratos", "importancia do carboidrato", "carboidrato na musculacao"],
      directAnswer: "**Carboidratos** são macronutrientes convertidos em glicose e armazenados como **glicogênio muscular e hepático**, atuando como o **combustível principal** para sessões intensas de musculação e poupando proteínas musculares.",
      technicalExplanation: "Durante séries de musculação moderadas a altas (6–15+ repetições), a principal via rápida de energia (glicólise anaeróbia) utiliza glicogênio muscular. Baixos estoques de glicogênio reduzem força sustentada, número de repetições válidas e qualidade da recuperação entre sessões.",
      musclesInvolved: [],
      recommendedExercises: [
        "Fontes complexas/base diária: arroz, feijão, aveia, batata inglesa/doce, mandioca, macarrão, pão integral e frutas variadas",
        "Fontes de absorção mais rápida próximo ao treino: banana, frutas secas, pão branco/tapioca com fruta ou mel"
      ],
      executionGuidelines: [
        "Priorize carboidratos mais ricos em fibras nas refeições distantes do treino para saciedade e estabilidade glicêmica.",
        "Deixe fontes de digestão mais fácil nas janelas de 30–90 min antes ou logo após sessões muito intensas."
      ],
      commonMistakes: [
        "Cortar carboidratos drasticamente em dietas extremas e depois perder rendimento, força e volume de treino.",
        "Confundir carboidrato nutritivo (arroz, frutas, aveia) com excesso constante de ultraprocessados açucarados."
      ],
      practicalTips: [
        "A quantidade ideal varia conforme volume semanal, rotina de trabalho e objetivo (superávit ou déficit) — evite restrições severas sem acompanhamento."
      ],
      finalSummary: "Carboidratos abastecem o glicogênio muscular, mantêm a intensidade nas séries e favorecem a recuperação pós-treino.",
      relatedIds: ["nutricao_pre_treino", "nutricao_fibras"]
    },
    {
      id: "nutricao_gorduras",
      title: "Gorduras (Lipídios) e Saúde Hormonal",
      category: "nutricao",
      muscleGroup: null,
      anatomicalRegion: null,
      intents: ["nutricao", "fisiologia", "geral"],
      keywords: ["gordura", "gorduras", "lipidios", "azeite", "abacate", "hormonios", "omega 3", "colesterol"],
      phrases: ["qual a funcao das gorduras", "o que sao gorduras boas", "importancia das gorduras", "gordura na dieta"],
      directAnswer: "As **gorduras (lipídios)** são essenciais para a **produção de hormônios** (como testosterona e estrogênio), absorção das vitaminas **A, D, E e K**, integridade celular e controle inflamatório — nunca devendo ser zeradas na dieta.",
      technicalExplanation: "Dietas com gordura excessivamente baixa por períodos prolongados prejudicam o perfil hormonal endócrino, a saúde articular/celular e a adesão alimentar. Recomendações esportivas usuais evitam cair abaixo de ~0,6 g/kg/dia (~20% a 30% das calorias totais, conforme contexto), priorizando ácidos graxos mono e poli-insaturados.",
      musclesInvolved: [],
      recommendedExercises: [
        "Fontes insaturadas prioritárias: azeite de oliva extravirgem, abacate, castanhas, nozes, amendoim/pasta integral, chia, linhaça e peixes gordos (sardinha, salmão)",
        "Fontes presentes naturalmente em proteínas completas: gema de ovo e laticínios em equilíbrio"
      ],
      executionGuidelines: [
        "Evite concentrar grande quantidade de gordura imediatamente antes do treino (0–60 min), pois retarda o esvaziamento gástrico e pode causar peso no estômago."
      ],
      commonMistakes: [
        "Eliminar totalmente gorduras saudáveis buscando emagrecer mais rápido.",
        "Exceder muito as calorias diárias sem perceber, já que cada 1g de gordura fornece ~9 kcal (mais que o dobro de proteínas e carboidratos)."
      ],
      practicalTips: [
        "Modere frituras e gorduras trans/ultraprocessadas mantendo fontes naturais medidas ao longo do dia."
      ],
      finalSummary: "Gorduras saudáveis em quantidade moderada sustentam hormônios, absorção vitamínica e energia basal sem atrapalhar a digestão pré-treino.",
      relatedIds: ["nutricao_organizacao_consistencia", "nutricao_pre_treino"]
    },
    {
      id: "nutricao_fibras",
      title: "Fibras Alimentares e Saúde Intestinal",
      category: "nutricao",
      muscleGroup: null,
      anatomicalRegion: null,
      intents: ["nutricao", "fisiologia", "geral"],
      keywords: ["fibra", "fibras", "intestino", "saciedade", "vegetais", "salada", "aveia"],
      phrases: ["importancia das fibras", "funcao das fibras", "para que servem as fibras"],
      directAnswer: "As **fibras** modulam a velocidade de absorção dos nutrientes, aumentam a **saciedade**, alimentam a microbiota intestinal e melhoram a saúde digestiva para que o organismo aproveite bem o plano alimentar.",
      technicalExplanation: "Fibras solúveis (aveia, maçã, leguminosas) formam um gel que estabiliza picos de glicose e reduz colesterol LDL; fibras insolúveis (verduras, grãos integrais, sementes) dão volume ao bolo fecal e regularidade intestinal. Em dietas de hipertrofia ou definição, um intestino funcional garante melhor absorção e menos desconforto abdominal.",
      musclesInvolved: [],
      recommendedExercises: [
        "Verduras, legumes coloridos, frutas com casca, aveia, feijão/lentilha, chia e linhaça"
      ],
      executionGuidelines: [
        "Ao aumentar fibras na alimentação, aumente proporcionalmente a ingestão de **água** — fibras sem água causam constipação.",
        "Evite refeições excessivamente ricas em fibras e gordura logo antes do treino."
      ],
      commonMistakes: [
        "Comer apenas arroz branco e frango o mês inteiro sem vegetais nem frutas.",
        "Subir de 5g para 40g de fibras de um dia para o outro gerando gases e estufamento."
      ],
      practicalTips: [
        "Incluir porções simples de salada/legumes em 2 refeições e 2–3 frutas ao dia costuma atender bem às necessidades gerais."
      ],
      finalSummary: "Fibras + boa hidratação regulam o intestino, prolongam a saciedade e equilibram a resposta glicêmica sem atrapalhar o pré-treino.",
      relatedIds: ["nutricao_hidratacao", "nutricao_organizacao_consistencia"]
    },
    {
      id: "nutricao_hidratacao",
      title: "Hidratação e Desempenho Físico",
      category: "nutricao",
      muscleGroup: null,
      anatomicalRegion: null,
      intents: ["nutricao", "recuperacao", "fisiologia"],
      keywords: ["agua", "hidratacao", "beber agua", "desidratacao", "eletrólitos", "litros por dia"],
      phrases: ["quanta agua beber", "importancia da hidratacao", "hidratacao no treino"],
      directAnswer: "Manter **hidratação constante** ao longo do dia (~35 a 40 ml/kg de referência geral, além de repor perdas pelo suor) preserva força, volume sanguíneo, termorregulação e concentração durante os exercícios.",
      technicalExplanation: "Mesmo uma desidratação leve (~2% do peso corporal) já reduz capacidade de resistência muscular, eleva a percepção de esforço e prejudica a recuperação térmica. Além de água pura, sódio e potássio vindos da alimentação regular garantem equilíbrio eletrolítico adequado.",
      musclesInvolved: [],
      recommendedExercises: [
        "Água distribuída em goles regulares desde o despertar até a noite",
        "Reposição gradual durante e após treinos longos ou ambientes muito quentes"
      ],
      executionGuidelines: [
        "Observe um indicador prático simples: urina clara (amarelo bem pálido) geralmente sinaliza boa hidratação; muito escura indica necessidade de aumentar a ingestão.",
        "Não tente compensar o dia todo bebendo 1,5 litro de água de uma vez pouco antes de treinar ou dormir."
      ],
      commonMistakes: [
        "Esperar sentir sede intensa — a sede já surge quando existe certo grau de déficit hídrico.",
        "Beber litros demais exatamente antes de dormir prejudicando a qualidade do sono."
      ],
      practicalTips: [
        "Ande com uma garrafa de 500–750 ml próxima na mesa de trabalho e na academia para manter a constância sem esforço."
      ],
      finalSummary: "Hidratação fracionada ao longo do dia (~35–40 ml/kg) evita quedas de força, cãibras e fadiga precoce nas sessões.",
      relatedIds: ["nutricao_fibras", "fisiologia_recuperacao"]
    },
    {
      id: "nutricao_pre_treino",
      title: "Alimentação Pré-Treino (O Que Comer Antes do Treino)",
      category: "nutricao",
      muscleGroup: null,
      anatomicalRegion: null,
      intents: ["nutricao", "pre_treino", "geral"],
      keywords: ["antes do treino", "pre treino", "comer antes", "refeicao pre treino", "energia para treinar"],
      phrases: ["o que comer antes do treino", "alimentacao antes do treino", "café antes do treino", "pre treino natural"],
      directAnswer: "Antes do treino, priorize **carboidratos de boa digestibilidade** somados a uma porção **moderada de proteína**, reduzindo gorduras e fibras excessivas quanto mais perto você estiver da sessão.",
      technicalExplanation: "O objetivo do pré-treino é garantir glicose disponível e conforto gástrico (sem refluxo ou estufamento durante agachamentos/supinos). **1h30 a 3h antes**: cabe uma refeição completa leve (carboidrato complexo + proteína magra). **30 a 60 min antes**: dê preferência a carboidratos simples/rápidos e leves. A hidratação nas horas que antecedem o treino também pesa bastante na energia.",
      musclesInvolved: [],
      recommendedExercises: [
        "Janela 1h30–3h antes: arroz/batata + frango/peixe/ovos, ou pão/aveia + iogurte + fruta",
        "Janela 30–60 min antes (rápido): banana madura, pão branco ou tapioca com geleia/mel, ou vitamina leve de fruta",
        "Se treina muito cedo em jejum: só vá sem comer se se sentir bem disposto e manteve bom aporte na noite anterior; caso falte força, uma fruta rápida já ajuda"
      ],
      executionGuidelines: [
        "Teste alimentos em dias normais e mantenha o que seu estômago digere melhor sem desconforto."
      ],
      commonMistakes: [
        "Fazer refeição pesada e gordurosa 30 min antes de treinar pernas.",
        "Depender exclusivamente de estimulantes/cafeína em dose alta com estômago vazio e quase zero carboidrato."
      ],
      practicalTips: [
        "Lembre-se que as refeições do dia anterior e das horas anteriores abastecem a maior parte do seu glicogênio — uma única refeição pré-treino não faz milagres isolada."
      ],
      finalSummary: "Refeição equilibrada 2h antes ou carboidrato leve 30–60 min antes entrega energia estável sem pesar no estômago.",
      relatedIds: ["nutricao_pos_treino", "nutricao_carboidratos"]
    },
    {
      id: "nutricao_pos_treino",
      title: "Alimentação Pós-Treino e Recuperação Muscular",
      category: "nutricao",
      muscleGroup: null,
      anatomicalRegion: null,
      intents: ["nutricao", "pos_treino", "recuperacao"],
      keywords: ["depois do treino", "pos treino", "apos musculacao", "comer depois", "depois da musculacao", "janela anabolica"],
      phrases: ["o que comer depois do treino", "o que comer depois da musculacao", "alimentacao pos treino", "comer apos o treino"],
      directAnswer: "Após o treino, combine uma **fonte de proteína de boa qualidade (20–40g ou ~0,3–0,4 g/kg)** com **carboidratos** para iniciar a reparação tecidual e repor o glicogênio — sem pânico de precisar comer em 15 minutos, desde que o total do dia seja consistente.",
      technicalExplanation: "Se você fez uma refeição pré-treino adequada 1–3 horas antes, os aminoácidos continuam circulando após o treino e a chamada 'janela anabólica' estende-se por várias horas. Ainda assim, realizar a refeição pós-treino dentro de ~1 a 2 horas (especialmente se treinou em jejum) otimiza síntese proteica, reposição energética e controle do apetite.",
      musclesInvolved: [],
      recommendedExercises: [
        "Refeição completa: arroz ou batata + carne magra/frango/peixe/ovos + legumes/salada",
        "Opção prática: omelete ou sanduíche de pão com frango/ricota + fruta",
        "Ou shake com whey + banana/aveia quando não for possível sentar para comer logo"
      ],
      executionGuidelines: [
        "Inclua também líquidos para repor o suor perdido durante a sessão."
      ],
      commonMistakes: [
        "Achar que tomar só whey com água substitui comida e energia pelo resto da tarde.",
        "Passar horas sem comer após treino intenso em jejum."
      ],
      practicalTips: [
        "O fator mais determinante da recuperação nutricional é o **saldo completo de calorias e proteínas nas 24–48 horas após o treino**, mais do que um minuto exato no relógio."
      ],
      finalSummary: "Proteína de qualidade + carboidratos dentro de 1–2h após o treino (somados à consistência diária) otimizam a recuperação muscular.",
      relatedIds: ["nutricao_pre_treino", "nutricao_proteinas"]
    },
    {
      id: "nutricao_hipertrofia_superavit",
      title: "Superávit Calórico e Dieta para Hipertrofia",
      category: "nutricao",
      muscleGroup: null,
      anatomicalRegion: null,
      intents: ["nutricao", "fisiologia", "hipertrofia"],
      keywords: ["superavit calorico", "superavit", "ganhar massa", "bulking", "calorias", "dieta hipertrofia"],
      phrases: ["como funciona o superavit calorico", "o que e superavit calorico", "dieta para hipertrofia", "quantas calorias comer"],
      directAnswer: "O **superávit calórico** consiste em consumir ligeiramente **mais calorias do que você gasta por dia** (geralmente um excedente moderado de ~200 a 400 kcal/dia), fornecendo energia extra para a construção muscular sem ganho exagerado de gordura.",
      technicalExplanation: "Construir novo tecido muscular demanda energia tanto para a síntese proteica quanto para sustentar treinos mais volumosos. Um superávit **moderado e gradual** favorece o ganho de massa magra com mínimo acúmulo adiposo ('superávits agressivos' de +1000 kcal não aceleram o crescimento muscular além do limite fisiológico — apenas viram estoque de gordura). Como cada pessoa possui gasto basal e rotina própria, não é seguro calcular calorias exatas sem avaliação do gasto energético total.",
      musclesInvolved: [],
      recommendedExercises: [
        "Alimentos minimamente processados ricos em energia e nutrientes: arroz, aveia, carnes/ovos, frutas, leguminosas, azeite e oleaginosas"
      ],
      executionGuidelines: [
        "Garanta proteína adequada (1,6–2,2 g/kg/dia), gorduras essenciais moderadas e preencha a maior parte da energia extra com carboidratos que impulsionam seu treino.",
        "Acompanhe a média semanal do peso corporal e evolução de cargas ao longo de 3–4 semanas para ajustar gradualmente."
      ],
      commonMistakes: [
        "Fazer 'bulking sujo' com excesso de calorias achando que quanto mais peso na balança, mais músculo se ganha.",
        "Mudar de superávit para déficit toda segunda-feira por ansiedade estética."
      ],
      practicalTips: [
        "Um ritmo saudável para praticantes intermediários costuma girar em torno de ~0,25% a 0,5% do peso corporal por semana (um pouco mais rápido apenas em iniciantes muito magros). Procure um **Nutricionista** para prescrição individual."
      ],
      finalSummary: "Superávit leve e controlado (~200–400 kcal acima da manutenção), proteína em dia e progressão no treino formam a base nutricional da hipertrofia.",
      relatedIds: ["nutricao_proteinas", "fisiologia_hipertrofia", "nutricao_organizacao_consistencia"]
    },
    {
      id: "nutricao_organizacao_consistencia",
      title: "Organização Alimentar, Distribuição e Consistência",
      category: "nutricao",
      muscleGroup: null,
      anatomicalRegion: null,
      intents: ["nutricao", "geral"],
      keywords: ["organizar alimentacao", "alimentacao equilibrada", "distribuicao das refeicoes", "consistencia alimentar", "dieta equilibrada", "como montar dieta"],
      phrases: ["como organizar uma alimentacao equilibrada", "como montar uma alimentacao", "distribuicao das refeicoes", "consistencia alimentar"],
      directAnswer: "Organize sua alimentação definindo **3 a 5 horários previsíveis**, montando pratos com base em **alimentos minimamente processados (proteína + carboidrato + vegetais/frutas + gorduras boas)** e mantendo **consistência semanal** sem radicalismos.",
      technicalExplanation: "Dietas extremamente restritivas ou impossíveis de sustentar na rotina geram efeito sanfona e perda de massa magra. A consistência (~80–90% das refeições alinhadas ao objetivo, mantendo flexibilidade consciente nos demais momentos) supera planos 'perfeitos' que duram só 10 dias.",
      musclesInvolved: [],
      recommendedExercises: [
        "Estrutura prática de prato principal: 1/4 proteína magra/completa + 1/4 a 1/2 carboidrato base (arroz, tubérculos, grãos) + 1/4 a 1/2 legumes/salada + pequena fonte de gordura saudável",
        "Planejamento simples antecipado (marmitas ou compras semanais organizadas)"
      ],
      executionGuidelines: [
        "Escolha alimentos acessíveis ao seu orçamento e cultura que você consiga repetir confortavelmente por meses."
      ],
      commonMistakes: [
        "Adotar proibições absolutas ('zero carbo' ou jejuns extremos sem orientação) levando a compulsões no fim de semana.",
        "Ignorar sono e hidratação tentando compensar tudo só na comida."
      ],
      practicalTips: [
        "Para cardápio exato calculado às suas necessidades clínicas, objetivos e exames laboratoriais, consulte sempre um **Nutricionista**."
      ],
      finalSummary: "Refeições distribuídas com proteína em cada momento, base natural ~80–90% do tempo e adesão sustentável trazem resultados reais.",
      relatedIds: ["nutricao_proteinas", "nutricao_hipertrofia_superavit"]
    },
    {
      id: "nutricao_suplementacao",
      title: "Suplementação Baseada em Evidências (Creatina, Whey e Uso Consciente)",
      category: "nutricao",
      muscleGroup: null,
      anatomicalRegion: null,
      intents: ["nutricao", "suplementacao"],
      keywords: ["suplemento", "suplementos", "creatina", "whey", "cafeina", "bcaa", "glutamina"],
      phrases: ["preciso tomar suplemento", "como tomar creatina", "whey ou comida", "quais suplementos funcionam"],
      directAnswer: "Suplementos são **complementos práticos** quando a alimentação, o treino e o sono já têm base — os mais respaldados pela ciência para musculação são a **creatina monohidratada** (força/potência) e proteínas em pó como **whey/albumina/vegetal** por pura conveniência.",
      technicalExplanation: "A **creatina monohidratada** (tipicamente 3 a 5 g/dia de uso contínuo, em qualquer horário do dia) aumenta os estoques de fosfocreatina intramuscular, ajudando a sustentar 1–2 repetições extras em séries intensas e otimizando a recuperação entre séries. O **whey protein** equivale nutricionalmente a proteínas alimentares como frango/ovos/leite em praticidade. Já suplementos como BCAA isolado ou glutamina são geralmente redundantes se sua proteína diária já está batida.",
      musclesInvolved: [],
      recommendedExercises: [
        "Creatina monohidratada (uso diário contínuo, inclusive em dias de descanso)",
        "Proteína em pó (whey/soja/ervilha) apenas se faltar tempo para comer proteína sólida",
        "Cafeína moderada longe do horário de dormir (cuidado para não prejudicar o sono profundo)"
      ],
      executionGuidelines: [
        "Desconfie de 'combos termogênicos extremos' ou promessas milagrosas sem respaldo."
      ],
      commonMistakes: [
        "Gastar alto com vários suplementos sem bater proteína diária, água e horas de sono.",
        "Tomar creatina só nos dias de treino (seu efeito depende de saturação crônica)."
      ],
      practicalTips: [
        "Avalie qualquer suplementação individual com um **Nutricionista ou Médico** caso possua histórico clínico específico."
      ],
      finalSummary: "Foque primeiro em comida, treino e sono; dentre os suplementos, creatina e proteína em pó por praticidade são os que realmente entregam suporte sólido.",
      relatedIds: ["nutricao_proteinas", "nutricao_organizacao_consistencia"]
    },

    // ========================================================================
    // 8. FISIOLOGIA & METODOLOGIA DE TREINAMENTO
    // ========================================================================
    {
      id: "fisiologia_hipertrofia",
      title: "Como Funciona a Hipertrofia Muscular",
      category: "fisiologia",
      muscleGroup: null,
      anatomicalRegion: null,
      intents: ["fisiologia", "hipertrofia", "desenvolvimento"],
      keywords: ["hipertrofia", "como o musculo cresce", "tensao mecanica", "estresse metabolico", "ganhar massa muscular"],
      phrases: ["como funciona a hipertrofia", "o que gera hipertrofia", "como acontece a hipertrofia", "como os musculos crescem"],
      directAnswer: "A **hipertrofia muscular** ocorre quando fibras sofrem **alta tensão mecânica** durante séries próximas à falha técnica, ativando vias de sinalização celular que aumentam a **síntese de proteínas musculares** durante a recuperação (sono + nutrição).",
      technicalExplanation: "O principal estímulo hipertrófico comprovado é a **tensão mecânica** — gerada ao recrutar fibras musculares de alto limiar sob resistência significativa e desaceleração controlada (fase excêntrica). O **estresse metabólico** (acúmulo de metabólitos próximo à falha) atua como estímulo complementar, enquanto dano muscular excessivo NÃO é objetivo e até atrapalha se impedir o volume semanal seguinte. A adaptação acontece **fora da academia**, somando sobrecarga progressiva, volume bem dosado, proteína/calorias adequadas e 7–9h de sono.",
      musclesInvolved: [],
      recommendedExercises: [
        "Série de trabalho entre ~6 e 15–20 repetições levada próximo à falha técnica (deixando ~1 a 2 repetições na reserva)",
        "Exercícios estáveis onde o músculo-alvo seja o fator limitante"
      ],
      executionGuidelines: [
        "Controle a descida (2–3s) e busque mover a carga com intenção firme na subida.",
        "Anote suas cargas e repetições para garantir progressão ao longo das semanas."
      ],
      commonMistakes: [
        "Buscar apenas 'dor muscular tardia extrema' mudando todos os exercícios toda semana sem nunca progredir carga ou repetições.",
        "Dormir 5h por noite achando que o treino sozinho constrói músculo."
      ],
      practicalTips: [
        "Constância mensal + progressão nas anotações de carga do UniFit + sono e proteínas = hipertrofia real."
      ],
      finalSummary: "Alta tensão mecânica próximo à falha técnica + progressão ao longo do tempo + recuperação nutricional e sono geram hipertrofia sólida.",
      relatedIds: ["metodologia_sobrecarga", "metodologia_volume", "fisiologia_recuperacao"]
    },
    {
      id: "metodologia_volume",
      title: "Volume Semanal de Treinamento e Séries",
      category: "metodologia",
      muscleGroup: null,
      anatomicalRegion: null,
      intents: ["volume", "metodologia"],
      keywords: ["volume", "quantas series", "series por semana", "volume semanal", "muitas series", "poucas series"],
      phrases: ["qual o volume ideal", "quantas series fazer por semana", "como organizar o volume", "volume de treino"],
      directAnswer: "A maioria dos praticantes evolui melhor com cerca de **10 a 18 séries válidas por grupo muscular por semana**, ajustadas conforme nível de experiência, qualidade do sono e capacidade de recuperação.",
      technicalExplanation: "Contam como séries válidas apenas séries desafiadoras levadas próximo à falha (RPE 7–9 / 1–3 repetições na reserva). Fazer séries excessivas além da capacidade recuperativa ('junk volume') gera fadiga neural e articular sem ganho proporcional de hipertrofia.",
      musclesInvolved: [],
      recommendedExercises: [
        "Iniciantes: ~8–10 séries/grupo/sem já produzem grandes adaptações",
        "Intermediários: ~10–16 séries/grupo/sem (divididas em 2 sessões)",
        "Avançados em grupos prioritários: ~16–20 séries bem recuperadas"
      ],
      executionGuidelines: [
        "Divida o volume semanal em pelo menos 2 estímulos na semana por grupamento grande sempre que possível (ex: 6 séries na segunda + 6 na quinta rendem melhor técnica que 12 séries em um único dia)."
      ],
      commonMistakes: [
        "Fazer 25–30 séries de peito em um único dia perdendo força total na metade do treino."
      ],
      practicalTips: [
        "Se as cargas estão estagnadas ou caindo por semanas com cansaço crônico, reduza ligeiramente o volume em 20–30% antes de aumentar."
      ],
      finalSummary: "Mais qualidade por série vale mais que séries infinitas: 10–16 séries semanais bem distribuídas e intensas são o ponto ideal para a maioria.",
      relatedIds: ["fisiologia_hipertrofia", "metodologia_sobrecarga"]
    },
    {
      id: "metodologia_sobrecarga",
      title: "Sobrecarga Progressiva com Segurança",
      category: "metodologia",
      muscleGroup: null,
      anatomicalRegion: null,
      intents: ["progressao", "metodologia"],
      keywords: ["sobrecarga", "sobrecarga progressiva", "progredir carga", "aumentar peso", "evoluir carga", "como aumentar carga"],
      phrases: ["como aplicar sobrecarga progressiva", "como progredir no treino", "quando aumentar a carga"],
      directAnswer: "A **sobrecarga progressiva** acontece aumentando gradualmente a exigência mecânica — primeiro dominando a técnica, depois **somando repetições dentro da faixa-alvo** até bater o teto com boa forma, para só então **aumentar ~2% a 5% a carga**.",
      technicalExplanation: "O corpo só cria novo tecido muscular se precisar lidar com demandas maiores ao longo dos meses. O método de **progressão dupla** (ex: trabalhar na faixa 8–12 reps; começar com 8–9 reps e só subir peso quando completar 12 reps limpas em todas as séries principais) protege tendões e garante evolução mensurável.",
      musclesInvolved: [],
      recommendedExercises: [
        "Use o registro série a série do **Treino ao Vivo** do UniFit para consultar sua última carga e tentar superar +1 repetição ou +1–2 kg quando o RPE anterior foi confortável"
      ],
      executionGuidelines: [
        "Nunca sacrifique amplitude ou use balanço lombar apenas para anotar um número maior na anilha."
      ],
      commonMistakes: [
        "Tentar subir 5–10 kg toda semana no supino ou agachamento até quebrar a execução."
      ],
      practicalTips: [
        "Você também progride aumentando controle excêntrico, reduzindo pausas desnecessárias ou realizando o mesmo peso com menor esforço percebido (RPE)."
      ],
      finalSummary: "Técnica constante + bater o teto da faixa de repetições + microaumentos de carga garantem evolução contínua e segura.",
      relatedIds: ["fisiologia_hipertrofia", "metodologia_volume"]
    },
    {
      id: "fisiologia_recuperacao",
      title: "Recuperação Muscular, Descanso Entre Séries e Sono",
      category: "fisiologia",
      muscleGroup: null,
      anatomicalRegion: null,
      intents: ["recuperacao", "fisiologia"],
      keywords: ["recuperacao", "descanso", "descanso entre series", "intervalo", "sono", "overtraining", "deload"],
      phrases: ["tempo de descanso entre series", "como melhorar recuperacao", "importancia do sono no treino", "quantas horas dormir"],
      directAnswer: "O músculo cresce na **recuperação**: respeite intervalos de **90–150s nos exercícios compostos pesados** (60–90s nos isoladores), dê **48–72h de descanso local** entre treinos intensos do mesmo grupo e priorize **7–9 horas de sono**.",
      technicalExplanation: "Descansos curtos demais (ex: 30s no agachamento) acumulam fadiga cardiovascular e reduzem a carga mecânica que você consegue mover na série seguinte. Já no período pós-treino, o sono profundo concentra picos importantes de GH e redução de cortisol, indispensáveis para reparação neuromuscular.",
      musclesInvolved: [],
      recommendedExercises: [
        "Intervalos compostos (agachamento, supino, remada): ~90 a 150 segundos",
        "Intervalos isoladores (rosca, lateral, extensora): ~60 a 90 segundos",
        "Semana de Deload (redução de volume/carga em ~30–40%) a cada 6–10 semanas pesadas se sentir fadiga acumulada"
      ],
      executionGuidelines: [
        "Use o cronômetro automático de descanso do Modo ao Vivo do UniFit para manter regularidade entre as séries."
      ],
      commonMistakes: [
        "Treinar o mesmo músculo exausto todos os dias sem permitir reconstrução.",
        "Conversar 5 minutos entre séries de isoladores perdendo o ritmo da sessão."
      ],
      practicalTips: [
        "Se notar queda persistente de força, humor irritado e articulações doloridas, priorize sono e faça 4–7 dias de treino mais leve (deload)."
      ],
      finalSummary: "Intervalos adequados recuperam a força entre séries; 48–72h por grupo muscular e 7–9h de sono transformam o treino em crescimento real.",
      relatedIds: ["fisiologia_hipertrofia", "metodologia_volume"]
    },
    {
      id: "metodologia_divisoes",
      title: "Divisões de Treino (Full Body, Upper/Lower, PPL, ABC, ABCD, ABCDE)",
      category: "metodologia",
      muscleGroup: null,
      anatomicalRegion: null,
      intents: ["divisoes", "metodologia"],
      keywords: ["divisao", "divisoes", "full body", "upper lower", "upper", "ppl", "push pull legs", "abc", "abcd", "abcde", "melhor divisao"],
      phrases: ["qual a melhor divisao de treino", "como escolher divisao", "diferenca entre abc e ppl", "divisoes de treino"],
      directAnswer: "A melhor divisão é aquela que se adapta aos **seus dias reais disponíveis na semana**, permitindo estimular cada músculo **~1,5 a 2x/semana** com boa recuperação — não existe uma única fórmula mágica.",
      technicalExplanation: "A escolha segue a frequência disponível:\n• **2–3 dias:** Full Body ou ABC.\n• **4 dias:** Upper/Lower (2x por semana cada região) ou ABCD.\n• **5 dias:** PPL + Upper/Lower ou ABCDE (alto foco específico por sessão).\n• **6 dias:** Push/Pull/Legs (PPL 2x).",
      musclesInvolved: [],
      recommendedExercises: [
        "Use a opção **Automática (Recomendada)** no Perfil do UniFit para que o algoritmo escolha e gere a divisão ideal para seus dias e objetivo."
      ],
      executionGuidelines: [
        "Evite montar divisões de 5–6 dias se você só consegue ir à academia 3 vezes na semana — a frequência por músculo cairia demais."
      ],
      commonMistakes: [
        "Copiar a divisão de um fisiculturista de 6 dias indo apenas 3x na semana."
      ],
      practicalTips: [
        "A constância no plano escolhido por 8–12 semanas pesa muito mais que trocar de divisão toda segunda-feira."
      ],
      finalSummary: "Ajuste a divisão (Full Body, Upper/Lower, PPL, ABC, ABCD ou ABCDE) aos seus dias disponíveis reais para sustentar frequência e recuperação.",
      relatedIds: ["metodologia_volume", "fisiologia_recuperacao"]
    }
  ];

  // ========================================================================
  // LEXICONS & ALIASES PARA INTERPRETAÇÃO SEMÂNTICA
  // ========================================================================
  const MUSCLE_PATTERNS = [
    { group: "peito", weight: 10, patterns: ["peito", "peitoral", "peitorais", "clavicular", "esternocostal", "supino", "crucifixo", "peck deck", "crossover"] },
    { group: "costas", weight: 10, patterns: ["costas", "dorsal", "dorsais", "latissimo", "romboide", "romboides", "redondo maior", "eretor da espinha", "eretores", "lombar", "parte baixa das costas", "largura das costas", "espessura das costas", "puxada", "barra fixa", "remada", "pulldown", "asa"] },
    { group: "trapezio", weight: 11, patterns: ["trapezio", "encolhimento", "shrug"] },
    { group: "ombros", weight: 10, patterns: ["ombro", "ombros", "deltoide", "deltoides", "manguito", "manguito rotador", "elevacao lateral", "elevacao frontal", "face pull", "crucifixo invertido"] },
    { group: "biceps", weight: 10, patterns: ["biceps", "biceps braquial", "braquial", "braquiorradial", "rosca direta", "rosca inclinada", "rosca martelo", "rosca alternada", "rosca scott", "rosca inversa"] },
    { group: "triceps", weight: 10, patterns: ["triceps", "triceps braquial", "cabeca longa", "cabeca lateral", "cabeca medial", "triceps frances", "triceps corda", "triceps testa", "pushdown", "extensao acima da cabeca", "tchauzinho"] },
    { group: "antebraco", weight: 10, patterns: ["antebraco", "antebracos", "flexao de punho", "extensao de punho", "forca de pegada", "grip"] },
    { group: "quadriceps", weight: 11, patterns: ["quadriceps", "vasto medial", "vasto lateral", "vasto intermedio", "reto femoral", "frente da coxa", "perna da frente", "cadeira extensora", "extensora", "agachamento", "leg press", "hack"] },
    { group: "posteriores", weight: 11, patterns: ["posterior", "posteriores", "posterior de coxa", "posteriores de coxa", "isquiotibiais", "isquiotibial", "coxa de tras", "biceps femoral", "semitendineo", "semimembranaceo", "mesa flexora", "cadeira flexora", "stiff", "rdl"] },
    { group: "gluteos", weight: 11, patterns: ["gluteo", "gluteos", "gluteo maximo", "gluteo medio", "bumbum", "hip thrust", "elevacao pelvica", "bulgaro"] },
    { group: "panturrilhas", weight: 11, patterns: ["panturrilha", "panturrilhas", "gastrocnemio", "soleo", "gemeos", "batata da perna", "joelhos estendidos", "joelhos flexionados", "joelho estendido", "joelho flexionado"] },
    { group: "adutores_abdutores", weight: 11, patterns: ["adutor", "adutores", "abdutor", "abdutores", "cadeira adutora", "cadeira abdutora", "parte interna da coxa"] },
    { group: "abdomen", weight: 10, patterns: ["abdomen", "abdominal", "abdominais", "reto abdominal", "tanquinho", "obliquo", "obliquos", "core", "transverso", "prancha", "pallof", "dead bug", "estabilizacao", "estabilizadores"] }
  ];

  const REGION_PATTERNS = [
    { region: "clavicular", groups: ["peito"], patterns: ["parte superior", "peito superior", "regiao superior", "peito de cima", "clavicular", "inclinado", "acima", "porcao superior"] },
    { region: "esternal", groups: ["peito"], patterns: ["regiao media", "meio do peito", "miolo do peito", "esternocostal", "esternal", "plano", "reto"] },
    { region: "inferior", groups: ["peito"], patterns: ["parte inferior", "peito inferior", "parte de baixo", "peito de baixo", "fibras inferiores", "declinado", "polia alta", "paralelas"] },

    { region: "largura", groups: ["costas"], patterns: ["largura", "largas", "abrir", "formato em v", "asa", "latissimo", "redondo maior", "puxada alta", "barra fixa", "pulldown"] },
    { region: "espessura", groups: ["costas"], patterns: ["espessura", "densa", "densidade", "miolo", "meio das costas", "regiao media", "regiao superior das costas", "romboide", "romboides", "remada"] },
    { region: "lombar", groups: ["costas", "abdomen"], patterns: ["lombar", "parte baixa", "parte inferior das costas", "regiao baixa das costas", "eretor da espinha", "eretores", "banco romano", "hiperextensao", "bird dog"] },

    { region: "lateral", groups: ["ombros"], patterns: ["lateral", "largura do ombro", "ombros largos", "meio do ombro", "acromial", "elevacao lateral"] },
    { region: "posterior", groups: ["ombros"], patterns: ["posterior", "parte de tras do ombro", "tras do ombro", "crucifixo invertido", "face pull"] },
    { region: "anterior_manguito", groups: ["ombros"], patterns: ["anterior", "frente do ombro", "manguito", "rotador", "rotacao externa"] },

    { region: "comparacao_ombro", groups: ["biceps"], patterns: ["diferenca", "rosca direta e rosca inclinada", "direta vs inclinada", "inclinada e direta"] },
    { region: "braquial", groups: ["biceps"], patterns: ["braquial", "braquiorradial", "martelo", "pegada neutra", "rosca inversa", "pronada"] },

    { region: "cabeca_longa", groups: ["triceps"], patterns: ["cabeca longa", "porcao longa", "acima da cabeca", "overhead", "frances", "testa"] },
    { region: "cabeca_lateral_medial", groups: ["triceps"], patterns: ["cabeca lateral", "cabeca medial", "lateral do triceps", "pushdown", "corda", "ferradura"] },

    { region: "vasto_medial", groups: ["quadriceps"], patterns: ["vasto medial", "vmo", "gota", "perto do joelho"] },
    { region: "comparacao", groups: ["quadriceps", "posteriores"], patterns: ["diferenca", " vs ", "versus", " ou ", "comparacao", "substitui"] },

    { region: "hip_thrust", groups: ["gluteos"], patterns: ["hip thrust", "elevacao pelvica", "como fazer hip", "executar hip"] },
    { region: "gastrocnemio_soleo", groups: ["panturrilhas"], patterns: ["gastrocnemio", "soleo", "joelhos estendidos", "joelho estendido", "joelhos flexionados", "joelho flexionado", "sentado", "em pe"] },

    { region: "reto_abdominal", groups: ["abdomen"], patterns: ["reto abdominal", "tanquinho", "supra", "infra", "definir", "gomos"] },
    { region: "core", groups: ["abdomen"], patterns: ["core", "estabilizacao", "estabilizadores", "prancha", "pallof", "anti rotacao", "anti extensao", "bracing"] }
  ];

  // Instruções biomecânicas ricas extras para exercícios citados no prompt que complementam o catálogo principal
  const EXTRA_EXERCISES_BIOMECHANICS = [
    {
      id: "supino_declinado",
      name: "Supino Declinado",
      aliases: ["supino declinado"],
      category: "Peito",
      equipment: "Barra / Halteres / Banco Declinado",
      musclesWorkedList: ["Peitoral Maior (fibras inferiores e esternocostais)", "Tríceps Braquial", "Deltoide Anterior"],
      startingPosture: "Deitado no banco com declinação suave (~15°), pernas firmemente travadas no apoio, escápulas aduzidas e deprimidas.",
      instructions: [
        "Ajuste a trava das pernas para impedir que o corpo deslize no banco.",
        "Retraia e abaixe os ombros contra o estofado antes de retirar a barra ou posicionar os halteres.",
        "Desça controladamente em direção à linha inferior do peitoral (próximo ao processo xifoide) com cotovelos a ~45°.",
        "Empurre para cima de forma firme sem desencostar ombros nem glúteos do banco."
      ],
      breathing: "Inspire descendo com controle (2–3s) e expire ao empurrar.",
      commonMistakes: [
        "Usar declinação exagerada (>30°), causando desconforto na cabeça sem ganho muscular proporcional.",
        "Deixar os cotovelos abrirem demais a 90° em direção às orelhas."
      ],
      safetyTips: ["Prefira iniciar com halteres ou máquina declinada se treinar sozinho."]
    },
    {
      id: "barra_fixa",
      name: "Barra Fixa (Pull-Up / Chin-Up)",
      aliases: ["barra fixa", "pull up", "chin up"],
      category: "Costas",
      equipment: "Barra Fixa",
      musclesWorkedList: ["Latíssimo do Dorso", "Redondo Maior", "Trapézio Inferior e Romboides", "Bíceps Braquial e Braquial"],
      startingPosture: "Pendurado na barra em pegada pronada (padrão) ou neutra/supinada um pouco além dos ombros, core firme evitando balanços.",
      instructions: [
        "Inicie com braços quase estendidos e escápulas ativas (sem soltar totalmente as articulações).",
        "Deprima as escápulas (afaste os ombros das orelhas) antes de puxar.",
        "Puxe o peito em direção à barra direcionando os cotovelos para baixo e para os lados.",
        "Desça em 2–3 segundos controlando todo o retorno."
      ],
      breathing: "Expire durante a subida e inspire controlando a descida.",
      commonMistakes: [
        "Balançar as pernas (kipping) para vencer a metade inicial.",
        "Projetar os ombros e queixo para frente no topo em vez de abrir o peito para a barra."
      ],
      safetyTips: ["Se ainda não completa 6–8 repetições limpas, utilize máquina Graviton, elástico ou puxada na polia."]
    },
    {
      id: "pulldown_polia",
      name: "Pulldown na Polia Alta com Braços Estendidos",
      aliases: ["pulldown na polia", "pulldown corda", "pulldown barra", "pullover na polia"],
      category: "Costas",
      equipment: "Polia Alta",
      musclesWorkedList: ["Latíssimo do Dorso", "Redondo Maior", "Tríceps (cabeça longa como estabilizador)", "Core"],
      startingPosture: "Em pé diante da polia alta, tronco levemente inclinado (~20°–30°), braços estendidos acima à frente com leve destrave de cotovelo.",
      instructions: [
        "Mantenha a coluna neutra, ombros encaixados (longe das orelhas) e leve flexão fixa dos cotovelos.",
        "Puxe a barra ou corda em arco descendente levando os braços até a linha das coxas usando a extensão do ombro.",
        "Segure 1s sentindo o latíssimo contrair e retorne devagar até o alongamento acima da cabeça sem dobrar os cotovelos como tríceps."
      ],
      breathing: "Expire puxando em direção às coxas; inspire controlando a volta.",
      commonMistakes: [
        "Dobrar e estender os cotovelos a cada repetição transformando o exercício em tríceps pushdown.",
        "Usar peso demais arredondando a coluna torácica."
      ],
      safetyTips: ["Use carga moderada que mantenha o arco puro do ombro."]
    },
    {
      id: "cadeira_flexora",
      name: "Cadeira Flexora",
      aliases: ["cadeira flexora"],
      category: "Posterior",
      equipment: "Máquina",
      musclesWorkedList: ["Semitendíneo e Semimembranáceo", "Bíceps Femoral (cabeça longa e curta)", "Gastrocnêmio (auxiliar leve)"],
      startingPosture: "Sentado com quadril firme no assento, trava superior ajustada confortavelmente sobre as coxas e rolo posterior acima dos calcanhares.",
      instructions: [
        "Alinhe a articulação do joelho exatamente ao eixo de rotação da máquina.",
        "Inicie com as pernas estendidas na frente (excelente alongamento por manter o quadril flexionado).",
        "Puxe os calcanhares para baixo e para trás com força controlada até flexão máxima.",
        "Retorne em 2–3 segundos resistindo ao peso sem desencostar a lombar."
      ],
      breathing: "Expire na flexão (puxada); inspire retornando.",
      commonMistakes: [
        "Deixar os pés 'frouxos' ou tirar os glúteos do banco.",
        "Soltar o peso de volta no alongamento sem controle excêntrico."
      ],
      safetyTips: ["Ajuste corretamente o rolo acima do tendão calcâneo para não pressionar o tornozelo."]
    }
  ];

  // Tópicos de recusa / fora de escopo fitness (evita alucinações ou mistura com temas aleatórios)
  const OUT_OF_SCOPE_KEYWORDS = [
    "previsao do tempo", "vai chover", "clima hoje", "temperatura hoje",
    "futebol", "brasileirao", "libertadores", "placar", "gol",
    "politica", "eleicao", "presidente", "governo", "imposto", "dolar", "bitcoin", "criptomoeda", "bolsa de valores",
    "javascript", "python", "html", "css", "programacao", "codigo fonte", "sql",
    "filme", "novela", "serie netflix", "musica", "horoscopo", "signo",
    "consertar carro", "mecanica automotiva", "receita de bolo"
  ];

  const UNSAFE_EXTREME_KEYWORDS = [
    "anabolizante", "esteroides", "trembolona", "oxandrolona", "durateston", "deca", "gh injetavel", "ciclo de", "tpc",
    "dieta 500 kcal", "jejum 7 dias", "passar fome", "vomitar", "laxante para emagrecer", "remedio controlado"
  ];

  const GENERIC_AMBIGUOUS_PHRASES = new Set([
    "como melhorar", "como fazer", "qual melhor", "qual o melhor", "qual melhor exercicio",
    "quais exercicios sao melhores", "quais os melhores exercicios", "quais exercicios fazer",
    "o que fazer", "me ajuda", "estou com duvida",
    "parte superior", "e a parte superior", "parte inferior", "e a parte inferior",
    "parte de baixo", "e a parte de baixo", "parte de cima", "e a parte de cima",
    "como executar", "como treinar", "qual devo escolher", "como desenvolver", "o que comer"
  ]);

  const FOLLOWUP_TRIGGERS = [
    "e a parte", "e o ", "e a ", "e os ", "e as ", "e para ", "e na ", "e no ",
    "quais exercicios", "melhores exercicios", "como executar", "como fazer", "como realiza",
    "quais os erros", "erros comuns", "quanto descansar", "quantas series", "e depois", "e antes",
    "e a largura", "e a espessura", "e a lombar", "e a cabeca", "e o vasto", "e o soleo", "e a diferenca",
    "qual a diferenca", "me de exemplos", "pode substituir", "outras opcoes", "e quanto a"
  ];

  class UniFitAIAssistant {
    static IS_GENERATIVE_AI_CONNECTED = false;

    static KNOWLEDGE_BASE = KNOWLEDGE_BASE;

    static _context = {
      lastCategory: null,
      lastMuscleGroup: null,
      lastRegion: null,
      lastTopicId: null,
      lastExerciseId: null,
      lastIntent: null,
      history: []
    };

    static getContext() {
      return { ...this._context, history: [...this._context.history] };
    }

    static resetContext() {
      this._context = {
        lastCategory: null,
        lastMuscleGroup: null,
        lastRegion: null,
        lastTopicId: null,
        lastExerciseId: null,
        lastIntent: null,
        history: []
      };
    }

    static normalizeText(str) {
      return String(str || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[?!.,;:()"]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
    }

    static _hasTerm(normQuery, term) {
      const cleanTerm = this.normalizeText(term);
      if (!cleanTerm) return false;
      const paddedQ = ` ${normQuery} `;
      const paddedT = ` ${cleanTerm} `;
      return paddedQ.includes(paddedT) || (cleanTerm.length >= 5 && normQuery.includes(cleanTerm));
    }

    static _detectMuscleGroup(normQuery) {
      let bestGroup = null;
      let bestHits = 0;

      // Proteção específica: "lombar" / "parte baixa das costas" / "eretor" -> sempre "costas" (região lombar)
      if (this._hasTerm(normQuery, "lombar") || this._hasTerm(normQuery, "eretor") || normQuery.includes("parte baixa das costas") || normQuery.includes("parte inferior das costas")) {
        return { muscleGroup: "costas", confidence: 99, allDetected: ["costas"] };
      }

      // Proteção específica: "deltoide posterior" / "ombro posterior" nunca deve confundir com "posteriores de coxa"
      if (
        normQuery.includes("deltoide posterior") ||
        normQuery.includes("ombro posterior") ||
        normQuery.includes("posterior de ombro") ||
        normQuery.includes("parte de tras do ombro")
      ) {
        return { muscleGroup: "ombros", confidence: 99, allDetected: ["ombros"] };
      }

      const mentionsShoulder = this._hasTerm(normQuery, "deltoide") || this._hasTerm(normQuery, "deltoides") || this._hasTerm(normQuery, "ombro") || this._hasTerm(normQuery, "ombros");
      const detected = [];
      for (const entry of MUSCLE_PATTERNS) {
        let hits = 0;
        for (const p of entry.patterns) {
          if (entry.group === "posteriores" && p === "posterior" && mentionsShoulder) continue;
          if (this._hasTerm(normQuery, p)) {
            hits += p.includes(" ") ? entry.weight * 1.8 : entry.weight;
          }
        }
        if (hits > 0) {
          detected.push({ group: entry.group, score: hits });
          if (hits > bestHits) {
            bestHits = hits;
            bestGroup = entry.group;
          }
        }
      }

      return {
        muscleGroup: bestGroup,
        confidence: bestHits,
        allDetected: detected.sort((a, b) => b.score - a.score).map(d => d.group)
      };
    }

    static _detectRegion(normQuery, muscleGroup) {
      let bestRegion = null;
      let bestScore = 0;

      for (const item of REGION_PATTERNS) {
        if (muscleGroup && !item.groups.includes(muscleGroup)) continue;
        let score = 0;
        for (const p of item.patterns) {
          if (this._hasTerm(normQuery, p)) {
            score += p.includes(" ") ? 20 : 10;
          }
        }
        if (score > bestScore) {
          bestScore = score;
          bestRegion = item.region;
        }
      }

      return bestRegion;
    }

    static _detectIntent(normQuery) {
      if (
        normQuery.includes("diferenca") ||
        normQuery.includes(" vs ") ||
        normQuery.includes("versus") ||
        /\bentre\b.+\be\b/.test(normQuery)
      ) {
        return "diferenca";
      }
      if (
        normQuery.includes("substituir") ||
        normQuery.includes("alternativa") ||
        normQuery.includes("trocar") ||
        normQuery.includes("nao posso fazer") ||
        normQuery.includes("posso trocar")
      ) {
        return "substituicao";
      }
      if (
        normQuery.includes("executar") ||
        normQuery.includes("execucao") ||
        normQuery.includes("postura") ||
        normQuery.includes("alinhamento") ||
        normQuery.includes("tecnica") ||
        normQuery.includes("respiracao") ||
        normQuery.includes("como fazer ") ||
        normQuery.includes("como realizar") ||
        normQuery.includes("biomecanica")
      ) {
        return "execucao";
      }
      if (normQuery.includes("erro") || normQuery.includes("erros") || normQuery.includes("evitar")) {
        return "erros";
      }
      if (normQuery.includes("quais exercicios") || normQuery.includes("melhores exercicios") || normQuery.includes("exercicio ideal")) {
        return "exercicios";
      }
      if (
        normQuery.includes("comer") ||
        normQuery.includes("alimenta") ||
        normQuery.includes("dieta") ||
        normQuery.includes("proteina") ||
        normQuery.includes("carboidrato") ||
        normQuery.includes("carbo") ||
        normQuery.includes("gordura") ||
        normQuery.includes("lipid") ||
        normQuery.includes("fibra") ||
        normQuery.includes("agua") ||
        normQuery.includes("hidrat") ||
        normQuery.includes("superavit") ||
        normQuery.includes("caloria") ||
        normQuery.includes("pre treino") ||
        normQuery.includes("pos treino") ||
        normQuery.includes("nutri") ||
        normQuery.includes("suplement") ||
        normQuery.includes("creatina") ||
        normQuery.includes("whey")
      ) {
        return "nutricao";
      }
      if (normQuery.includes("hipertrofia") || normQuery.includes("tensao mecanica") || normQuery.includes("como o musculo cresce")) {
        return "fisiologia";
      }
      if (normQuery.includes("funcao") || normQuery.includes("para que serve")) {
        return "funcao";
      }
      if (normQuery.includes("volume") || normQuery.includes("quantas series")) {
        return "volume";
      }
      if (normQuery.includes("sobrecarga") || normQuery.includes("progredir") || normQuery.includes("aumentar carga")) {
        return "progressao";
      }
      if (normQuery.includes("recuperacao") || normQuery.includes("descanso") || normQuery.includes("sono") || normQuery.includes("intervalo") || normQuery.includes("overtraining")) {
        return "recuperacao";
      }
      if (normQuery.includes("divisao") || normQuery.includes("divisoes") || normQuery.includes("full body") || normQuery.includes("upper") || normQuery.includes("ppl") || normQuery.includes("abc")) {
        return "divisoes";
      }
      return "desenvolvimento";
    }

    static findMatchingExercise(normalizedQuery) {
      const db = (window.UniFitExerciseService ? window.UniFitExerciseService.getAll() : window.EXERCISES_DATABASE) || [];
      const allCandidates = [...db, ...EXTRA_EXERCISES_BIOMECHANICS];
      if (allCandidates.length === 0) return null;

      // Palavras genéricas de categoria/aparelho que não identificam um exercício específico sozinhas
      const genericWords = new Set([
        "peito", "peitoral", "costas", "dorsal", "ombro", "ombros", "deltoide",
        "biceps", "triceps", "perna", "pernas", "quadriceps", "posterior", "posteriores",
        "gluteo", "gluteos", "panturrilha", "abdomen", "abdominal",
        "barra", "halter", "halteres", "polia", "maquina", "banco", "cabo",
        "alta", "baixa", "reto", "inclinado", "livre", "unilateral", "como", "fazer", "executar",
        "melhorar", "desenvolver", "aumentar", "parte", "superior", "inferior", "largura", "espessura"
      ]);

      let bestMatch = null;
      let bestScore = 0;

      const queryTokens = normalizedQuery.split(/\s+/).filter(w => w.length >= 3);

      for (const ex of allCandidates) {
        const exName = this.normalizeText(ex.name);
        const coreExName = exName.replace(/\s*\(.*?\)\s*/g, " ").replace(/\s+/g, " ").trim();

        if (normalizedQuery.includes(coreExName) && coreExName.length >= 6) {
          return ex;
        }
        if (Array.isArray(ex.aliases)) {
          for (const al of ex.aliases) {
            const normAl = this.normalizeText(al);
            if (normAl && normalizedQuery.includes(normAl)) {
              return ex;
            }
          }
        }

        const exTokens = coreExName.split(/\s+/).filter(w => w.length >= 3);
        let specificOverlap = 0;
        let totalScore = 0;

        for (const qt of queryTokens) {
          const matchedToken = exTokens.find(et => et === qt || (et.length >= 5 && qt.length >= 5 && (et.includes(qt) || qt.includes(et))));
          if (matchedToken) {
            if (!genericWords.has(matchedToken)) {
              specificOverlap += 1;
              totalScore += 30;
            } else {
              totalScore += 8;
            }
          }
        }

        // Exige pelo menos 1 palavra específica do exercício (ou nome com >=2 termos específicos)
        if (specificOverlap >= 1 && totalScore > bestScore) {
          bestScore = totalScore;
          bestMatch = ex;
        }
      }

      return bestScore >= 38 ? bestMatch : null;
    }

    static _isQuestionAboutSpecificExercise(normQuery, matchedEx) {
      if (!matchedEx) return false;
      const explicitExKeywords = [
        "como fazer", "como executar", "execucao", "tecnica", "postura",
        "hip thrust", "stiff", "mesa flexora", "cadeira extensora",
        "supino reto", "supino declinado", "remada curvada", "remada serrote",
        "rosca direta", "rosca inclinada", "rosca martelo", "triceps frances",
        "triceps corda", "triceps testa", "elevacao lateral", "crucifixo invertido",
        "agachamento livre", "agachamento bulgaro", "leg press", "barra fixa", "pulldown", "prancha"
      ];
      if (normQuery.includes("diferenca")) return false;
      if (explicitExKeywords.some(k => normQuery.includes(k))) return true;
      // Se nome quase exato do exercício foi citado sem perguntar "parte superior/inferior/largura/espessura"
      const coreName = this.normalizeText(matchedEx.name).replace(/\s*\(.*?\)\s*/g, "").trim();
      return normQuery.includes(coreName);
    }

    static _isOutOfScope(normQuery, detectedMuscle, detectedIntent) {
      if (OUT_OF_SCOPE_KEYWORDS.some(k => normQuery.includes(k))) {
        return { outOfScope: true, reason: "off_topic" };
      }
      if (UNSAFE_EXTREME_KEYWORDS.some(k => normQuery.includes(k))) {
        return { outOfScope: true, reason: "unsafe_practice" };
      }
      return { outOfScope: false, reason: null };
    }

    static _isGreetingOnly(normQuery) {
      const greetings = ["oi", "ola", "olá", "bom dia", "boa tarde", "boa noite", "e ai", "tudo bem", "opa", "salve", "ajuda", "menu"];
      const tokens = normQuery.split(/\s+/).filter(Boolean);
      return tokens.length <= 3 && greetings.some(g => normQuery === this.normalizeText(g) || normQuery.startsWith(this.normalizeText(g)));
    }

    static _isFollowUpQuery(normQuery, detectedMuscle) {
      if (detectedMuscle.muscleGroup) return false;
      return FOLLOWUP_TRIGGERS.some(t => normQuery.includes(t)) || normQuery.split(/\s+/).length <= 5;
    }

    static analyzeQuery(userQuery) {
      const rawQ = String(userQuery || "").trim();
      const q = this.normalizeText(rawQ);

      const scopeCheck = this._isOutOfScope(q);
      const muscleInfo = this._detectMuscleGroup(q);
      let muscleGroup = muscleInfo.muscleGroup;
      let intent = this._detectIntent(q);
      let region = this._detectRegion(q, muscleGroup);
      let usedContext = false;
      let isFollowUp = false;

      // Pergunta de comparação entre dois tópicos conhecidos (ex: mesa flexora vs stiff, agachamento vs extensora, rosca direta vs inclinada)
      const isComparison = intent === "diferenca";

      // Checa follow-up usando contexto da conversa anterior quando não há novo grupo explícito
      if (!muscleGroup && intent !== "nutricao" && intent !== "volume" && intent !== "progressao" && intent !== "recuperacao" && intent !== "divisoes" && intent !== "fisiologia") {
        if (this._isFollowUpQuery(q, muscleInfo)) {
          if (this._context.lastCategory === "nutricao" && (q.includes("depois") || q.includes("antes") || q.includes("quanto") || q.includes("fonte") || q.includes("erro"))) {
            intent = "nutricao";
            isFollowUp = true;
            usedContext = true;
          } else if (this._context.lastMuscleGroup) {
            muscleGroup = this._context.lastMuscleGroup;
            region = this._detectRegion(q, muscleGroup) || this._context.lastRegion;
            isFollowUp = true;
            usedContext = true;
          } else if (this._context.lastExerciseId && (intent === "execucao" || intent === "erros" || intent === "substituicao")) {
            isFollowUp = true;
            usedContext = true;
          }
        }
      }

      // Se usuário perguntar sobre "perna" / "pernas" genérico sem especificar região
      const mentionsGenericLeg = this._hasTerm(q, "perna") || this._hasTerm(q, "pernas") || this._hasTerm(q, "membros inferiores");
      const vagueRegionWithoutGroup = !muscleGroup && (
        q.includes("parte superior") || q.includes("parte inferior") ||
        q.includes("parte de cima") || q.includes("parte de baixo") ||
        GENERIC_AMBIGUOUS_PHRASES.has(q)
      );

      const isAmbiguous = !scopeCheck.outOfScope && !this._isGreetingOnly(q) && !muscleGroup && !isComparison &&
        intent !== "nutricao" && intent !== "volume" && intent !== "progressao" && intent !== "recuperacao" && intent !== "divisoes" && intent !== "fisiologia" &&
        !this.findMatchingExercise(q) &&
        (vagueRegionWithoutGroup || mentionsGenericLeg || q.split(/\s+/).length <= 3);

      const bestEntry = (!scopeCheck.outOfScope && !isAmbiguous)
        ? this._selectBestEntry(q, muscleGroup, region, intent)
        : null;

      return {
        normalizedQuery: q,
        category: bestEntry ? bestEntry.category : (intent === "nutricao" ? "nutricao" : "musculacao"),
        muscleGroup: muscleGroup || (bestEntry ? bestEntry.muscleGroup : null),
        anatomicalRegion: region || (bestEntry ? bestEntry.anatomicalRegion : null),
        intent,
        usedContext,
        isFollowUp,
        isAmbiguous,
        mentionsGenericLeg,
        isOutOfScope: scopeCheck.outOfScope,
        outOfScopeReason: scopeCheck.reason,
        entryId: bestEntry ? bestEntry.id : null,
        entry: bestEntry
      };
    }

    static _selectBestEntry(normQuery, muscleGroup, region, intent) {
      let bestEntry = null;
      let bestScore = -Infinity;

      for (const entry of KNOWLEDGE_BASE) {
        // Guardião estrito de grupo muscular: nunca misturar grupo perguntado com outro
        if (muscleGroup && entry.muscleGroup && entry.muscleGroup !== muscleGroup) {
          continue;
        }
        // Se perguntou sobre grupo muscular específico, não aceitar entrada sem grupo (a menos que seja intenção de volume/recuperação/divisão explícita)
        if (muscleGroup && !entry.muscleGroup && !["volume", "progressao", "recuperacao", "divisoes"].includes(intent)) {
          continue;
        }
        // Se não há grupo muscular e a intenção é nutrição/metodologia/fisiologia, evita cair em músculo específico
        if (!muscleGroup && entry.muscleGroup && intent === "nutricao") {
          continue;
        }

        let score = 0;

        if (muscleGroup && entry.muscleGroup === muscleGroup) {
          score += 50;
        }

        if (region) {
          if (entry.anatomicalRegion === region) {
            score += 55;
          } else if (entry.anatomicalRegion && entry.anatomicalRegion !== "geral") {
            score -= 40;
          }
        } else if (entry.anatomicalRegion === "geral") {
          score += 18;
        }

        if (entry.intents && entry.intents.includes(intent)) {
          score += 24;
        }

        for (const phrase of (entry.phrases || [])) {
          const np = this.normalizeText(phrase);
          if (np && normQuery.includes(np)) {
            score += 36;
          }
        }

        for (const kw of (entry.keywords || [])) {
          if (this._hasTerm(normQuery, kw)) {
            score += kw.includes(" ") ? 18 : 10;
          }
        }

        // Prevenção extra para follow-up nutricional ("e depois do treino?")
        if (intent === "nutricao" && this._hasTerm(normQuery, "depois") && entry.id === "nutricao_pos_treino") {
          score += 45;
        }
        if (intent === "nutricao" && this._hasTerm(normQuery, "antes") && entry.id === "nutricao_pre_treino") {
          score += 45;
        }

        if (score > bestScore && score >= 25) {
          bestScore = score;
          bestEntry = entry;
        }
      }

      return bestEntry;
    }

    static _validateResponseRelevance(analysis, candidateEntry, responseText) {
      if (!candidateEntry) return true;
      // Regra 1: Grupo muscular explícito nunca pode diferir da entrada selecionada
      if (analysis.muscleGroup && candidateEntry.muscleGroup && analysis.muscleGroup !== candidateEntry.muscleGroup) {
        return false;
      }
      // Regra 2: Separação explícita Lombar vs Largura das Costas
      if (analysis.anatomicalRegion === "lombar" && candidateEntry.id === "costas_largura") {
        return false;
      }
      if (analysis.anatomicalRegion === "largura" && candidateEntry.id === "costas_lombar") {
        return false;
      }
      // Regra 3: Região superior vs inferior do peito nunca cruzam
      if (analysis.anatomicalRegion === "clavicular" && candidateEntry.id === "peito_inferior") {
        return false;
      }
      if (analysis.anatomicalRegion === "inferior" && candidateEntry.id === "peito_superior") {
        return false;
      }
      return Boolean(responseText && responseText.trim().length > 20);
    }

    static _formatKnowledgeEntry(entry, analysis, user) {
      const isShortFollowUp = analysis.isFollowUp && (analysis.intent === "exercicios" || analysis.intent === "erros" || analysis.intent === "execucao");
      const parts = [];

      parts.push(`📘 **${entry.title}**`);

      // Personalização conservadora de peso apenas na nutrição quando usuário logado tem peso real
      let extraPersonal = "";
      if (entry.category === "nutricao" && user && user.weight) {
        if (entry.id === "nutricao_proteinas") {
          const pLow = Math.round(user.weight * 1.6);
          const pHigh = Math.round(user.weight * 2.2);
          extraPersonal = `\n\n📌 **Referência aproximada para seu perfil (${user.weight} kg):** cerca de **${pLow} g a ${pHigh} g/dia** (estimativa educacional; ajuste individual com Nutricionista).`;
        } else if (entry.id === "nutricao_hidratacao") {
          const wLow = (user.weight * 0.035).toFixed(1);
          const wHigh = (user.weight * 0.04).toFixed(1);
          extraPersonal = `\n\n📌 **Referência aproximada (${user.weight} kg):** entre **${wLow} L e ${wHigh} L/dia** mais reposição de suor.`;
        }
      }

      if (isShortFollowUp && analysis.intent === "exercicios" && entry.recommendedExercises.length > 0) {
        parts.push(`**1. Resposta Direta:**\n${entry.directAnswer}`);
        parts.push(`**2. Músculos Envolvidos:**\n${entry.musclesInvolved.map(m => `• ${m}`).join("\n")}`);
        parts.push(`**3. Exercícios Recomendados:**\n${entry.recommendedExercises.map(e => `• ${e}`).join("\n")}`);
        parts.push(`**4. Dicas Práticas:**\n${entry.practicalTips.map(t => `• ${t}`).join("\n")}`);
        return parts.join("\n\n");
      }

      if (isShortFollowUp && analysis.intent === "erros" && entry.commonMistakes.length > 0) {
        parts.push(`**1. Erros Mais Comuns (${entry.title}):**\n${entry.commonMistakes.map(m => `• ${m}`).join("\n")}`);
        parts.push(`**2. Como Ajustar na Execução:**\n${entry.executionGuidelines.map(g => `• ${g}`).join("\n")}`);
        parts.push(`**3. Resumo Final:**\n${entry.finalSummary}`);
        return parts.join("\n\n");
      }

      // Estrutura didática padrão organizada
      parts.push(`**1. Resposta Direta:**\n${entry.directAnswer}`);
      parts.push(`**2. Explicação Técnica:**\n${entry.technicalExplanation}${extraPersonal}`);

      if (entry.musclesInvolved && entry.musclesInvolved.length > 0) {
        parts.push(`**3. Músculos Envolvidos:**\n${entry.musclesInvolved.map(m => `• ${m}`).join("\n")}`);
      }

      if (entry.recommendedExercises && entry.recommendedExercises.length > 0) {
        const listLabel = entry.category === "nutricao" ? "Fontes e Opções Recomendadas" : "Exercícios Recomendados";
        parts.push(`**${entry.musclesInvolved.length ? "4" : "3"}. ${listLabel}:**\n${entry.recommendedExercises.map(e => `• ${e}`).join("\n")}`);
      }

      if (entry.executionGuidelines && entry.executionGuidelines.length > 0) {
        const execLabel = entry.category === "nutricao" ? "Como Aplicar na Rotina" : "Orientações de Execução";
        const idx = entry.musclesInvolved.length ? "5" : "4";
        parts.push(`**${idx}. ${execLabel}:**\n${entry.executionGuidelines.map(g => `• ${g}`).join("\n")}`);
      }

      if (entry.commonMistakes && entry.commonMistakes.length > 0) {
        const idx = entry.musclesInvolved.length ? "6" : "5";
        parts.push(`**${idx}. Erros Comuns:**\n${entry.commonMistakes.map(m => `• ${m}`).join("\n")}`);
      }

      if (entry.practicalTips && entry.practicalTips.length > 0) {
        const idx = entry.musclesInvolved.length ? "7" : "6";
        parts.push(`**${idx}. Dicas Práticas:**\n${entry.practicalTips.map(t => `• ${t}`).join("\n")}`);
      }

      if (entry.finalSummary) {
        const idx = entry.musclesInvolved.length ? "8" : "7";
        parts.push(`**${idx}. Resumo Final:**\n${entry.finalSummary}`);
      }

      // Nota se usuário possuir lesão/restrição relevante no perfil
      const injuries = (user && Array.isArray(user.injuries)) ? user.injuries.filter(i => i !== "Nenhuma") : [];
      if (injuries.length > 0 && entry.category !== "nutricao") {
        parts.push(`⚠️ **Atenção às restrições do seu perfil (${injuries.join(", ")}):** respeite amplitudes confortáveis e utilize o botão **Substituir Exercício** sempre que sentir desconforto articular.`);
      }

      return parts.join("\n\n");
    }

    static _formatSpecificExerciseResponse(ex, userInjuries) {
      const muscles = (ex.musclesWorkedList && ex.musclesWorkedList.length > 0)
        ? ex.musclesWorkedList
        : [ex.category, ...(ex.secondaryMuscles || [])];

      const steps = (ex.instructions || []).map((s, i) => `${i + 1}. ${s}`).join("\n");
      const mistakes = (ex.commonMistakes || []).map(m => `• ${m}`).join("\n");
      const tips = (ex.safetyTips || []).map(t => `• ${t}`).join("\n");

      let safetyWarning = "";
      if (userInjuries.length > 0 && window.UniFitAlgorithm && ex.id) {
        const safety = window.UniFitAlgorithm.isExerciseSafeForInjuries(ex, userInjuries);
        if (!safety.isSafe) {
          safetyWarning = `\n\n⚠️ **Alerta para sua restrição cadastrada:** ${safety.reason}`;
        }
      }

      const parts = [
        `🏋️ **${ex.name}** (${ex.category} • ${ex.equipment})`,
        `**1. Resposta Direta:**\n${ex.notes || `Movimento estruturado para ${ex.category.toLowerCase()} utilizando ${ex.equipment.toLowerCase()}.`}`,
        `**2. Posicionamento e Biomecânica:**\n• **Postura Inicial:** ${ex.startingPosture || "Estabilize tronco, pés e escápulas antes de iniciar."}\n• **Trajetória & Movimento:** ${ex.movement || "Controle fases concêntrica e excêntrica em amplitude segura."}\n• **Respiração:** ${ex.breathing || "Expire no esforço principal (concêntrica) e inspire controlando o retorno (excêntrica)."}`,
        `**3. Músculos Envolvidos:**\n${muscles.map(m => `• ${m}`).join("\n")}`,
        steps ? `**4. Orientações de Execução:**\n${steps}` : null,
        mistakes ? `**5. Erros Comuns:**\n${mistakes}` : null,
        tips ? `**6. Ajustes Técnicos e Segurança:**\n${tips}` : null
      ].filter(Boolean);

      return parts.join("\n\n") + safetyWarning;
    }

    static _updateContext(update) {
      this._context = {
        ...this._context,
        ...update,
        history: [
          ...this._context.history.slice(-7),
          {
            query: update.query || "",
            topicId: update.lastTopicId || null,
            muscleGroup: update.lastMuscleGroup || null,
            region: update.lastRegion || null
          }
        ]
      };
    }

    static getResponse(userQuery) {
      const rawQ = String(userQuery || "").trim();
      const q = this.normalizeText(rawQ);

      const isLogged = window.UniFitAuth && window.UniFitAuth.isAuthenticated();
      const user = isLogged ? window.UniFitAuth.getCurrentUser() : null;
      const userInjuries = (user && Array.isArray(user.injuries) && !user.injuries.includes("Nenhuma")) ? user.injuries : [];
      const userName = user && user.name ? user.name.split(" ")[0] : "Atleta";
      const engineFooter = "\n\n*(Assistente Especialista UniFit • Conteúdo educativo; não substitui avaliação médica, fisioterapêutica ou nutricional individual).*";

      if (!q) {
        return `Olá, **${userName}**! Digite sua dúvida sobre musculação, execução de exercícios, divisão de treinos, recuperação ou alimentação para treino.${engineFooter}`;
      }

      // 1. Segurança Médica / Lesões Agudas (prioridade absoluta)
      if (
        q.includes("dor aguda") || q.includes("dor forte") || q.includes("estalo") ||
        q.includes("inchaco") || q.includes("hernia") || q.includes("lesionei") ||
        q.includes("diagnostico") || q.includes("remedio") || q.includes("inflamacao") ||
        q.includes("fratura") || q.includes("formigamento") || q.includes("ciatico")
      ) {
        return `⚠️ **Aviso Médico e de Segurança:**\nO Assistente UniFit **não realiza diagnósticos médicos, não trata lesões nem prescreve medicamentos**. Diante de dores agudas, estalos dolorosos, inchaço, formigamento ou suspeita de hérnia/lesão, **interrompa o exercício imediatamente** e procure avaliação presencial de um **Médico Ortopedista ou Fisioterapeuta**.${engineFooter}`;
      }

      // 2. Perguntas de Perfil Pessoal
      if (q.includes("meu perfil") || q.includes("meus dados") || q.includes("meu imc") || q.includes("meu objetivo") || q.includes("minha ficha")) {
        if (!user) {
          return `👤 Você ainda não está logado. Entre na sua conta para que eu consulte seu objetivo, nível, divisão semanal e restrições.${engineFooter}`;
        }
        const bmi = window.UniFitAlgorithm ? window.UniFitAlgorithm.calculateBMI(user.weight, user.height) : { bmi: "-", category: "-" };
        const plan = window.UniFitStorage ? window.UniFitStorage.get("unifit_workout_plan", null) : null;
        return `👤 **Resumo do Seu Perfil (${user.name}):**\n• **Objetivo:** ${user.goal} | **Nível:** ${user.experience}\n• **Medidas:** ${user.age} anos, ${user.weight} kg, ${user.height} cm (IMC: ${bmi.bmi} — ${bmi.category})\n• **Divisão Atual:** ${plan ? plan.splitName : user.division} (${user.daysPerWeek || 4}x/sem, ${user.timePerWorkout || 60} min)\n• **Local:** ${user.location || "Academia"}\n• **Restrições Informadas:** ${userInjuries.length > 0 ? userInjuries.join(", ") : "Nenhuma"}${engineFooter}`;
      }

      // 3. Treino de Hoje / Exercícios da Ficha Atual
      if (q.includes("meu treino de hoje") || q.includes("treino de hoje") || q.includes("treinar hoje") || (q.includes("meu treino") && q.includes("exercicios"))) {
        if (!user) {
          return `📋 Faça login para visualizar automaticamente os exercícios programados no seu **Treino de Hoje**.${engineFooter}`;
        }
        const plan = window.UniFitStorage ? window.UniFitStorage.get("unifit_workout_plan", null) : null;
        const daysPlan = (plan && Array.isArray(plan.daysPlan)) ? plan.daysPlan : [];
        if (daysPlan.length > 0) {
          const day = daysPlan[0];
          const exList = (day.exercises || []).map((e, i) => `${i + 1}. **${e.name}** — ${e.sets}×${e.reps} (${e.restSeconds}s descanso)`).join("\n");
          return `🏋️ **Seu Treino Programado (${day.title} • ${plan.splitName}):**\n${exList}\n\nClique em **Iniciar Treino** no Dashboard para registrar as cargas série a série!${engineFooter}`;
        }
        return `📋 Você ainda não tem uma divisão ativa gerada. Acesse **Meu Perfil** ou clique em **Gerar Treino** no Dashboard para criar seu programa personalizado.${engineFooter}`;
      }

      // 4. Histórico Real e Recordes (PRs)
      if (q.includes("meu historico") || q.includes("meus treinos") || q.includes("meu desempenho") || q.includes("recorde") || /\bprs?\b/.test(q)) {
        if (!user) {
          return `📈 Faça login para consultar seu histórico real de sessões, tonelagem acumulada e recordes pessoais (PRs).${engineFooter}`;
        }
        const history = window.UniFitStorage ? window.UniFitStorage.get("unifit_history", []) : [];
        const prs = window.UniFitStorage ? window.UniFitStorage.get("unifit_personal_records", {}) : {};
        if (history.length === 0) {
          return `📊 **Seu Histórico Real:** Você ainda não finalizou nenhuma sessão nesta conta. Conclua um treino no **Modo ao Vivo** para acompanhar cargas, volume e recordes reais!${engineFooter}`;
        }
        const totalTonnage = history.reduce((acc, h) => acc + (h.totalTonnageKg || 0), 0);
        const last = history[0];
        const topPrList = Object.entries(prs).slice(0, 4).map(([id, pr]) => {
          const ex = window.UniFitExerciseService ? window.UniFitExerciseService.getById(id) : null;
          return `• ${ex ? ex.name : id}: **${pr.maxWeight} kg** (${pr.bestSet})`;
        }).join("\n");
        return `📊 **Seu Desempenho Real no UniFit:**\n• **Sessões Concluídas:** ${history.length}\n• **Volume Total Movimentado:** ${totalTonnage.toLocaleString("pt-BR")} kg\n• **Último Treino:** ${last.workoutTitle} em ${last.date} (${last.durationMinutes} min • ${(last.totalTonnageKg || 0).toLocaleString("pt-BR")} kg)\n• **Recordes Registrados:**\n${topPrList || "• Sem recordes registrados ainda"}${engineFooter}`;
      }

      // 5. Substituição de Exercícios
      if (q.includes("substituir") || q.includes("alternativa") || q.includes("trocar")) {
        let matchedEx = this.findMatchingExercise(q);
        if (!matchedEx && this._context.lastExerciseId && window.UniFitExerciseService) {
          matchedEx = window.UniFitExerciseService.getById(this._context.lastExerciseId);
        }
        if (matchedEx && window.UniFitAlgorithm) {
          const subs = window.UniFitAlgorithm.findSmartSubstitutes(matchedEx, user || {});
          if (subs.length > 0) {
            this._updateContext({
              query: rawQ,
              lastCategory: "musculacao",
              lastExerciseId: matchedEx.id,
              lastIntent: "substituicao"
            });
            const listStr = subs.slice(0, 3).map(s => `• **${s.name}** (${s.equipment}) — ${s.justification}`).join("\n");
            return `🔄 **Alternativas Inteligentes para ${matchedEx.name}:**\n${listStr}\n\nVocê também pode aplicar a troca diretamente pelo botão **Substituir Exercício** durante o treino.${engineFooter}`;
          }
        }
        return `🔄 **Substituição Inteligente:**\nInforme qual exercício deseja substituir (ex: *"alternativa para supino reto"* ou *"substituir agachamento"*) para que eu indique opções compatíveis com seu equipamento e restrições.${engineFooter}`;
      }

      // 6. Análise completa de Intenção, Contexto & Limites
      const analysis = this.analyzeQuery(rawQ);

      // 6a. Fora de escopo ou pedido inseguro/extremo
      if (analysis.isOutOfScope) {
        if (analysis.outOfScopeReason === "unsafe_practice") {
          return `⚠️ **Limitação Ética e de Segurança:**\nNão posso recomendar substâncias anabolizantes, protocolos farmacológicos, medicamentos controlados nem dietas restritivas extremas que coloquem sua saúde em risco. Para orientações clínicas ou farmacológicas, consulte um **Médico ou Nutricionista**.\n\nPosso ajudar com técnicas seguras de treino, progressão de cargas e alimentação equilibrada.${engineFooter}`;
        }
        return `🤖 **Fora da Minha Especialidade:**\nSou um assistente especializado exclusivamente em **musculação, biomecânica de exercícios, fisiologia do treinamento, recuperação e nutrição esportiva** dentro do UniFit.\n\nNão possuo conhecimento seguro para responder sobre esse assunto. Se quiser perguntar sobre treinos, execução de algum exercício ou alimentação pré/pós-treino, estou pronto para ajudar!${engineFooter}`;
      }

      // 6b. Saudação inicial
      if (this._isGreetingOnly(q)) {
        return `Olá, **${userName}**! Sou o **Especialista em Treinamento e Nutrição do UniFit**.\nPosso responder de forma técnica e contextualizada sobre:\n• **Grupos musculares e regiões específicas** (*peito superior/inferior, largura/espessura de costas, lombar, deltoide lateral/posterior, bíceps/braquial, cabeça longa do tríceps, quadríceps, posteriores, glúteos, panturrilhas e core*)\n• **Biomecânica de exercícios** (*como executar supino reto, hip thrust, stiff, elevação lateral, etc.*)\n• **Nutrição esportiva e fisiologia** (*pré/pós-treino, proteínas, carboidratos, superávit, hipertrofia e recuperação*)${engineFooter}`;
      }

      // 6c. Exercício específico perguntado por execução/biomecânica (exceto quando há guia biomecânico dedicado na KB)
      const matchedEx = this.findMatchingExercise(q);
      const hasDedicatedBiomechGuide = !!(analysis.entry && analysis.entry.category === "biomecanica");
      if (matchedEx && !analysis.isFollowUp && !hasDedicatedBiomechGuide && this._isQuestionAboutSpecificExercise(q, matchedEx)) {
        if (analysis.intent !== "diferenca") {
          const exGroup = this._detectMuscleGroup(this.normalizeText(matchedEx.category)).muscleGroup || analysis.muscleGroup;
          this._updateContext({
            query: rawQ,
            lastCategory: "biomecanica",
            lastMuscleGroup: exGroup,
            lastExerciseId: matchedEx.id,
            lastTopicId: null,
            lastIntent: "execucao"
          });
          return this._formatSpecificExerciseResponse(matchedEx, userInjuries) + engineFooter;
        }
      }

      // 6d. Desambiguação quando a pergunta é vaga ou genérica ("pernas", "qual melhor?", "parte superior" sem contexto)
      if (analysis.isAmbiguous) {
        if (analysis.mentionsGenericLeg) {
          return `🦵 **Para ser bem específico no seu treino de pernas**, qual região você deseja focar agora?\n• **Quadríceps** (frente da coxa / vastos / reto femoral)\n• **Posteriores de coxa** (isquiotibiais — Stiff vs Mesa Flexora)\n• **Glúteos** (Hip Thrust, Búlgaro e abdução)\n• **Panturrilhas** (gastrocnêmio vs sóleo)\n• **Adutores / Abdutores**\n\nMe diga qual região ou exercício quer aprofundar!${engineFooter}`;
        }
        return `🎯 **Preciso de um pouco mais de contexto para não te dar uma resposta genérica:**\nSua dúvida é sobre **qual grupo muscular**, **qual exercício específico** ou **qual ponto da alimentação**?\n\nExemplos:\n• *"Como melhorar a parte superior do peito?"*\n• *"Como aumentar a largura ou espessura das costas?"*\n• *"Como executar corretamente o hip thrust?"*\n• *"O que comer antes do treino?"*${engineFooter}`;
      }

      // 6e. Resposta estruturada da Base de Conhecimento com Validação Pré-Envio
      if (analysis.entry) {
        const replyBody = this._formatKnowledgeEntry(analysis.entry, analysis, user);
        const isValid = this._validateResponseRelevance(analysis, analysis.entry, replyBody);
        if (isValid) {
          this._updateContext({
            query: rawQ,
            lastCategory: analysis.entry.category,
            lastMuscleGroup: analysis.entry.muscleGroup,
            lastRegion: analysis.entry.anatomicalRegion,
            lastTopicId: analysis.entry.id,
            lastExerciseId: matchedEx ? matchedEx.id : this._context.lastExerciseId,
            lastIntent: analysis.intent
          });
          return replyBody + engineFooter;
        }
      }

      // 6f. Fallback para exercício catalogado caso não tenha caído em tópico amplo
      if (matchedEx) {
        const exGroup = this._detectMuscleGroup(this.normalizeText(matchedEx.category)).muscleGroup || analysis.muscleGroup;
        this._updateContext({
          query: rawQ,
          lastCategory: "biomecanica",
          lastMuscleGroup: exGroup,
          lastExerciseId: matchedEx.id,
          lastIntent: "execucao"
        });
        return this._formatSpecificExerciseResponse(matchedEx, userInjuries) + engineFooter;
      }

      // 6g. Fallback transparente quando não há confiança segura
      return `🤔 **Não tenho segurança suficiente para responder exatamente o que você pediu sem arriscar uma informação imprecisa.**\n\nTente reformular citando o **grupo muscular** (ex: *peito superior, largura das costas, lombar, deltoide lateral, posteriores de coxa*), o **nome do exercício** ou o **assunto nutricional** (*proteína, pré-treino, carboidratos, superávit*).${engineFooter}`;
    }
  }

  window.UniFitAIAssistant = UniFitAIAssistant;
})();
