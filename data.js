// ==========================================================================
// Memória 30 — Dados, Palácios, Sistema Major, Palavras e Rostos
// ==========================================================================

const TECHNIQUES_META = {
  loci: {
    id: "loci",
    name: "Palácio da Memória",
    shortName: "Palácio (Loci)",
    icon: "🏛️",
    color: "#4f46e5",
    recommendedMin: 6,
    summary: "Associe itens em sequência a lugares físicos que você conhece bem.",
    howTo: [
      "Escolha um percurso familiar (ex: cômodos da sua casa em ordem).",
      "Para cada item, crie uma cena mental absurda, gigante, com movimento e som interagindo com aquele lugar.",
      "Na recuperação, 'caminhe' mentalmente pelo trajeto na mesma ordem e observe o que está em cada ponto."
    ],
    tip: "Quanto mais bizarra, tátil e exagerada a imagem no cômodo, mais forte será a lembrança."
  },
  numbers: {
    id: "numbers",
    name: "Números & Sistema Major",
    shortName: "Sistema Major",
    icon: "🔢",
    color: "#0ea5e9",
    recommendedMin: 6,
    summary: "Converta dígitos em sons consonantais e imagens concretas em sequência.",
    howTo: [
      "1. Fonemas (0–9): associe cada dígito a seus sons consonantais (0=S/Z, 1=T/D, 2=N, 3=M, 4=R, 5=L, 6=J/CH, 7=C/K/G, 8=F/V, 9=P/B).",
      "2. Pinos (00–99): treine pares de 2 dígitos ↔ palavras concretas nas duas direções (ex: 35 ↔ MaLa, 14 ↔ TouRo).",
      "3. Sequência: conecte as imagens formadas em cadeia ou coloque-as nos pontos do seu Palácio."
    ],
    tip: "Vogais e as letras H, W, Y são livres: servem apenas para preencher e formar palavras."
  },
  chain: {
    id: "chain",
    name: "História & Ligação",
    shortName: "Cadeia/História",
    icon: "🔗",
    color: "#10b981",
    recommendedMin: 6,
    summary: "Conecte palavras soltas criando uma cadeia visual de causa e efeito.",
    howTo: [
      "Não tente repetir as palavras mentalmente por som (memória mecânica).",
      "Ligue a Palavra 1 à Palavra 2 com uma ação direta (ex: um ABACAXI dirigindo um FUSCA).",
      "Depois conecte a Palavra 2 à 3 (o FUSCA bate numa BALEIA), mantendo sempre pares encadeados."
    ],
    tip: "Use movimento, cheiro, temperatura e humor: seu cérebro lembra de cenas, não de texto."
  },
  faces: {
    id: "faces",
    name: "Rostos & Nomes",
    shortName: "Rostos & Nomes",
    icon: "🧑‍🤝‍🧑",
    color: "#f59e0b",
    recommendedMin: 6,
    summary: "Observe um traço marcante do rosto e ligue-o visualmente ao nome e profissão.",
    howTo: [
      "Identifique 1 traço visual evidente (óculos redondos, bigode, cabelo cacheado, sorriso).",
      "Transforme o nome em uma imagem parecida (ex: 'Helena' -> 'Hélice'; 'Bruno' -> 'Bruxo' ou 'Urso').",
      "Prenda a imagem do nome + profissão diretamente no traço facial escolhido."
    ],
    tip: "Diga o nome mentalmente 2 vezes enquanto olha para o traço marcante."
  },
  nback: {
    id: "nback",
    name: "Dual N-Back",
    shortName: "Dual N-Back",
    icon: "⚡",
    color: "#ec4899",
    recommendedMin: 6,
    summary: "Expanda sua memória de trabalho acompanhando posição e letra de N passos atrás.",
    howTo: [
      "A cada rodada, um quadrado acende na grade 3×3 e uma letra aparece/soa.",
      "Compare o estímulo atual com o de N passos atrás (ex: no 2-Back, compare com 2 jogadas antes).",
      "Aperte 'Posição' se o local for igual ao de N passos atrás, e 'Letra' se a letra for igual."
    ],
    tip: "Mantenha uma fila mental limpa dos últimos N pares (ex: 'topo-B, centro-K') e atualize a cada passo."
  }
};

const TECHNIQUE_ORDER = ["loci", "numbers", "chain", "faces", "nback"];

// Palácios pré-configurados (até 15 pontos cada)
const DEFAULT_PALACES = [
  {
    id: "casa",
    name: "Minha Casa (Clássico)",
    description: "Percurso natural da entrada até a varanda dos fundos.",
    stations: [
      { name: "Portão / Porta de Entrada", cue: "Maçaneta fria e tapete" },
      { name: "Hall / Sapateira", cue: "Cheiro de tênis e espelho" },
      { name: "Sofá da Sala", cue: "Almofadas macias" },
      { name: "Rack da TV", cue: "Tela brilhante e controle" },
      { name: "Mesa de Jantar", cue: "Tampo de madeira e cadeiras" },
      { name: "Geladeira", cue: "Porta fria com ímãs" },
      { name: "Fogão", cue: "Bocas e panela fervendo" },
      { name: "Pia da Cozinha", cue: "Torneira jorrando água" },
      { name: "Corredor", cue: "Interruptor e quadros na parede" },
      { name: "Guarda-roupa", cue: "Portas grandes com cabides" },
      { name: "Cama do Quarto", cue: "Travesseiro e edredom" },
      { name: "Escrivaninha", cue: "Luminária e caderno" },
      { name: "Espelho do Banheiro", cue: "Vapor no vidro" },
      { name: "Chuveiro", cue: "Água quente caindo" },
      { name: "Varanda / Quintal", cue: "Vento no rosto e plantas" }
    ]
  },
  {
    id: "campus",
    name: "Trajeto Urbano & Campus",
    description: "Caminho cotidiano da rua até a sala de estudos.",
    stations: [
      { name: "Ponto de Ônibus", cue: "Placa de metal e banco" },
      { name: "Semáforo da Esquina", cue: "Luz verde piscando" },
      { name: "Padaria da Rua", cue: "Cheiro de pão quente" },
      { name: "Portaria Principal", cue: "Catraca giratória" },
      { name: "Praça com Fonte", cue: "Barulho de água caindo" },
      { name: "Escadaria de Pedra", cue: "Degraus largos" },
      { name: "Cafeteria", cue: "Máquina de espresso chiando" },
      { name: "Saguão do Elevador", cue: "Botão iluminado" },
      { name: "Biblioteca Silenciosa", cue: "Estantes altas de livros" },
      { name: "Laboratório", cue: "Bancada branca e vidraria" },
      { name: "Auditório", cue: "Fileiras de poltronas vermelhas" },
      { name: "Jardim Central", cue: "Grama recém-cortada" },
      { name: "Quadra Esportiva", cue: "Tabela e piso pintado" },
      { name: "Passarela Elevada", cue: "Vista dos carros embaixo" },
      { name: "Mirante / Terraço", cue: "Horizonte aberto" }
    ]
  },
  {
    id: "mercado",
    name: "Supermercado",
    description: "Ordem dos setores de uma compra completa.",
    stations: [
      { name: "Carrinho de Compras", cue: "Roda fazendo barulho" },
      { name: "Setor de Hortifrúti", cue: "Banca colorida de frutas" },
      { name: "Balcão da Padaria", cue: "Baguete crocante" },
      { name: "Açougue", cue: "Vitrine gelada" },
      { name: "Laticínios", cue: "Prateleira de queijos e iogurtes" },
      { name: "Corredor de Grãos e Massas", cue: "Pacotes empilhados" },
      { name: "Café e Chás", cue: "Aroma torrado forte" },
      { name: "Geladeira de Bebidas", cue: "Garrafas suadas" },
      { name: "Ilha de Congelados", cue: "Névoa gelada ao abrir" },
      { name: "Corredor de Limpeza", cue: "Cheiro de sabão e lavanda" },
      { name: "Farmácia / Higiene", cue: "Espelho e frascos" },
      { name: "Papelaria", cue: "Canetas coloridas" },
      { name: "Floricultura", cue: "Vasos com terra úmida" },
      { name: "Esteira do Caixa", cue: "Bipe do leitor de código" },
      { name: "Saída / Estacionamento", cue: "Sacolas e porta-malas" }
    ]
  }
];

// Banco de palavras concretas (alta imaginabilidade) e abstratas (desafio)
const CONCRETE_WORDS = [
  "abacaxi", "âncora", "avestruz", "bússola", "bicicleta", "baleia", "balão", "bota",
  "cacto", "candelabro", "capacete", "caracol", "castelo", "chave", "chinelo", "chupeta",
  "cobertor", "cogumelo", "coroa", "crocodilo", "dado", "diamante", "dinossauro", "dragão",
  "elefante", "escada", "escorregador", "espada", "espelho", "esponja", "estrela", "extintor",
  "farol", "ferradura", "flauta", "foguete", "formiga", "funil", "fusca", "gaiola",
  "garfo", "garrafa", "gato", "gelatina", "girafa", "globo", "gorila", "guarda-chuva",
  "guitarra", "hambúrguer", "harpa", "helicóptero", "hipopótamo", "iceberg", "ímã", "impressora",
  "jacaré", "janela", "jaula", "joaninha", "jornal", "kiwi", "lâmpada", "lampião",
  "lápis", "leão", "leque", "livro", "lixo", "lobo", "lupa", "luva",
  "machado", "mala", "mamadeira", "martelo", "máscara", "medalha", "melancia", "microfone",
  "microscópio", "mochila", "moeda", "mola", "montanha", "morango", "múmia", "navio",
  "neve", "ninho", "nuvem", "óculos", "onda", "ônibus", "osso", "ouro",
  "ovelha", "ovo", "pá", "palhaço", "panela", "pão", "papagaio", "paraquedas",
  "patins", "pato", "pavão", "pedra", "peixe", "pena", "pente", "piano",
  "pimenta", "pinguim", "pipa", "pirâmide", "pirata", "piscina", "pizza", "planta",
  "pneu", "polvo", "ponte", "porco", "porta", "prato", "prego", "presente",
  "pudim", "pulga", "quadro", "quebra-cabeça", "queijo", "rádio", "raio", "raquete",
  "rato", "rede", "relógio", "remo", "rinoceronte", "robô", "roda", "rosa",
  "sabonete", "saco", "salto", "sanduíche", "sapato", "sapo", "satélite", "semáforo",
  "serpente", "serrote", "sino", "sofá", "sol", "sombrinha", "sorvete", "submarino",
  "tábua", "taça", "tambor", "tapete", "tartaruga", "tatu", "teia", "telefone",
  "telescópio", "tesoura", "tigela", "tigre", "tijolo", "tinta", "toalha", "tomate",
  "torneira", "torre", "trator", "trem", "troféu", "trompete", "tubarão", "túnel",
  "urso", "uva", "vaca", "vagão", "vassoura", "vela", "ventilador", "violão",
  "vulcão", "xadrez", "xícara", "zebra", "zíper"
];

const ABSTRACT_WORDS = [
  "algoritmo", "ansiedade", "autonomia", "burocracia", "caos", "cidadania", "coerência",
  "compaixão", "consenso", "coragem", "criatividade", "curiosidade", "democracia", "disciplina",
  "dúvida", "eficiência", "empatia", "energia", "entropia", "equilíbrio", "esperança",
  "estratégia", "ética", "evolução", "êxito", "fantasia", "fidelidade", "filosofia",
  "foco", "frequência", "gratidão", "gravidade", "harmonia", "hipótese", "honestidade",
  "identidade", "ilusão", "impulso", "inércia", "inflação", "intuição", "ironia",
  "justiça", "liberdade", "lógica", "melancolia", "memória", "metáfora", "método",
  "mistério", "monopólio", "nostalgia", "objetivo", "otimismo", "paciência", "paradoxo",
  "paz", "percepção", "persistência", "preconceito", "princípio", "probabilidade", "progresso",
  "propósito", "prudência", "razão", "reflexão", "resiliência", "respeito", "rotina",
  "sabedoria", "saudade", "serenidade", "silêncio", "simetria", "sinergia", "soberania",
  "solidão", "sorte", "sucesso", "teoria", "tolerância", "tradição", "urgência",
  "utopia", "vaidade", "velocidade", "verdade", "virtude", "vontade"
];

// Sistema Major (Mapeamento fonético adaptado ao Português Brasileiro)
const MAJOR_DIGITS = [
  { digit: "0", sounds: "S, Z, Ç, SS, C(e/i)", mnemonic: "Zero começa com Z / som de S", defaultPeg: "Asa" },
  { digit: "1", sounds: "T, D", mnemonic: "1 traço vertical (como T ou d)", defaultPeg: "Teia" },
  { digit: "2", sounds: "N, NH", mnemonic: "2 perninhas na letra n", defaultPeg: "Anão" },
  { digit: "3", sounds: "M", mnemonic: "3 perninhas na letra m", defaultPeg: "Mão" },
  { digit: "4", sounds: "R, RR", mnemonic: "quatRo termina em R forte", defaultPeg: "Rei" },
  { digit: "5", sounds: "L, LH", mnemonic: "5 dedos em L romano (50)", defaultPeg: "Lua" },
  { digit: "6", sounds: "J, CH, G(e/i), X(ch)", mnemonic: "Seis parece um G invertido / J", defaultPeg: "Jóia" },
  { digit: "7", sounds: "K, C(a/o/u), QU, G(a/o/u)", mnemonic: "7 lembra o formato de K ou C duro", defaultPeg: "Cão" },
  { digit: "8", sounds: "F, V", mnemonic: "8 cursivo parece um f", defaultPeg: "Fio" },
  { digit: "9", sounds: "P, B", mnemonic: "9 espelhado parece P ou b", defaultPeg: "Pé" }
];

// Banco de pinos foneticamente consistentes em PT-BR (0-9 e 00-99 principais)
const MAJOR_DEFAULT_PEGS = {
  "0": "Asa", "1": "Teia", "2": "Anão", "3": "Mão", "4": "Rei",
  "5": "Lua", "6": "Jóia", "7": "Cão", "8": "Fio", "9": "Pé",
  "00": "Seção", "01": "Seta", "02": "Sino", "03": "Soma", "04": "Sereia",
  "05": "Sol", "06": "Soja", "07": "Saco", "08": "Sofá", "09": "Sopa",
  "10": "Taça", "11": "Tatu", "12": "Túnel", "13": "Time", "14": "Touro",
  "15": "Tela", "16": "Ducha", "17": "Taco", "18": "TV", "19": "Tubo",
  "20": "Nossa", "21": "Nota", "22": "Nona", "23": "Nome", "24": "Nora",
  "25": "Anel", "26": "Anjo", "27": "Nuca", "28": "Nave", "29": "Nabo",
  "30": "Mesa", "31": "Moto", "32": "Mina", "33": "Mamão", "34": "Muro",
  "35": "Mala", "36": "Macho", "37": "Maca", "38": "Mofo", "39": "Mapa",
  "40": "Rosa", "41": "Rato", "42": "Rainha", "43": "Remo", "44": "Raro",
  "45": "Rola", "46": "Rocha", "47": "Rico", "48": "Refém", "49": "Rabo",
  "50": "Laço", "51": "Lata", "52": "Lona", "53": "Lama", "54": "Loira",
  "55": "Lula", "56": "Loja", "57": "Lago", "58": "Luva", "59": "Lapa",
  "60": "Gesso", "61": "Judeu", "62": "Gênio", "63": "Gema", "64": "Jarra",
  "65": "Jaula", "66": "Chuchu", "67": "Jaca", "68": "Chave", "69": "Chupar",
  "70": "Casa", "71": "Gato", "72": "Cano", "73": "Cama", "74": "Carro",
  "75": "Cola", "76": "Queijo", "77": "Coco", "78": "Café", "79": "Copo",
  "80": "Vaso", "81": "Foto", "82": "Vinho", "83": "Fama", "84": "Vara",
  "85": "Vila", "86": "Feijão", "87": "Faca", "88": "Fofo", "89": "Fubá",
  "90": "Poço", "91": "Pato", "92": "Piano", "93": "Poema", "94": "Pêra",
  "95": "Bola", "96": "Beijo", "97": "Bico", "98": "Bife", "99": "Bebê"
};

// Sugestões relacionadas por par (00 a 99) com palavras vívidas, concretas e picantes/memoráveis
const MAJOR_CODE_SUGGESTIONS = {
  "00": ["Saci", "Siso", "Sossego", "Sucesso", "Sessão", "Cessão"],
  "01": ["Seta", "Sutiã", "Sedução", "Seda", "Sítio", "Cetim"],
  "02": ["Sino", "Seno", "Sono", "Sonho", "Cena", "Sanha"],
  "03": ["Soma", "Ciúme", "Sêmen", "Samba", "Samurai", "Símio"],
  "04": ["Soro", "Sereia", "Cera", "Surra", "Sarau", "Sari"],
  "05": ["Sol", "Sala", "Sela", "Salto", "Saliva", "Silhueta", "Cílios"],
  "06": ["Sujeira", "Sujo", "Sujinho", "Seja", "Sexo", "Soja"],
  "07": ["Saco", "Suco", "Sogra", "Segredo", "Seca", "Saquinho"],
  "08": ["Sofá", "Sova", "Safada", "Safado", "Savana", "Seiva", "Suave"],
  "09": ["Sopa", "Sapo", "Submissão", "Soberba", "Sabão", "Cipó"],
  "10": ["Taça", "Tesão", "Tosse", "Dose", "Doce", "Desejo", "Dossiê"],
  "11": ["Tatu", "Teta", "Dedo", "Dado", "Dote", "Doido"],
  "12": ["Túnel", "Tanga", "Dona", "Duna", "Dança", "Dente"],
  "13": ["Time", "Dama", "Tema", "Doma", "Domador", "Tumor"],
  "14": ["Touro", "Tara", "Tarado", "Tira", "Terra", "Trio"],
  "15": ["Tela", "Tala", "Talo", "Toalha", "Duelo", "Telha"],
  "16": ["Tijolo", "Tacha", "Tocha", "Ducha", "Deixar", "Tchau"],
  "17": ["Taco", "Toca", "Decote", "Toque", "Dica", "Tequila"],
  "18": ["TV", "Tufão", "Diva", "Divã", "Defesa", "Taverna"],
  "19": ["Tapete", "Tubo", "Tapa", "Tabu", "Topless", "Depilação"],
  "20": ["Noz", "Anseio", "Nazaré", "Nossa", "Início", "Anzol"],
  "21": ["Nota", "Nude", "Nudez", "Nata", "Noite", "Neta"],
  "22": ["Ninho", "Nana", "Neném", "Ninfeta", "Nanica", "Nona"],
  "23": ["Nome", "Namoro", "Namorada", "Nimbo", "Nômades"],
  "24": ["Nora", "Nero", "Nervos", "Norte", "Anormal", "Enredo"],
  "25": ["Anel", "Anilha", "Nilo", "Nula", "Nylon", "Anália"],
  "26": ["Anjo", "Nojo", "Injeção", "Nicho", "Angélica", "Enxame"],
  "27": ["Nuca", "Naked", "Níquel", "Néctar", "Nicarágua", "Nogueira"],
  "28": ["Nave", "Noiva", "Noivo", "Navio", "Nuvem", "Neve"],
  "29": ["Nabo", "Núbia", "Nobre", "Nupcial", "Neblina", "Núpcias"],
  "30": ["Mesa", "Massa", "Massagem", "Musa", "Moça", "Músculo"],
  "31": ["Moto", "Motel", "Moda", "Medo", "Muda", "Matador"],
  "32": ["Mina", "Manha", "Mano", "Manhã", "Minissaia", "Mônaco"],
  "33": ["Múmia", "Mama", "Mamilo", "Mimo", "Mamão", "Membro"],
  "34": ["Muro", "Amor", "Amora", "Marido", "Morte", "Mordida"],
  "35": ["Mala", "Mula", "Mola", "Mel", "Malha", "Molho", "Mulher"],
  "36": ["Mágica", "Macho", "Magia", "Mecha", "Mexer", "Mojito"],
  "37": ["Maca", "Macaco", "Maquiagem", "Muco", "Moqueca", "Mico"],
  "38": ["Mofo", "Máfia", "Móvel", "Muvuca", "Mafioso", "Mavioso"],
  "39": ["Mapa", "Miopia", "Embaixo", "Móbile", "Mapear"],
  "40": ["Rosa", "Riso", "Roça", "Raça", "Eros", "Recibo"],
  "41": ["Rato", "Roda", "Rede", "Rito", "Rótulo", "Reto"],
  "42": ["Rainha", "Arena", "Urina", "Ruína", "Aranha", "Renda"],
  "43": ["Remo", "Rima", "Ramo", "Roma", "Romântico", "Arame"],
  "44": ["Arara", "Rara", "Raro", "Horror", "Roraima", "Rurícola"],
  "45": ["Relógio", "Rolo", "Ralo", "Roleta", "Orelha", "Rolha"],
  "46": ["Rocha", "Roxo", "Rajada", "Racha", "Ruge", "Orgia"],
  "47": ["Roca", "Rico", "Rica", "Arco", "Regata", "Rego"],
  "48": ["Refém", "Rifa", "Raiva", "Arfar", "Orvalho", "Ruiva"],
  "49": ["Robô", "Rabo", "Roupa", "Rapa", "Rapaz", "Arrepio"],
  "50": ["Laço", "Liso", "Luz", "Lascívia", "Lúcido", "Alce"],
  "51": ["Lata", "Leito", "Luta", "Lodo", "Líder", "Latido"],
  "52": ["Lona", "Linha", "Luna", "Lingerie", "Lenhador", "Linda"],
  "53": ["Lama", "Leme", "Lima", "Limão", "Lombo", "Lâmina"],
  "54": ["Lira", "Loira", "Loiro", "Luar", "Laranja", "Lar"],
  "55": ["Lula", "Lili", "Lilás", "Lulu", "Lelê", "Lília"],
  "56": ["Loja", "Luxo", "Lixa", "Ligeiro", "Laje", "Lixão"],
  "57": ["Lago", "Liga", "Loca", "Louca", "Louco", "Líquido"],
  "58": ["Luva", "Lava", "Leve", "Alvo", "Livraria", "Lavar"],
  "59": ["Lobo", "Lábio", "Lupa", "Lápis", "Loba", "Libido"],
  "60": ["Giz", "Gesso", "Jazz", "Jazigo", "Chassi", "Jazida"],
  "61": ["Jato", "Chute", "Chata", "Chato", "Juda", "Judeu"],
  "62": ["Jantar", "Janela", "Joana", "Gênio", "Ginebra", "Chinesa"],
  "63": ["Gema", "Gemido", "Chama", "Jumento", "Jambo", "Chumbo"],
  "64": ["Jarra", "Jorro", "Choro", "Cheiro", "Júri", "Girafa"],
  "65": ["Jaula", "Chalé", "Chaleira", "Chulé", "Geleia", "Gelo"],
  "66": ["Jujuba", "Jejum", "Chuchu", "Gigi", "Jojo", "Xuxa"],
  "67": ["Jaca", "Choque", "Cheque", "Chique", "Jogo", "Chicote"],
  "68": ["Chave", "Chefe", "Chefa", "Chuva", "Jovem", "Jovial"],
  "69": ["Jipe", "Chupeta", "Chupar", "Chope", "Chapa", "Jubileu"],
  "70": ["Casa", "Casal", "Caça", "Gás", "Gaze", "Coisa"],
  "71": ["Gato", "Gata", "Gota", "Gaita", "Cadeia", "Cativo"],
  "72": ["Cano", "Cana", "Cunha", "Gana", "Quina", "Caninha"],
  "73": ["Cama", "Camisinha", "Goma", "Gamo", "Quimono", "Caminho"],
  "74": ["Carro", "Cara", "Carícia", "Coro", "Coroa", "Garra"],
  "75": ["Cola", "Calcinha", "Calo", "Gola", "Gula", "Galo"],
  "76": ["Queijo", "Caixa", "Cacho", "Coxa", "Queixo", "Cachaça"],
  "77": ["Coco", "Caco", "Cueca", "Cuca", "Gago", "Coque"],
  "78": ["Café", "Cova", "Cavo", "Gafe", "Cafuné", "Coifa"],
  "79": ["Copo", "Capa", "Cabo", "Cubo", "Cobiça", "Cupido"],
  "80": ["Vaso", "Voz", "Vício", "Fossa", "Fuso", "Festa"],
  "81": ["Foto", "Fita", "Fada", "Fato", "Foda", "Fetiche", "Vida"],
  "82": ["Vinho", "Fino", "Fina", "Feno", "Vênus", "Vena"],
  "83": ["Fama", "Fumo", "Fome", "Fêmea", "Vampiro", "Fêmur"],
  "84": ["Fera", "Furo", "Faro", "Foro", "Farra", "Virilha"],
  "85": ["Fala", "Falo", "Fila", "Fole", "Vela", "Vila", "Folha"],
  "86": ["Feijão", "Faixa", "Fugir", "Vagem", "Fecho", "Fuxico"],
  "87": ["Faca", "Fogo", "Foca", "Vaca", "Vaga", "Fuga", "Figo"],
  "88": ["Fofo", "Fofa", "Fofoca", "Vivo", "Viva", "Favo", "Favela"],
  "89": ["Fubá", "Fábio", "Vibe", "Vibração", "Fibra", "Fobia"],
  "90": ["Poço", "Passo", "Posse", "Pose", "Pêssego", "Bossa"],
  "91": ["Pato", "Pata", "Peito", "Bota", "Bote", "Batom"],
  "92": ["Pino", "Pena", "Pano", "Banho", "Bunda", "Boné", "Pênis"],
  "93": ["Puma", "Pomo", "Bomba", "Bumbum", "Poema", "Pombo"],
  "94": ["Pêra", "Pura", "Puro", "Praia", "Bar", "Brinco"],
  "95": ["Bola", "Bala", "Belo", "Bela", "Pelado", "Pelada", "Pele"],
  "96": ["Peixe", "Beijo", "Paixão", "Bicho", "Bochecha", "Puxão"],
  "97": ["Bico", "Boca", "Pico", "Pega", "Pegada", "Biquíni", "Pecado"],
  "98": ["Bife", "Bofe", "Bafo", "Pavio", "Povo", "Pavor", "Bafafá"],
  "99": ["Bebê", "Baba", "Bobo", "Boba", "Papa", "Papo", "Pipi"]
};

// Dicionário amplo de palavras concretas para o Conversor do Sistema Major
const MAJOR_WORD_DICTIONARY = [
  "asa", "osso", "aço", "sopa", "sino", "sol", "seta", "saco", "sofá", "soro", "selo", "sala", "sapo", "suco",
  "teia", "tatu", "taco", "taça", "tela", "tijolo", "touro", "tapete", "dado", "dedo", "dama", "dente", "doce",
  "anão", "nave", "ninho", "nota", "noz", "nuca", "anel", "anjo", "nuvem", "navio",
  "mão", "mala", "mapa", "mesa", "muro", "moto", "múmia", "maca", "moeda", "mola", "morango", "martelo",
  "rei", "rato", "rosa", "remo", "robô", "roda", "rádio", "rede", "rainha", "raquete", "rocha", "relógio",
  "lua", "lata", "laço", "lago", "lama", "leão", "livro", "lobo", "loja", "lupa", "luva", "lula", "lâmpada",
  "jóia", "jato", "jaca", "jarra", "jaula", "jipe", "giz", "gelo", "gema", "chave", "chinelo", "chapéu", "chuva",
  "cão", "casa", "cama", "cano", "carro", "café", "copo", "coco", "cola", "gato", "garfo", "garrafa", "queijo", "cacto",
  "fio", "faca", "foto", "vaso", "vela", "vinho", "feijão", "fogo", "foguete", "farol", "funil", "violão", "vaca",
  "pé", "pato", "pino", "poço", "pêra", "pizza", "pão", "bola", "bota", "bife", "bebê", "bico", "baleia", "balão",
  "banana", "batata", "bicicleta", "bigode", "boneca", "borboleta", "cadeira", "caderno", "camelo", "caneta",
  "capacete", "caracol", "castelo", "cavalo", "cenoura", "chupeta", "coelho", "coroa", "diamante", "dinossauro",
  "elefante", "escada", "espada", "espelho", "estrela", "formiga", "fusca", "girafa", "guitarra", "janela",
  "jornal", "lápis", "macaco", "melancia", "mochila", "montanha", "óculos", "orelha", "ovelha", "palhaço",
  "panela", "papagaio", "patins", "peixe", "piano", "pimenta", "pinguim", "pipoca", "pirata", "piscina",
  "ponte", "porco", "porta", "prato", "pudim", "quadro", "sabonete", "sapato", "serpente", "sorvete",
  "tambor", "tapete", "tartaruga", "telefone", "tesoura", "tigela", "tigre", "tijolo", "tomate", "torneira",
  "torre", "trator", "trem", "trompete", "tubarão", "urso", "vassoura", "ventilador", "vulcão", "xícara", "zebra"
];

/**
 * Converte uma palavra em português para a provável sequência do Sistema Major.
 * Trata dígrafos comuns: ch->6, nh->2, lh->5, qu->7, gu(e/i)->7, ss->0, rr->4, sc(e/i)->0.
 */
function wordToMajorDigits(rawWord) {
  const word = rawWord
    .toLowerCase()
    .replace(/ç/g, "s")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z]/g, "");

  const out = [];
  let i = 0;
  while (i < word.length) {
    const ch = word[i];
    const next = word[i + 1] || "";
    const pair = ch + next;

    // Ignorar vogais e h, w, y
    if ("aeiouhwy".includes(ch)) {
      i += 1;
      continue;
    }

    // Dígrafos consonantais
    if (pair === "ch") { out.push("6"); i += 2; continue; }
    if (pair === "nh") { out.push("2"); i += 2; continue; }
    if (pair === "lh") { out.push("5"); i += 2; continue; }
    if (pair === "ss" || pair === "sc" && "ei".includes(word[i + 2] || "")) {
      out.push("0");
      i += 2;
      continue;
    }
    if (pair === "rr") { out.push("4"); i += 2; continue; }
    if (pair === "qu") { out.push("7"); i += 2; continue; }
    if (pair === "gu" && "ei".includes(word[i + 2] || "")) {
      out.push("7");
      i += 2;
      continue;
    }

    // Consoantes duplas iguais (ex: tt, pp, nn) -> som único
    if (ch === next) {
      i += 1;
    }

    // Mapeamento unitário
    if (ch === "s" || ch === "z") out.push("0");
    else if (ch === "x") out.push("6");
    else if (ch === "t" || ch === "d") out.push("1");
    else if (ch === "n") out.push("2");
    else if (ch === "m") out.push("3");
    else if (ch === "r") out.push("4");
    else if (ch === "l") out.push("5");
    else if (ch === "j") out.push("6");
    else if (ch === "g") out.push("ei".includes(next) ? "6" : "7");
    else if (ch === "c") out.push("ei".includes(next) ? "0" : "7");
    else if (ch === "k" || ch === "q") out.push("7");
    else if (ch === "f" || ch === "v") out.push("8");
    else if (ch === "p" || ch === "b") out.push("9");

    i += 1;
  }
  return out.join("");
}

// Pré-índice de palavras Major para consulta rápida
const MAJOR_INDEX = (() => {
  const map = {};
  const add = (code, word) => {
    if (!code) return;
    if (!map[code]) map[code] = [];
    if (!map[code].some(w => w.toLowerCase() === word.toLowerCase())) {
      map[code].push(word);
    }
  };
  Object.entries(MAJOR_DEFAULT_PEGS).forEach(([k, v]) => add(k, v));
  Object.entries(MAJOR_CODE_SUGGESTIONS).forEach(([k, list]) => {
    list.forEach((w) => add(k, w));
  });
  MAJOR_WORD_DICTIONARY.forEach(w => add(wordToMajorDigits(w), w));
  return map;
})();

function getRelatedMajorWords(code) {
  const seen = new Set();
  const out = [];
  const push = (w) => {
    if (!w) return;
    const key = w.trim().toLowerCase();
    if (!key || seen.has(key)) return;
    seen.add(key);
    out.push(w.trim());
  };
  push(MAJOR_DEFAULT_PEGS[code]);
  (MAJOR_CODE_SUGGESTIONS[code] || []).forEach(push);
  (MAJOR_INDEX[code] || []).forEach(push);
  return out;
}

// Banco para Rostos & Nomes
const FACE_FIRST_NAMES = [
  "Lucas", "Mariana", "Rafael", "Beatriz", "Thiago", "Camila", "Gabriel", "Larissa",
  "Bruno", "Helena", "Felipe", "Juliana", "Rodrigo", "Amanda", "Diego", "Patrícia",
  "Eduardo", "Fernanda", "Gustavo", "Letícia", "Henrique", "Renata", "Igor", "Sofia",
  "Leonardo", "Natália", "Marcelo", "Vanessa", "Otávio", "Carolina", "Pedro", "Isabela",
  "Caio", "Clara", "Daniel", "Alice", "Vinícius", "Lívia", "Murilo", "Raquel"
];

const FACE_TRAITS_INFO = [
  { job: "Arquiteto(a)", detail: "adora café coado" },
  { job: "Astrônomo(a)", detail: "coleciona mapas antigos" },
  { job: "Chef de Cozinha", detail: "cultiva manjericão" },
  { job: "Biólogo(a) Marinho", detail: "mergulha aos domingos" },
  { job: "Pianista", detail: "tem um gato chamado Chopin" },
  { job: "Engenheiro(a) Civil", detail: "corre 10 km por dia" },
  { job: "Jornalista", detail: "escreve à mão em cadernos" },
  { job: "Fotógrafo(a)", detail: "usa câmera analógica" },
  { job: "Médico(a)", detail: "faz pão artesanal" },
  { job: "Professor(a) de História", detail: "fala três idiomas" },
  { job: "Designer Gráfico", detail: "desenha quadrinhos" },
  { job: "Botânico(a)", detail: "tem 40 orquídeas" },
  { job: "Piloto(a)", detail: "adora quebra-cabeças" },
  { job: "Veterinário(a)", detail: "adotou dois vira-latas" },
  { job: "Marceneiro(a)", detail: "restaura móveis antigos" },
  { job: "Tradutor(a)", detail: "toma chá verde toda tarde" },
  { job: "Cartógrafo(a)", detail: "faz trilhas na serra" },
  { job: "Químico(a)", detail: "toca violoncelo" },
  { job: "Cineasta", detail: "coleciona vinis" },
  { job: "Enfermeiro(a)", detail: "pratica xadrez online" }
];

const SKIN_TONES = ["#fde2c8", "#f3c6a5", "#dfa67b", "#b67852", "#845032", "#59331d"];
const HAIR_COLORS = ["#1f1b18", "#4a2c18", "#8b4513", "#d4a34a", "#a8382b", "#7c8594"];
const SHIRT_COLORS = ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#334155"];

/**
 * Gera um rosto SVG expressivo e distinto a partir de parâmetros determinísticos.
 */
function renderFaceSVG(profile, size = 128) {
  const { skin, hairColor, hairStyle, glasses, facialHair, expression, shirtColor, accessory } = profile;

  const hairPaths = {
    short: `<path d="M26 52 C26 24, 94 24, 94 52 C92 38, 78 33, 60 33 C42 33, 28 38, 26 52 Z" fill="${hairColor}"/>`,
    curly: `<g fill="${hairColor}">
      <circle cx="34" cy="38" r="13"/><circle cx="48" cy="28" r="14"/><circle cx="64" cy="26" r="14"/>
      <circle cx="80" cy="31" r="13"/><circle cx="89" cy="44" r="11"/><circle cx="30" cy="50" r="10"/>
    </g>`,
    long: `<path d="M24 52 C24 22, 96 22, 96 52 L99 95 C91 96, 86 92, 86 84 L86 52 C82 37, 38 37, 34 52 L34 84 C34 92, 29 96, 21 95 Z" fill="${hairColor}"/>`,
    bun: `<g fill="${hairColor}">
      <circle cx="60" cy="18" r="13"/>
      <path d="M26 52 C26 25, 94 25, 94 52 C88 38, 32 38, 26 52 Z"/>
    </g>`,
    quiff: `<path d="M27 52 C25 32, 42 15, 72 22 C88 26, 94 38, 93 52 C86 38, 36 37, 27 52 Z" fill="${hairColor}"/>`,
    bob: `<path d="M24 54 C24 22, 96 22, 96 54 L94 78 C87 78, 84 74, 84 68 L84 48 C76 36, 44 36, 36 48 L36 68 C36 74, 33 78, 26 78 Z" fill="${hairColor}"/>`,
    bald: `<path d="M48 31 Q60 27 72 31" stroke="#ffffff" stroke-opacity="0.45" stroke-width="2.5" stroke-linecap="round" fill="none"/>`
  };

  const glassesSVG = {
    none: "",
    round: `<g stroke="#1e293b" stroke-width="2.6" fill="rgba(255,255,255,0.22)">
      <circle cx="46" cy="58" r="10"/><circle cx="74" cy="58" r="10"/>
      <line x1="56" y1="58" x2="64" y2="58"/>
    </g>`,
    square: `<g stroke="#1e293b" stroke-width="2.6" fill="rgba(255,255,255,0.22)">
      <rect x="35" y="49" width="21" height="16" rx="4"/><rect x="64" y="49" width="21" height="16" rx="4"/>
      <line x1="56" y1="56" x2="64" y2="56"/>
    </g>`,
    colored: `<g stroke="#b91c1c" stroke-width="2.8" fill="rgba(254,226,226,0.2)">
      <rect x="36" y="50" width="20" height="15" rx="6"/><rect x="64" y="50" width="20" height="15" rx="6"/>
      <line x1="56" y1="56" x2="64" y2="56"/>
    </g>`
  };

  const facialHairSVG = {
    none: "",
    mustache: `<path d="M47 73 Q60 68 73 73 Q66 77 60 74 Q54 77 47 73 Z" fill="${hairColor}"/>`,
    beard: `<path d="M31 64 C31 88, 45 96, 60 96 C75 96, 89 88, 89 64 C85 75, 76 80, 60 80 C44 80, 35 75, 31 64 Z" fill="${hairColor}" opacity="0.9"/>`,
    goatee: `<path d="M51 77 C51 89, 69 89, 69 77 Q60 81 51 77 Z" fill="${hairColor}"/>`
  };

  const mouthSVG = {
    smile: `<path d="M49 77 Q60 86 71 77" stroke="#7c2d12" stroke-width="2.8" stroke-linecap="round" fill="none"/>`,
    grin: `<path d="M48 76 Q60 88 72 76 Z" fill="#ffffff" stroke="#7c2d12" stroke-width="2"/>`,
    calm: `<path d="M52 79 Q60 81 68 79" stroke="#7c2d12" stroke-width="2.6" stroke-linecap="round" fill="none"/>`
  };

  const accessorySVG = {
    none: "",
    earrings: `<g fill="#fbbf24" stroke="#b45309" stroke-width="1">
      <circle cx="26" cy="67" r="3.2"/><circle cx="94" cy="67" r="3.2"/>
    </g>`,
    scarf: `<path d="M38 97 Q60 107 82 97 L84 114 Q60 120 36 114 Z" fill="#fbbf24" opacity="0.95"/>`,
    freckles: `<g fill="#9a3412" opacity="0.45">
      <circle cx="40" cy="68" r="1.3"/><circle cx="44" cy="70" r="1.3"/><circle cx="38" cy="71" r="1.3"/>
      <circle cx="80" cy="68" r="1.3"/><circle cx="76" cy="70" r="1.3"/><circle cx="82" cy="71" r="1.3"/>
    </g>`
  };

  return `<svg viewBox="0 0 120 120" width="${size}" height="${size}" class="face-avatar" aria-hidden="true">
    <rect width="120" height="120" rx="24" fill="rgba(148,163,184,0.14)"/>
    <!-- Ombros e camisa -->
    <path d="M18 120 C20 96, 40 92, 60 92 C80 92, 100 96, 102 120 Z" fill="${shirtColor}"/>
    <!-- Pescoço -->
    <rect x="51" y="82" width="18" height="16" rx="6" fill="${skin}"/>
    <!-- Cabelo longo atrás se aplicável -->
    ${hairStyle === "long" || hairStyle === "bob" ? hairPaths[hairStyle] : ""}
    <!-- Orelhas -->
    <circle cx="28" cy="60" r="6" fill="${skin}"/>
    <circle cx="92" cy="60" r="6" fill="${skin}"/>
    <!-- Rosto -->
    <rect x="30" y="28" width="60" height="64" rx="28" fill="${skin}"/>
    <!-- Sobrancelhas -->
    <path d="M39 49 Q46 46 53 49" stroke="#1f2937" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <path d="M67 49 Q74 46 81 49" stroke="#1f2937" stroke-width="2.4" stroke-linecap="round" fill="none"/>
    <!-- Olhos -->
    <circle cx="46" cy="58" r="3.6" fill="#111827"/><circle cx="47.2" cy="56.8" r="1.1" fill="#ffffff"/>
    <circle cx="74" cy="58" r="3.6" fill="#111827"/><circle cx="75.2" cy="56.8" r="1.1" fill="#ffffff"/>
    <!-- Nariz -->
    <path d="M60 58 L58 68 L63 69" stroke="rgba(0,0,0,0.28)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <!-- Barba / bigode -->
    ${facialHairSVG[facialHair] || ""}
    <!-- Boca -->
    ${mouthSVG[expression] || mouthSVG.smile}
    <!-- Cabelo frontal -->
    ${hairStyle !== "long" && hairStyle !== "bob" ? (hairPaths[hairStyle] || "") : ""}
    <!-- Óculos e acessórios -->
    ${accessorySVG[accessory] || ""}
    ${glassesSVG[glasses] || ""}
  </svg>`;
}
