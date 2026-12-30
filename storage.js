
// Compatibilidade com visualizadores de arquivos Android que bloqueiam localStorage.
const sessionBackup = new Map();
let persistentStorageAvailable = true;
function showStorageWarning() {
  persistentStorageAvailable = false;
  document.getElementById("storageWarning")?.classList.remove("hidden");
}
try {
  const probe = "mnemo30_storage_probe";
  window.localStorage.setItem(probe, "1");
  window.localStorage.removeItem(probe);
} catch (err) { showStorageWarning(); }
const memoriaStorage = {
  getItem(key) {
    if (persistentStorageAvailable) {
      try {
        const value = window.localStorage.getItem(key);
        if (value !== null) sessionBackup.set(key, value);
        return value;
      } catch (err) { showStorageWarning(); }
    }
    return sessionBackup.get(key) ?? null;
  },
  setItem(key, value) {
    sessionBackup.set(key, String(value));
    if (persistentStorageAvailable) {
      try { window.localStorage.setItem(key, value); }
      catch (err) { showStorageWarning(); }
    }
  },
  removeItem(key) {
    sessionBackup.delete(key);
    if (persistentStorageAvailable) {
      try { window.localStorage.removeItem(key); }
      catch (err) { showStorageWarning(); }
    }
  }
};

const EMBEDDED_SEED_VERSION = "2026-12-29-6streak";
const EMBEDDED_BACKUP_STATE = {"version":1,"settings":{"dailyGoalMinutes":30,"blockMinutes":6,"theme":"dark","soundEnabled":true,"speechEnabled":true,"selectedPalaceId":"casa","includeAbstract":false},"dailyLogs":{"2026-12-19":{"seconds":10827,"rounds":36,"blocksDone":{"loci":true,"numbers":true,"chain":true,"faces":true,"nback":true},"blockSeconds":{"loci":323,"numbers":8772,"chain":349,"faces":378,"nback":142}},"2026-12-20":{"seconds":538,"rounds":3,"blocksDone":{"loci":true,"numbers":true,"chain":false,"faces":false,"nback":false},"blockSeconds":{"loci":205,"numbers":333,"chain":0,"faces":0,"nback":0}},"2026-12-21":{"seconds":0,"rounds":0,"blocksDone":{"loci":false,"numbers":false,"chain":false,"faces":false,"nback":false},"blockSeconds":{"loci":0,"numbers":0,"chain":0,"faces":0,"nback":0}},"2026-12-22":{"seconds":0,"rounds":0,"blocksDone":{"loci":false,"numbers":false,"chain":false,"faces":false,"nback":false},"blockSeconds":{"loci":0,"numbers":0,"chain":0,"faces":0,"nback":0}},"2026-12-23":{"seconds":0,"rounds":0,"blocksDone":{"loci":false,"numbers":false,"chain":false,"faces":false,"nback":false},"blockSeconds":{"loci":0,"numbers":0,"chain":0,"faces":0,"nback":0}},"2026-12-24":{"seconds":1834,"rounds":2,"blocksDone":{"loci":true,"numbers":true,"chain":false,"faces":false,"nback":false},"blockSeconds":{"loci":97,"numbers":1730,"chain":0,"faces":0,"nback":0}},"2026-12-25":{"seconds":4090,"rounds":1,"blocksDone":{"loci":false,"numbers":true,"chain":false,"faces":false,"nback":false},"blockSeconds":{"loci":0,"numbers":4082,"chain":0,"faces":0,"nback":0}},"2026-12-26":{"seconds":1859,"rounds":1,"blocksDone":{"loci":false,"numbers":true,"chain":false,"faces":false,"nback":false},"blockSeconds":{"loci":0,"numbers":1824,"chain":0,"faces":0,"nback":0}},"2026-12-27":{"seconds":1841,"rounds":1,"blocksDone":{"loci":false,"numbers":true,"chain":false,"faces":false,"nback":false},"blockSeconds":{"loci":0,"numbers":1837,"chain":0,"faces":0,"nback":0}},"2026-12-28":{"seconds":1824,"rounds":2,"blocksDone":{"loci":false,"numbers":true,"chain":false,"faces":false,"nback":false},"blockSeconds":{"loci":0,"numbers":1807,"chain":0,"faces":0,"nback":0}},"2026-12-29":{"seconds":1961,"rounds":1,"blocksDone":{"loci":false,"numbers":true,"chain":false,"faces":false,"nback":false},"blockSeconds":{"loci":0,"numbers":1951,"chain":0,"faces":0,"nback":0}}},"techniqueStats":{"loci":{"level":6,"bestSpan":9,"totalRounds":6,"totalCorrect":40,"totalItems":44,"totalSeconds":625},"numbers":{"level":6,"bestSpan":14,"totalRounds":30,"totalCorrect":2177,"totalItems":2347,"totalSeconds":22336},"chain":{"level":3,"bestSpan":8,"totalRounds":5,"totalCorrect":25,"totalItems":29,"totalSeconds":349},"faces":{"level":3,"bestSpan":4,"totalRounds":4,"totalCorrect":23,"totalItems":32,"totalSeconds":378},"nback":{"level":2,"bestSpan":1,"totalRounds":2,"totalCorrect":13,"totalItems":22,"totalSeconds":142}},"history":[{"id":"1798588376144-1gjb1","date":"2026-12-29","timestamp":1798588376144,"technique":"numbers","subMode":"pegs2d","subModeLabel":"2 Dígitos (00–99) • Inteligente","level":6,"span":48,"correct":45,"total":48,"accuracy":94,"durationSec":1207,"avgResponseMs":8882,"slowCount":19,"mode":"daily"},{"id":"1798494018363-dvfy9","date":"2026-12-28","timestamp":1798494018363,"technique":"numbers","subMode":"pegs2d","subModeLabel":"2 Dígitos (00–99) • Inteligente","level":6,"span":7,"correct":7,"total":7,"accuracy":100,"durationSec":79,"avgResponseMs":9878,"slowCount":6,"mode":"daily"},{"id":"1798493929658-w6nug","date":"2026-12-28","timestamp":1798493929658,"technique":"numbers","subMode":"pegs2d","subModeLabel":"2 Dígitos (00–99)","level":6,"span":150,"correct":139,"total":150,"accuracy":93,"durationSec":1822,"mode":"daily"},{"id":"1798382221915-wv8no","date":"2026-12-27","timestamp":1798382221915,"technique":"numbers","subMode":"pegs2d","subModeLabel":"2 Dígitos (00–99)","level":6,"span":186,"correct":179,"total":186,"accuracy":96,"durationSec":2178,"mode":"daily"},{"id":"1798325370071-b6kwx","date":"2026-12-26","timestamp":1798325370071,"technique":"numbers","subMode":"pegs2d","subModeLabel":"2 Dígitos (00–99)","level":6,"span":58,"correct":51,"total":58,"accuracy":88,"durationSec":1016,"mode":"daily"},{"id":"1798208853475-eajg1","date":"2026-12-25","timestamp":1798208853475,"technique":"numbers","subMode":"pegs2d","subModeLabel":"2 Dígitos (00–99)","level":6,"span":266,"correct":257,"total":266,"accuracy":97,"durationSec":1105,"mode":"daily"},{"id":"1798146681845-phy3g","date":"2026-12-24","timestamp":1798146681845,"technique":"numbers","subMode":"pegs2d","subModeLabel":"2 Dígitos (00–99)","level":6,"span":610,"correct":585,"total":610,"accuracy":96,"durationSec":6250,"mode":"daily"},{"id":"1798140408833-rzdlh","date":"2026-12-24","timestamp":1798140408833,"technique":"loci","subMode":null,"subModeLabel":null,"level":5,"span":9,"correct":9,"total":9,"accuracy":100,"durationSec":91,"mode":"daily"},{"id":"1797789590078-ok0e4","date":"2026-12-20","timestamp":1797789590078,"technique":"numbers","subMode":"phonemes","subModeLabel":"Fonemas (0–9)","level":6,"span":10,"correct":9,"total":10,"accuracy":90,"durationSec":51,"mode":"daily"},{"id":"1797789529447-imobk","date":"2026-12-20","timestamp":1797789529447,"technique":"loci","subMode":null,"subModeLabel":null,"level":5,"span":9,"correct":6,"total":9,"accuracy":67,"durationSec":100,"mode":"daily"},{"id":"1797789420199-1b2xb","date":"2026-12-20","timestamp":1797789420199,"technique":"loci","subMode":null,"subModeLabel":null,"level":4,"span":8,"correct":7,"total":8,"accuracy":88,"durationSec":89,"mode":"daily"},{"id":"1797700655348-2hq4f","date":"2026-12-19","timestamp":1797700655348,"technique":"numbers","subMode":"pegs2d","subModeLabel":"2 Dígitos (00–99)","level":6,"span":101,"correct":96,"total":101,"accuracy":95,"durationSec":1312,"mode":"free"},{"id":"1797695176906-osl4a","date":"2026-12-19","timestamp":1797695176906,"technique":"numbers","subMode":"pegs2d","subModeLabel":"2 Dígitos (00–99)","level":6,"span":101,"correct":98,"total":101,"accuracy":97,"durationSec":841,"mode":"free"},{"id":"1797694321011-zjbw5","date":"2026-12-19","timestamp":1797694321011,"technique":"numbers","subMode":"phonemes","subModeLabel":"Fonemas (0–9)","level":6,"span":10,"correct":8,"total":10,"accuracy":80,"durationSec":64,"mode":"free"},{"id":"1797691556172-mhp5v","date":"2026-12-19","timestamp":1797691556172,"technique":"numbers","subMode":"pegs2d","subModeLabel":"2 Dígitos (00–99)","level":6,"span":7,"correct":7,"total":7,"accuracy":100,"durationSec":22,"mode":"free"},{"id":"1797689850736-ofh72","date":"2026-12-19","timestamp":1797689850736,"technique":"numbers","subMode":"pegs2d","subModeLabel":"2 Dígitos (00–99)","level":6,"span":623,"correct":558,"total":623,"accuracy":90,"durationSec":3130,"mode":"free"},{"id":"1797686543415-a9j7o","date":"2026-12-19","timestamp":1797686543415,"technique":"numbers","subMode":"pegs2d","subModeLabel":"2 Dígitos (00–99)","level":6,"span":10,"correct":6,"total":10,"accuracy":60,"durationSec":98,"mode":"free"},{"id":"1797686383412-fasu6","date":"2026-12-19","timestamp":1797686383412,"technique":"numbers","subMode":"pegs2d","subModeLabel":"2 Dígitos (00–99)","level":6,"span":10,"correct":7,"total":10,"accuracy":70,"durationSec":83,"mode":"free"},{"id":"1797686297283-hmsjd","date":"2026-12-19","timestamp":1797686297283,"technique":"numbers","subMode":"pegs2d","subModeLabel":"2 Dígitos (00–99)","level":6,"span":10,"correct":8,"total":10,"accuracy":80,"durationSec":89,"mode":"free"},{"id":"1797686204727-3e6kl","date":"2026-12-19","timestamp":1797686204727,"technique":"numbers","subMode":"pegs2d","subModeLabel":"2 Dígitos (00–99)","level":6,"span":10,"correct":8,"total":10,"accuracy":80,"durationSec":106,"mode":"free"},{"id":"1797686096868-o1bb0","date":"2026-12-19","timestamp":1797686096868,"technique":"numbers","subMode":"phonemes","subModeLabel":"Fonemas (0–9)","level":6,"span":10,"correct":9,"total":10,"accuracy":90,"durationSec":47,"mode":"free"},{"id":"1797684934669-l0vp7","date":"2026-12-19","timestamp":1797684934669,"technique":"numbers","subMode":"pegs2d","subModeLabel":"2 Dígitos (00–99)","level":6,"span":10,"correct":7,"total":10,"accuracy":70,"durationSec":172,"mode":"free"},{"id":"1797684758111-laimo","date":"2026-12-19","timestamp":1797684758111,"technique":"numbers","subMode":"pegs2d","subModeLabel":"2 Dígitos (00–99)","level":6,"span":10,"correct":9,"total":10,"accuracy":90,"durationSec":101,"mode":"free"},{"id":"1797684654398-7p9e3","date":"2026-12-19","timestamp":1797684654398,"technique":"numbers","subMode":"phonemes","subModeLabel":"Fonemas (0–9)","level":6,"span":10,"correct":10,"total":10,"accuracy":100,"durationSec":38,"mode":"free"},{"id":"1797683388314-1djt1","date":"2026-12-19","timestamp":1797683388314,"technique":"numbers","level":6,"span":16,"correct":8,"total":16,"accuracy":50,"durationSec":110,"mode":"daily"},{"id":"1797682642569-5ozkv","date":"2026-12-19","timestamp":1797682642569,"technique":"nback","level":1,"span":1,"correct":9,"total":9,"accuracy":100,"durationSec":50,"mode":"daily"},{"id":"1797682586427-iqo31","date":"2026-12-19","timestamp":1797682586427,"technique":"nback","level":1,"span":1,"correct":4,"total":13,"accuracy":31,"durationSec":50,"mode":"daily"},{"id":"1797682490198-f6yuc","date":"2026-12-19","timestamp":1797682490198,"technique":"faces","level":3,"span":5,"correct":5,"total":10,"accuracy":50,"durationSec":127,"mode":"daily"},{"id":"1797682351978-dgene","date":"2026-12-19","timestamp":1797682351978,"technique":"faces","level":2,"span":4,"correct":7,"total":8,"accuracy":88,"durationSec":65,"mode":"daily"},{"id":"1797682279301-yw4na","date":"2026-12-19","timestamp":1797682279301,"technique":"faces","level":2,"span":4,"correct":5,"total":8,"accuracy":63,"durationSec":112,"mode":"daily"},{"id":"1797682160388-takh4","date":"2026-12-19","timestamp":1797682160388,"technique":"faces","level":1,"span":3,"correct":6,"total":6,"accuracy":100,"durationSec":38,"mode":"daily"},{"id":"1797682112141-sdexc","date":"2026-12-19","timestamp":1797682112141,"technique":"chain","level":2,"span":8,"correct":7,"total":7,"accuracy":100,"durationSec":74,"mode":"daily"},{"id":"1797682029361-ogm82","date":"2026-12-19","timestamp":1797682029361,"technique":"chain","level":2,"span":8,"correct":5,"total":7,"accuracy":71,"durationSec":74,"mode":"daily"},{"id":"1797681953395-vwgde","date":"2026-12-19","timestamp":1797681953395,"technique":"chain","level":1,"span":6,"correct":5,"total":5,"accuracy":100,"durationSec":62,"mode":"daily"},{"id":"1797681882667-lvl14","date":"2026-12-19","timestamp":1797681882667,"technique":"chain","level":1,"span":6,"correct":4,"total":5,"accuracy":80,"durationSec":47,"mode":"daily"},{"id":"1797681827632-q5elo","date":"2026-12-19","timestamp":1797681827632,"technique":"chain","level":1,"span":6,"correct":4,"total":5,"accuracy":80,"durationSec":58,"mode":"daily"},{"id":"1797659109681-ijrgi","date":"2026-12-19","timestamp":1797659109681,"technique":"numbers","level":5,"span":14,"correct":14,"total":14,"accuracy":100,"durationSec":139,"mode":"daily"},{"id":"1797658962839-dx3g5","date":"2026-12-19","timestamp":1797658962839,"technique":"numbers","level":4,"span":12,"correct":12,"total":12,"accuracy":100,"durationSec":244,"mode":"daily"},{"id":"1797658684415-b7pff","date":"2026-12-19","timestamp":1797658684415,"technique":"numbers","level":3,"span":10,"correct":10,"total":10,"accuracy":100,"durationSec":78,"mode":"daily"},{"id":"1797658596119-0h6tk","date":"2026-12-19","timestamp":1797658596119,"technique":"numbers","level":3,"span":10,"correct":8,"total":10,"accuracy":80,"durationSec":108,"mode":"daily"},{"id":"1797658481940-zo5u5","date":"2026-12-19","timestamp":1797658481940,"technique":"numbers","level":2,"span":8,"correct":8,"total":8,"accuracy":100,"durationSec":94,"mode":"daily"},{"id":"1797658363167-11ppf","date":"2026-12-19","timestamp":1797658363167,"technique":"numbers","level":2,"span":8,"correct":4,"total":8,"accuracy":50,"durationSec":78,"mode":"daily"},{"id":"1797658280888-4ecx9","date":"2026-12-19","timestamp":1797658280888,"technique":"numbers","level":1,"span":6,"correct":6,"total":6,"accuracy":100,"durationSec":39,"mode":"daily"},{"id":"1797657970149-4430o","date":"2026-12-19","timestamp":1797657970149,"technique":"numbers","level":1,"span":6,"correct":4,"total":6,"accuracy":67,"durationSec":46,"mode":"daily"},{"id":"1797656767731-wue7i","date":"2026-12-19","timestamp":1797656767731,"technique":"loci","level":3,"span":7,"correct":7,"total":7,"accuracy":100,"durationSec":76,"mode":"daily"},{"id":"1797656682917-nfmwe","date":"2026-12-19","timestamp":1797656682917,"technique":"loci","level":2,"span":6,"correct":6,"total":6,"accuracy":100,"durationSec":83,"mode":"daily"},{"id":"1797656589659-6xsne","date":"2026-12-19","timestamp":1797656589659,"technique":"loci","level":1,"span":5,"correct":5,"total":5,"accuracy":100,"durationSec":77,"mode":"daily"}],"palaces":[{"id":"casa","name":"Minha Casa (Clássico)","description":"Percurso natural da entrada até a varanda dos fundos.","stations":[{"name":"Portão / Porta de Entrada","cue":"Maçaneta fria e tapete"},{"name":"Hall / Sapateira","cue":"Cheiro de tênis e espelho"},{"name":"Sofá da Sala","cue":"Almofadas macias"},{"name":"Rack da TV","cue":"Tela brilhante e controle"},{"name":"Mesa de Jantar","cue":"Tampo de madeira e cadeiras"},{"name":"Geladeira","cue":"Porta fria com ímãs"},{"name":"Fogão","cue":"Bocas e panela fervendo"},{"name":"Pia da Cozinha","cue":"Torneira jorrando água"},{"name":"Corredor","cue":"Interruptor e quadros na parede"},{"name":"Guarda-roupa","cue":"Portas grandes com cabides"},{"name":"Cama do Quarto","cue":"Travesseiro e edredom"},{"name":"Escrivaninha","cue":"Luminária e caderno"},{"name":"Espelho do Banheiro","cue":"Vapor no vidro"},{"name":"Chuveiro","cue":"Água quente caindo"},{"name":"Varanda / Quintal","cue":"Vento no rosto e plantas"}]},{"id":"campus","name":"Trajeto Urbano & Campus","description":"Caminho cotidiano da rua até a sala de estudos.","stations":[{"name":"Ponto de Ônibus","cue":"Placa de metal e banco"},{"name":"Semáforo da Esquina","cue":"Luz verde piscando"},{"name":"Padaria da Rua","cue":"Cheiro de pão quente"},{"name":"Portaria Principal","cue":"Catraca giratória"},{"name":"Praça com Fonte","cue":"Barulho de água caindo"},{"name":"Escadaria de Pedra","cue":"Degraus largos"},{"name":"Cafeteria","cue":"Máquina de espresso chiando"},{"name":"Saguão do Elevador","cue":"Botão iluminado"},{"name":"Biblioteca Silenciosa","cue":"Estantes altas de livros"},{"name":"Laboratório","cue":"Bancada branca e vidraria"},{"name":"Auditório","cue":"Fileiras de poltronas vermelhas"},{"name":"Jardim Central","cue":"Grama recém-cortada"},{"name":"Quadra Esportiva","cue":"Tabela e piso pintado"},{"name":"Passarela Elevada","cue":"Vista dos carros embaixo"},{"name":"Mirante / Terraço","cue":"Horizonte aberto"}]},{"id":"mercado","name":"Supermercado","description":"Ordem dos setores de uma compra completa.","stations":[{"name":"Carrinho de Compras","cue":"Roda fazendo barulho"},{"name":"Setor de Hortifrúti","cue":"Banca colorida de frutas"},{"name":"Balcão da Padaria","cue":"Baguete crocante"},{"name":"Açougue","cue":"Vitrine gelada"},{"name":"Laticínios","cue":"Prateleira de queijos e iogurtes"},{"name":"Corredor de Grãos e Massas","cue":"Pacotes empilhados"},{"name":"Café e Chás","cue":"Aroma torrado forte"},{"name":"Geladeira de Bebidas","cue":"Garrafas suadas"},{"name":"Ilha de Congelados","cue":"Névoa gelada ao abrir"},{"name":"Corredor de Limpeza","cue":"Cheiro de sabão e lavanda"},{"name":"Farmácia / Higiene","cue":"Espelho e frascos"},{"name":"Papelaria","cue":"Canetas coloridas"},{"name":"Floricultura","cue":"Vasos com terra úmida"},{"name":"Esteira do Caixa","cue":"Bipe do leitor de código"},{"name":"Saída / Estacionamento","cue":"Sacolas e porta-malas"}]}],"customPegs":{},"pegStats":{"22":{"attempts":1,"correct":1,"wrong":0,"slowCount":0,"hintCount":0,"streak":1,"totalMs":1468,"ewmaMs":1468,"lastMs":1468,"minMs":1468,"maxMs":1468,"lastOk":true,"lastSlow":false,"lastHint":false,"lastGiven":"22","lastKind":"w2n","lastSeenAt":1798587499347,"byDir":{"n2w":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0},"w2n":{"attempts":1,"correct":1,"wrong":0,"ewmaMs":1468}}},"23":{"attempts":1,"correct":1,"wrong":0,"slowCount":0,"hintCount":0,"streak":1,"totalMs":3532,"ewmaMs":3532,"lastMs":3532,"minMs":3532,"maxMs":3532,"lastOk":true,"lastSlow":false,"lastHint":false,"lastGiven":"23","lastKind":"w2n","lastSeenAt":1798587615282,"byDir":{"n2w":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0},"w2n":{"attempts":1,"correct":1,"wrong":0,"ewmaMs":3532}}},"25":{"attempts":1,"correct":1,"wrong":0,"slowCount":0,"hintCount":0,"streak":1,"totalMs":1884,"ewmaMs":1884,"lastMs":1884,"minMs":1884,"maxMs":1884,"lastOk":true,"lastSlow":false,"lastHint":false,"lastGiven":"25","lastKind":"w2n","lastSeenAt":1798587489601,"byDir":{"n2w":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0},"w2n":{"attempts":1,"correct":1,"wrong":0,"ewmaMs":1884}}},"31":{"attempts":2,"correct":2,"wrong":0,"slowCount":1,"hintCount":0,"streak":1,"totalMs":25169,"ewmaMs":14841,"lastMs":5064,"minMs":5064,"maxMs":20105,"lastOk":true,"lastSlow":false,"lastHint":false,"lastGiven":"moto","lastKind":"n2w","lastSeenAt":1798587549901,"byDir":{"n2w":{"attempts":2,"correct":2,"wrong":0,"ewmaMs":14841},"w2n":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0}}},"32":{"attempts":1,"correct":1,"wrong":0,"slowCount":0,"hintCount":0,"streak":1,"totalMs":2279,"ewmaMs":2279,"lastMs":2279,"minMs":2279,"maxMs":2279,"lastOk":true,"lastSlow":false,"lastHint":false,"lastGiven":"32","lastKind":"w2n","lastSeenAt":1798587216435,"byDir":{"n2w":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0},"w2n":{"attempts":1,"correct":1,"wrong":0,"ewmaMs":2279}}},"40":{"attempts":1,"correct":1,"wrong":0,"slowCount":1,"hintCount":0,"streak":0,"totalMs":6854,"ewmaMs":6854,"lastMs":6854,"minMs":6854,"maxMs":6854,"lastOk":true,"lastSlow":true,"lastHint":false,"lastGiven":"raso","lastKind":"n2w","lastSeenAt":1798493985800,"byDir":{"n2w":{"attempts":1,"correct":1,"wrong":0,"ewmaMs":6854},"w2n":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0}}},"41":{"attempts":1,"correct":1,"wrong":0,"slowCount":0,"hintCount":0,"streak":1,"totalMs":4424,"ewmaMs":4424,"lastMs":4424,"minMs":4424,"maxMs":4424,"lastOk":true,"lastSlow":false,"lastHint":false,"lastGiven":"rato","lastKind":"n2w","lastSeenAt":1798587413196,"byDir":{"n2w":{"attempts":1,"correct":1,"wrong":0,"ewmaMs":4424},"w2n":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0}}},"43":{"attempts":8,"correct":8,"wrong":0,"slowCount":5,"hintCount":0,"streak":2,"totalMs":77908,"ewmaMs":7054,"lastMs":4356,"minMs":4356,"maxMs":21222,"lastOk":true,"lastSlow":false,"lastHint":false,"lastGiven":"remo","lastKind":"n2w","lastSeenAt":1798587529920,"byDir":{"n2w":{"attempts":8,"correct":8,"wrong":0,"ewmaMs":7054},"w2n":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0}}},"48":{"attempts":3,"correct":1,"wrong":2,"slowCount":0,"hintCount":0,"streak":1,"totalMs":13906,"ewmaMs":4707,"lastMs":6110,"minMs":3717,"maxMs":6110,"lastOk":true,"lastSlow":false,"lastHint":false,"lastGiven":"48","lastKind":"w2n","lastSeenAt":1798587525563,"byDir":{"n2w":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0},"w2n":{"attempts":3,"correct":1,"wrong":2,"ewmaMs":4707}}},"50":{"attempts":2,"correct":2,"wrong":0,"slowCount":1,"hintCount":0,"streak":1,"totalMs":11403,"ewmaMs":6265,"lastMs":3824,"minMs":3824,"maxMs":7579,"lastOk":true,"lastSlow":false,"lastHint":false,"lastGiven":"laço","lastKind":"n2w","lastSeenAt":1798587247174,"byDir":{"n2w":{"attempts":2,"correct":2,"wrong":0,"ewmaMs":6265},"w2n":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0}}},"51":{"attempts":5,"correct":5,"wrong":0,"slowCount":2,"hintCount":0,"streak":3,"totalMs":51609,"ewmaMs":9551,"lastMs":5180,"minMs":3704,"maxMs":27711,"lastOk":true,"lastSlow":false,"lastHint":false,"lastGiven":"lata","lastKind":"n2w","lastSeenAt":1798587473788,"byDir":{"n2w":{"attempts":5,"correct":5,"wrong":0,"ewmaMs":9551},"w2n":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0}}},"54":{"attempts":1,"correct":1,"wrong":0,"slowCount":0,"hintCount":0,"streak":1,"totalMs":4427,"ewmaMs":4427,"lastMs":4427,"minMs":4427,"maxMs":4427,"lastOk":true,"lastSlow":false,"lastHint":false,"lastGiven":"54","lastKind":"w2n","lastSeenAt":1798493964669,"byDir":{"n2w":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0},"w2n":{"attempts":1,"correct":1,"wrong":0,"ewmaMs":4427}}},"58":{"attempts":1,"correct":1,"wrong":0,"slowCount":1,"hintCount":0,"streak":0,"totalMs":5733,"ewmaMs":5733,"lastMs":5733,"minMs":5733,"maxMs":5733,"lastOk":true,"lastSlow":true,"lastHint":false,"lastGiven":"58","lastKind":"w2n","lastSeenAt":1798493978945,"byDir":{"n2w":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0},"w2n":{"attempts":1,"correct":1,"wrong":0,"ewmaMs":5733}}},"60":{"attempts":5,"correct":5,"wrong":0,"slowCount":3,"hintCount":0,"streak":2,"totalMs":44175,"ewmaMs":7273,"lastMs":2564,"minMs":2564,"maxMs":14922,"lastOk":true,"lastSlow":false,"lastHint":false,"lastGiven":"gesso","lastKind":"n2w","lastSeenAt":1798587451252,"byDir":{"n2w":{"attempts":5,"correct":5,"wrong":0,"ewmaMs":7273},"w2n":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0}}},"61":{"attempts":6,"correct":6,"wrong":0,"slowCount":4,"hintCount":0,"streak":2,"totalMs":63414,"ewmaMs":8550,"lastMs":4272,"minMs":4272,"maxMs":18149,"lastOk":true,"lastSlow":false,"lastHint":false,"lastGiven":"judeu","lastKind":"n2w","lastSeenAt":1798587534193,"byDir":{"n2w":{"attempts":6,"correct":6,"wrong":0,"ewmaMs":8550},"w2n":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0}}},"68":{"attempts":1,"correct":0,"wrong":1,"slowCount":1,"hintCount":0,"streak":0,"totalMs":30000,"ewmaMs":30000,"lastMs":30000,"minMs":30000,"maxMs":30000,"lastOk":false,"lastSlow":true,"lastHint":false,"lastGiven":"fsdfd","lastKind":"n2w","lastSeenAt":1798587606502,"byDir":{"n2w":{"attempts":1,"correct":0,"wrong":1,"ewmaMs":30000},"w2n":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0}}},"72":{"attempts":4,"correct":4,"wrong":0,"slowCount":2,"hintCount":0,"streak":2,"totalMs":25562,"ewmaMs":6018,"lastMs":3141,"minMs":3141,"maxMs":10366,"lastOk":true,"lastSlow":false,"lastHint":false,"lastGiven":"cano","lastKind":"n2w","lastSeenAt":1798587404794,"byDir":{"n2w":{"attempts":4,"correct":4,"wrong":0,"ewmaMs":6018},"w2n":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0}}},"78":{"attempts":3,"correct":3,"wrong":0,"slowCount":2,"hintCount":0,"streak":1,"totalMs":35527,"ewmaMs":13368,"lastMs":10642,"minMs":4464,"maxMs":20421,"lastOk":true,"lastSlow":true,"lastHint":false,"lastGiven":"café","lastKind":"n2w","lastSeenAt":1798587544836,"byDir":{"n2w":{"attempts":3,"correct":3,"wrong":0,"ewmaMs":13368},"w2n":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0}}},"85":{"attempts":4,"correct":4,"wrong":0,"slowCount":2,"hintCount":0,"streak":2,"totalMs":40849,"ewmaMs":9962,"lastMs":3856,"minMs":2455,"maxMs":23250,"lastOk":true,"lastSlow":false,"lastHint":false,"lastGiven":"vila","lastKind":"n2w","lastSeenAt":1798587455109,"byDir":{"n2w":{"attempts":4,"correct":4,"wrong":0,"ewmaMs":9962},"w2n":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0}}},"96":{"attempts":1,"correct":1,"wrong":0,"slowCount":0,"hintCount":0,"streak":1,"totalMs":4149,"ewmaMs":4149,"lastMs":4149,"minMs":4149,"maxMs":4149,"lastOk":true,"lastSlow":false,"lastHint":false,"lastGiven":"96","lastKind":"w2n","lastSeenAt":1798587316776,"byDir":{"n2w":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0},"w2n":{"attempts":1,"correct":1,"wrong":0,"ewmaMs":4149}}},"06":{"attempts":3,"correct":3,"wrong":0,"slowCount":1,"hintCount":0,"streak":2,"totalMs":14614,"ewmaMs":5279,"lastMs":3976,"minMs":3114,"maxMs":7524,"lastOk":true,"lastSlow":false,"lastHint":false,"lastGiven":"soja","lastKind":"n2w","lastSeenAt":1798587408772,"byDir":{"n2w":{"attempts":3,"correct":3,"wrong":0,"ewmaMs":5279},"w2n":{"attempts":0,"correct":0,"wrong":0,"ewmaMs":0}}}},"pegAttempts":[{"id":"1798587615282-oapa","ts":1798587615282,"date":"2026-12-29","code":"23","peg":"Nome","kind":"w2n","ok":true,"given":"23","isOfficial":true,"responseMs":3532,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587606502-6q2m","ts":1798587606502,"date":"2026-12-29","code":"68","peg":"Chave","kind":"n2w","ok":false,"given":"fsdfd","isOfficial":false,"responseMs":30000,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587549901-9apk","ts":1798587549901,"date":"2026-12-29","code":"31","peg":"Moto","kind":"n2w","ok":true,"given":"moto","isOfficial":true,"responseMs":5064,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587544836-849q","ts":1798587544836,"date":"2026-12-29","code":"78","peg":"Café","kind":"n2w","ok":true,"given":"café","isOfficial":true,"responseMs":10642,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587534193-8a8m","ts":1798587534193,"date":"2026-12-29","code":"61","peg":"Judeu","kind":"n2w","ok":true,"given":"judeu","isOfficial":true,"responseMs":4272,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587529920-qs8z","ts":1798587529920,"date":"2026-12-29","code":"43","peg":"Remo","kind":"n2w","ok":true,"given":"remo","isOfficial":true,"responseMs":4356,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587525563-lzoa","ts":1798587525563,"date":"2026-12-29","code":"48","peg":"Refém","kind":"w2n","ok":true,"given":"48","isOfficial":true,"responseMs":6110,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587519452-ux2f","ts":1798587519452,"date":"2026-12-29","code":"31","peg":"Moto","kind":"n2w","ok":true,"given":"moto","isOfficial":true,"responseMs":20105,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587499347-wdhm","ts":1798587499347,"date":"2026-12-29","code":"22","peg":"Nona","kind":"w2n","ok":true,"given":"22","isOfficial":true,"responseMs":1468,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587493320-ajcp","ts":1798587493320,"date":"2026-12-29","code":"48","peg":"Refém","kind":"w2n","ok":false,"given":"78","isOfficial":true,"responseMs":3717,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587489601-io82","ts":1798587489601,"date":"2026-12-29","code":"25","peg":"Anel","kind":"w2n","ok":true,"given":"25","isOfficial":true,"responseMs":1884,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587487717-bsnk","ts":1798587487717,"date":"2026-12-29","code":"43","peg":"Remo","kind":"n2w","ok":true,"given":"remo","isOfficial":true,"responseMs":8109,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587477868-gnq2","ts":1798587477868,"date":"2026-12-29","code":"48","peg":"Refém","kind":"w2n","ok":false,"given":"47","isOfficial":true,"responseMs":4079,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587473788-r7yx","ts":1798587473788,"date":"2026-12-29","code":"51","peg":"Lata","kind":"n2w","ok":true,"given":"lata","isOfficial":true,"responseMs":5180,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587468607-u1mh","ts":1798587468607,"date":"2026-12-29","code":"78","peg":"Café","kind":"n2w","ok":true,"given":"café","isOfficial":true,"responseMs":4464,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587464142-x4ny","ts":1798587464142,"date":"2026-12-29","code":"61","peg":"Judeu","kind":"n2w","ok":true,"given":"judeu","isOfficial":true,"responseMs":4300,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587459841-3bk4","ts":1798587459841,"date":"2026-12-29","code":"43","peg":"Remo","kind":"n2w","ok":true,"given":"remo","isOfficial":true,"responseMs":4731,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587455109-17wa","ts":1798587455109,"date":"2026-12-29","code":"85","peg":"Vila","kind":"n2w","ok":true,"given":"vila","isOfficial":true,"responseMs":3856,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587451252-agvr","ts":1798587451252,"date":"2026-12-29","code":"60","peg":"Gesso","kind":"n2w","ok":true,"given":"gesso","isOfficial":true,"responseMs":2564,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587448687-m6bq","ts":1798587448687,"date":"2026-12-29","code":"78","peg":"Café","kind":"n2w","ok":true,"given":"café","isOfficial":true,"responseMs":20421,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587428265-n68c","ts":1798587428265,"date":"2026-12-29","code":"61","peg":"Judeu","kind":"n2w","ok":true,"given":"judeu","isOfficial":true,"responseMs":15069,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587413196-v8x5","ts":1798587413196,"date":"2026-12-29","code":"41","peg":"Rato","kind":"n2w","ok":true,"given":"rato","isOfficial":true,"responseMs":4424,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587408772-zm8q","ts":1798587408772,"date":"2026-12-29","code":"06","peg":"Soja","kind":"n2w","ok":true,"given":"soja","isOfficial":true,"responseMs":3976,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587404794-5iy7","ts":1798587404794,"date":"2026-12-29","code":"72","peg":"Cano","kind":"n2w","ok":true,"given":"cano","isOfficial":true,"responseMs":3141,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587401652-pb5f","ts":1798587401652,"date":"2026-12-29","code":"51","peg":"Lata","kind":"n2w","ok":true,"given":"lata","isOfficial":true,"responseMs":3704,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587397947-672w","ts":1798587397947,"date":"2026-12-29","code":"61","peg":"Judeu","kind":"n2w","ok":true,"given":"judeu","isOfficial":true,"responseMs":11623,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587386323-ihla","ts":1798587386323,"date":"2026-12-29","code":"43","peg":"Remo","kind":"n2w","ok":true,"given":"remo","isOfficial":true,"responseMs":5866,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587380456-byxn","ts":1798587380456,"date":"2026-12-29","code":"85","peg":"Vila","kind":"n2w","ok":true,"given":"vila","isOfficial":true,"responseMs":2455,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587378000-tnas","ts":1798587378000,"date":"2026-12-29","code":"60","peg":"Gesso","kind":"n2w","ok":true,"given":"gesso","isOfficial":true,"responseMs":3796,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587374203-xw2d","ts":1798587374203,"date":"2026-12-29","code":"51","peg":"Lata","kind":"n2w","ok":true,"given":"lata","isOfficial":true,"responseMs":9773,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587361441-rx05","ts":1798587361441,"date":"2026-12-29","code":"61","peg":"Judeu","kind":"n2w","ok":true,"given":"jetta","isOfficial":false,"responseMs":10001,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587351439-jtyj","ts":1798587351439,"date":"2026-12-29","code":"43","peg":"Remo","kind":"n2w","ok":true,"given":"remo","isOfficial":true,"responseMs":9108,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587342330-6488","ts":1798587342330,"date":"2026-12-29","code":"85","peg":"Vila","kind":"n2w","ok":true,"given":"vila","isOfficial":true,"responseMs":11288,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587329290-bsvh","ts":1798587329290,"date":"2026-12-29","code":"60","peg":"Gesso","kind":"n2w","ok":true,"given":"geso","isOfficial":false,"responseMs":12514,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587316776-uu67","ts":1798587316776,"date":"2026-12-29","code":"96","peg":"Beijo","kind":"w2n","ok":true,"given":"96","isOfficial":true,"responseMs":4149,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587311533-tn92","ts":1798587311533,"date":"2026-12-29","code":"61","peg":"Judeu","kind":"n2w","ok":true,"given":"jetta","isOfficial":false,"responseMs":18149,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587293383-te6b","ts":1798587293383,"date":"2026-12-29","code":"43","peg":"Remo","kind":"n2w","ok":true,"given":"remo","isOfficial":true,"responseMs":11550,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587280805-2qgo","ts":1798587280805,"date":"2026-12-29","code":"85","peg":"Vila","kind":"n2w","ok":true,"given":"fala","isOfficial":false,"responseMs":23250,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587257555-blwz","ts":1798587257555,"date":"2026-12-29","code":"60","peg":"Gesso","kind":"n2w","ok":true,"given":"gesso","isOfficial":true,"responseMs":10379,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587247174-1x7q","ts":1798587247174,"date":"2026-12-29","code":"50","peg":"Laço","kind":"n2w","ok":true,"given":"laço","isOfficial":true,"responseMs":3824,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587243350-s1bv","ts":1798587243350,"date":"2026-12-29","code":"06","peg":"Soja","kind":"n2w","ok":true,"given":"soja","isOfficial":true,"responseMs":3114,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587240234-v49q","ts":1798587240234,"date":"2026-12-29","code":"72","peg":"Cano","kind":"n2w","ok":true,"given":"cano","isOfficial":true,"responseMs":3634,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587236599-jx71","ts":1798587236599,"date":"2026-12-29","code":"51","peg":"Lata","kind":"n2w","ok":true,"given":"lata","isOfficial":true,"responseMs":5241,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587231358-y3b5","ts":1798587231358,"date":"2026-12-29","code":"60","peg":"Gesso","kind":"n2w","ok":true,"given":"gesso","isOfficial":true,"responseMs":14922,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587216435-tho4","ts":1798587216435,"date":"2026-12-29","code":"32","peg":"Mina","kind":"w2n","ok":true,"given":"32","isOfficial":true,"responseMs":2279,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798587213004-im56","ts":1798587213004,"date":"2026-12-29","code":"06","peg":"Soja","kind":"n2w","ok":true,"given":"sexo","isOfficial":false,"responseMs":7524,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587205479-bp6r","ts":1798587205479,"date":"2026-12-29","code":"72","peg":"Cano","kind":"n2w","ok":true,"given":"cano","isOfficial":true,"responseMs":8421,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798587197050-nbsy","ts":1798587197050,"date":"2026-12-29","code":"51","peg":"Lata","kind":"n2w","ok":true,"given":"lata","isOfficial":true,"responseMs":27711,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798494010100-xkkd","ts":1798494010100,"date":"2026-12-28","code":"72","peg":"Cano","kind":"n2w","ok":true,"given":"cano","isOfficial":true,"responseMs":10366,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798493999733-d9kj","ts":1798493999733,"date":"2026-12-28","code":"43","peg":"Remo","kind":"n2w","ok":true,"given":"remo","isOfficial":true,"responseMs":12966,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798493985800-gxm6","ts":1798493985800,"date":"2026-12-28","code":"40","peg":"Rosa","kind":"n2w","ok":true,"given":"raso","isOfficial":false,"responseMs":6854,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798493978945-zji5","ts":1798493978945,"date":"2026-12-28","code":"58","peg":"Luva","kind":"w2n","ok":true,"given":"58","isOfficial":true,"responseMs":5733,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798493972249-q3r2","ts":1798493972249,"date":"2026-12-28","code":"50","peg":"Laço","kind":"n2w","ok":true,"given":"lousa","isOfficial":false,"responseMs":7579,"slow":true,"hintUsed":false,"aidShown":false},{"id":"1798493964669-xwbu","ts":1798493964669,"date":"2026-12-28","code":"54","peg":"Loira","kind":"w2n","ok":true,"given":"54","isOfficial":true,"responseMs":4427,"slow":false,"hintUsed":false,"aidShown":false},{"id":"1798493960238-o52p","ts":1798493960238,"date":"2026-12-28","code":"43","peg":"Remo","kind":"n2w","ok":true,"given":"remo","isOfficial":true,"responseMs":21222,"slow":true,"hintUsed":false,"aidShown":false}]};

// ==========================================================================
// Memória 30 — Persistência, Metas Diárias e Métricas de Rendimento
// ==========================================================================

const STORAGE_KEY = "mnemo30_state_v1";
const DEVICE_ID_KEY = "mnemo30_device_id";
let cachedDeviceId = null;

function getDeviceId() {
  if (cachedDeviceId) return cachedDeviceId;
  try {
    const existing = memoriaStorage.getItem(DEVICE_ID_KEY);
    if (existing) {
      cachedDeviceId = existing;
      return cachedDeviceId;
    }
    const generated = `dev_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
    memoriaStorage.setItem(DEVICE_ID_KEY, generated);
    cachedDeviceId = generated;
    return cachedDeviceId;
  } catch (_) {
    cachedDeviceId = `dev_mem_${Math.random().toString(36).slice(2, 8)}`;
    return cachedDeviceId;
  }
}

function emptyBlockSeconds() {
  return { loci: 0, numbers: 0, chain: 0, faces: 0, nback: 0 };
}

function emptyBlocksDone() {
  return { loci: false, numbers: false, chain: false, faces: false, nback: false };
}

function getLocalDateKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function createInitialTechniqueStats() {
  return {
    loci: { level: 1, bestSpan: 0, totalRounds: 0, totalCorrect: 0, totalItems: 0, totalSeconds: 0 },
    numbers: { level: 1, bestSpan: 0, totalRounds: 0, totalCorrect: 0, totalItems: 0, totalSeconds: 0 },
    chain: { level: 1, bestSpan: 0, totalRounds: 0, totalCorrect: 0, totalItems: 0, totalSeconds: 0 },
    faces: { level: 1, bestSpan: 0, totalRounds: 0, totalCorrect: 0, totalItems: 0, totalSeconds: 0 },
    nback: { level: 1, bestSpan: 1, totalRounds: 0, totalCorrect: 0, totalItems: 0, totalSeconds: 0 }
  };
}

function createDefaultState() {
  const now = Date.now();
  return {
    version: 1,
    updatedAt: now,
    settingsUpdatedAt: now,
    palacesUpdatedAt: now,
    resetAt: 0,
    settings: {
      dailyGoalMinutes: 30,
      blockMinutes: 6,
      theme: "light",
      soundEnabled: true,
      speechEnabled: true,
      selectedPalaceId: "casa",
      includeAbstract: false
    },
    dailyLogs: {},
    techniqueStats: createInitialTechniqueStats(),
    history: [],
    palaces: JSON.parse(JSON.stringify(DEFAULT_PALACES)),
    customPegs: {},
    customPegsMeta: {},
    pegStats: {},
    pegAttempts: []
  };
}

function normalizeStateObject(parsed) {
  const def = createDefaultState();
  const base = parsed && typeof parsed === "object" ? parsed : {};
  return {
    ...def,
    ...base,
    updatedAt: typeof base.updatedAt === "number" ? base.updatedAt : Date.now(),
    settingsUpdatedAt: typeof base.settingsUpdatedAt === "number" ? base.settingsUpdatedAt : (base.updatedAt || 0),
    palacesUpdatedAt: typeof base.palacesUpdatedAt === "number" ? base.palacesUpdatedAt : (base.updatedAt || 0),
    resetAt: typeof base.resetAt === "number" ? base.resetAt : 0,
    settings: { ...def.settings, ...(base.settings || {}) },
    techniqueStats: { ...def.techniqueStats, ...(base.techniqueStats || {}) },
    dailyLogs: base.dailyLogs && typeof base.dailyLogs === "object" ? base.dailyLogs : {},
    history: Array.isArray(base.history) ? base.history : [],
    palaces: Array.isArray(base.palaces) && base.palaces.length ? base.palaces : def.palaces,
    customPegs: base.customPegs && typeof base.customPegs === "object" ? base.customPegs : {},
    customPegsMeta: base.customPegsMeta && typeof base.customPegsMeta === "object" ? base.customPegsMeta : {},
    pegStats: base.pegStats && typeof base.pegStats === "object" ? base.pegStats : {},
    pegAttempts: Array.isArray(base.pegAttempts) ? base.pegAttempts : []
  };
}

function createSeededState() {
  const seed = JSON.parse(JSON.stringify(EMBEDDED_BACKUP_STATE));
  seed.embeddedSeedVersion = EMBEDDED_SEED_VERSION;
  seed.updatedAt = seed.updatedAt || 1798588400000;
  seed.settingsUpdatedAt = seed.settingsUpdatedAt || 1798588400000;
  seed.palacesUpdatedAt = seed.palacesUpdatedAt || 1798588400000;
  return normalizeStateObject(seed);
}

function loadState() {
  try {
    const raw = memoriaStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = createSeededState();
      saveState(seeded, { skipSync: true });
      return seeded;
    }
    const parsed = JSON.parse(raw);
    const shouldUpgradeFromSeed =
      parsed.embeddedSeedVersion !== EMBEDDED_SEED_VERSION && (
        !parsed.dailyLogs?.["2026-12-24"] ||
        (
          (parsed.dailyLogs?.["2026-12-29"]?.seconds || 0) < 1800 &&
          parsed.history?.[0]?.id === "1798588376144-1gjb1"
        )
      );
    if (shouldUpgradeFromSeed) {
      const seeded = createSeededState();
      saveState(seeded, { skipSync: true });
      return seeded;
    }
    return normalizeStateObject(parsed);
  } catch (err) {
    console.warn("Falha ao carregar estado, iniciando com backup embutido:", err);
    return createSeededState();
  }
}

function saveState(state, { skipSync = false } = {}) {
  try {
    if (!skipSync) {
      state.updatedAt = Date.now();
    }
    memoriaStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    if (!skipSync && typeof window !== "undefined" && window.MemoriaSync?.notifyLocalChange) {
      window.MemoriaSync.notifyLocalChange(state);
    }
  } catch (err) {
    console.warn("Falha ao salvar estado:", err);
  }
}

function ensureDayByDevice(log) {
  if (!log.byDevice || typeof log.byDevice !== "object") {
    log.byDevice = {};
    const prevSec = log.seconds || 0;
    const prevBlocks = log.blockSeconds || emptyBlockSeconds();
    const hasBlocks = TECHNIQUE_ORDER.some((t) => (prevBlocks[t] || 0) > 0);
    if (prevSec > 0 || hasBlocks) {
      log.byDevice.legacy = {
        seconds: prevSec,
        blockSeconds: { ...emptyBlockSeconds(), ...prevBlocks }
      };
    }
  }
  const devId = getDeviceId();
  if (!log.byDevice[devId]) {
    log.byDevice[devId] = { seconds: 0, blockSeconds: emptyBlockSeconds() };
  } else if (!log.byDevice[devId].blockSeconds) {
    log.byDevice[devId].blockSeconds = emptyBlockSeconds();
  }
  return log.byDevice[devId];
}

function ensureTodayLog(state, dateKey = getLocalDateKey()) {
  if (!state.dailyLogs[dateKey]) {
    state.dailyLogs[dateKey] = {
      seconds: 0,
      rounds: 0,
      blocksDone: emptyBlocksDone(),
      blockSeconds: emptyBlockSeconds(),
      byDevice: {}
    };
  } else {
    const log = state.dailyLogs[dateKey];
    if (!log.blocksDone) log.blocksDone = emptyBlocksDone();
    if (!log.blockSeconds) log.blockSeconds = emptyBlockSeconds();
  }
  ensureDayByDevice(state.dailyLogs[dateKey]);
  return state.dailyLogs[dateKey];
}

function addActiveSecond(state, techniqueId = null, dateKey = getLocalDateKey()) {
  const today = ensureTodayLog(state, dateKey);
  const devBucket = ensureDayByDevice(today);
  today.seconds += 1;
  devBucket.seconds += 1;
  if (techniqueId && TECHNIQUE_ORDER.includes(techniqueId)) {
    today.blockSeconds[techniqueId] = (today.blockSeconds[techniqueId] || 0) + 1;
    devBucket.blockSeconds[techniqueId] = (devBucket.blockSeconds[techniqueId] || 0) + 1;
    if (state.techniqueStats[techniqueId]) {
      state.techniqueStats[techniqueId].totalSeconds += 1;
    }
    const blockTargetSec = Math.max(60, (state.settings.blockMinutes || 6) * 60);
    if (today.blockSeconds[techniqueId] >= blockTargetSec) {
      today.blocksDone[techniqueId] = true;
    }
  }
}

function revertActiveSeconds(state, ticks = []) {
  if (!Array.isArray(ticks) || ticks.length === 0) return;
  const blockTargetSec = Math.max(60, (state.settings.blockMinutes || 6) * 60);
  const touchedBlocks = new Set();

  for (const tick of ticks) {
    const dateKey = tick.dateKey || getLocalDateKey();
    const techId = tick.techId || null;
    const log = state.dailyLogs[dateKey];
    if (log) {
      const devBucket = ensureDayByDevice(log);
      log.seconds = Math.max(0, (log.seconds || 0) - 1);
      devBucket.seconds = Math.max(0, (devBucket.seconds || 0) - 1);
      if (techId && TECHNIQUE_ORDER.includes(techId)) {
        log.blockSeconds[techId] = Math.max(0, (log.blockSeconds[techId] || 0) - 1);
        devBucket.blockSeconds[techId] = Math.max(0, (devBucket.blockSeconds[techId] || 0) - 1);
        touchedBlocks.add(`${dateKey}::${techId}`);
      }
    }
    if (techId && TECHNIQUE_ORDER.includes(techId) && state.techniqueStats[techId]) {
      state.techniqueStats[techId].totalSeconds = Math.max(
        0,
        (state.techniqueStats[techId].totalSeconds || 0) - 1
      );
    }
  }

  for (const key of touchedBlocks) {
    const [dateKey, techId] = key.split("::");
    const log = state.dailyLogs[dateKey];
    if (!log) continue;
    const hasRoundToday = state.history.some(
      (entry) => entry.date === dateKey && entry.technique === techId
    );
    if (!hasRoundToday && (log.blockSeconds[techId] || 0) < blockTargetSec) {
      log.blocksDone[techId] = false;
    }
  }
}

function recordRoundResult(state, payload) {
  const { technique, subMode, subModeLabel, level, span, correct, total, durationSec, mode, avgResponseMs, slowCount } = payload;
  const accuracy = total > 0 ? Math.round((correct / total) * 100) : 0;
  const dateKey = getLocalDateKey();
  const today = ensureTodayLog(state, dateKey);
  today.rounds += 1;
  if (TECHNIQUE_ORDER.includes(technique)) {
    today.blocksDone[technique] = true;
  }

  const tStat = state.techniqueStats[technique];
  let levelChange = 0;
  const countsForLevel = technique !== "numbers" || !subMode || subMode === "sequence";

  if (tStat) {
    tStat.totalRounds += 1;
    tStat.totalCorrect += correct;
    tStat.totalItems += total;
    if (countsForLevel) {
      if (accuracy >= 70 && span > tStat.bestSpan) {
        tStat.bestSpan = span;
      } else if (technique === "nback" && accuracy >= 75 && span > tStat.bestSpan) {
        tStat.bestSpan = span;
      }

      // Progressão adaptativa quando joga no nível atual
      if (level >= tStat.level) {
        if (accuracy >= 85 && tStat.level < 10) {
          tStat.level += 1;
          levelChange = 1;
        } else if (accuracy < 45 && tStat.level > 1) {
          tStat.level -= 1;
          levelChange = -1;
        }
      }
    }
  }

  const entry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: dateKey,
    timestamp: Date.now(),
    technique,
    subMode: subMode || null,
    subModeLabel: subModeLabel || null,
    level,
    span,
    correct,
    total,
    accuracy,
    durationSec: Math.round(durationSec || 0),
    avgResponseMs: avgResponseMs ? Math.round(avgResponseMs) : null,
    slowCount: typeof slowCount === "number" ? slowCount : null,
    mode: mode || "free"
  };

  state.history.unshift(entry);
  if (state.history.length > 350) {
    state.history = state.history.slice(0, 350);
  }

  saveState(state);
  return { entry, levelChange };
}

function getGoalStreaks(state) {
  const goalSec = (state.settings.dailyGoalMinutes || 30) * 60;
  const today = new Date();
  const todayKey = getLocalDateKey(today);

  let goalStreak = 0;
  let activeStreak = 0;
  let daysHitGoal = 0;

  Object.values(state.dailyLogs).forEach((log) => {
    if ((log.seconds || 0) >= goalSec) daysHitGoal += 1;
  });

  // Calcular sequência de dias na meta (permitindo que hoje ainda esteja em andamento)
  for (let offset = 0; offset < 365; offset++) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const key = getLocalDateKey(d);
    const sec = state.dailyLogs[key]?.seconds || 0;

    if (offset === 0 && key === todayKey && sec < goalSec) {
      continue;
    }
    if (sec >= goalSec) {
      goalStreak += 1;
    } else {
      break;
    }
  }

  // Sequência de dias ativos (qualquer treino >= 1 min)
  for (let offset = 0; offset < 365; offset++) {
    const d = new Date(today);
    d.setDate(today.getDate() - offset);
    const key = getLocalDateKey(d);
    const sec = state.dailyLogs[key]?.seconds || 0;
    if (offset === 0 && key === todayKey && sec < 60) {
      continue;
    }
    if (sec >= 60) {
      activeStreak += 1;
    } else {
      break;
    }
  }

  return { goalStreak, activeStreak, daysHitGoal };
}

function getMemoryScore(state) {
  const stats = state.techniqueStats;
  let levelSum = 0;
  let accSum = 0;
  let practicedCount = 0;

  TECHNIQUE_ORDER.forEach((id) => {
    const s = stats[id];
    levelSum += (s?.level || 1);
    if (s && s.totalItems > 0) {
      accSum += (s.totalCorrect / s.totalItems) * 100;
      practicedCount += 1;
    }
  });

  const avgAcc = practicedCount > 0 ? accSum / practicedCount : 0;
  const levelComponent = (levelSum / (TECHNIQUE_ORDER.length * 10)) * 550;
  const accComponent = (avgAcc / 100) * 300;
  const consistencyBonus = Math.min(150, getGoalStreaks(state).daysHitGoal * 10);

  if (practicedCount === 0) return 0;
  return Math.round(levelComponent + accComponent + consistencyBonus);
}

function getPegForCode(state, code) {
  if (state.customPegs && state.customPegs[code]) {
    return state.customPegs[code];
  }
  return MAJOR_DEFAULT_PEGS[code] || "";
}

// ==========================================================================
// Registro Inteligente de Pinos (00-99): Acertos, Erros, Tempo e Repetição
// ==========================================================================

function formatResponseSec(ms) {
  const sec = Math.max(0, (ms || 0) / 1000);
  return `${sec.toFixed(1).replace(".", ",")}s`;
}

function getPegSlowThresholdMs(state) {
  const attempts = Array.isArray(state?.pegAttempts) ? state.pegAttempts : [];
  const recentCorrect = attempts
    .filter((a) => a && a.ok && typeof a.responseMs === "number" && a.responseMs > 0)
    .slice(0, 100);

  if (recentCorrect.length < 10) {
    return 4500;
  }

  const times = recentCorrect.map((a) => a.responseMs).sort((a, b) => a - b);
  const mid = Math.floor(times.length / 2);
  const median = times.length % 2 === 0 ? (times[mid - 1] + times[mid]) / 2 : times[mid];
  return Math.round(Math.max(2500, Math.min(6500, median * 1.45)));
}

function ensurePegStat(state, code) {
  if (!state.pegStats || typeof state.pegStats !== "object") {
    state.pegStats = {};
  }
  if (!state.pegStats[code]) {
    state.pegStats[code] = {
      attempts: 0,
      correct: 0,
      wrong: 0,
      slowCount: 0,
      hintCount: 0,
      streak: 0,
      totalMs: 0,
      ewmaMs: 0,
      lastMs: 0,
      minMs: null,
      maxMs: 0,
      lastOk: null,
      lastSlow: false,
      lastHint: false,
      lastGiven: "",
      lastKind: null,
      lastSeenAt: 0,
      byDir: {
        n2w: { attempts: 0, correct: 0, wrong: 0, ewmaMs: 0 },
        w2n: { attempts: 0, correct: 0, wrong: 0, ewmaMs: 0 }
      }
    };
  }
  const st = state.pegStats[code];
  if (!st.byDir) {
    st.byDir = {
      n2w: { attempts: 0, correct: 0, wrong: 0, ewmaMs: 0 },
      w2n: { attempts: 0, correct: 0, wrong: 0, ewmaMs: 0 }
    };
  }
  return st;
}

function recordPegAttempt(state, payload) {
  const {
    code,
    peg,
    kind = "n2w",
    ok = false,
    given = "",
    isOfficial = true,
    responseMs = 0,
    hintUsed = false,
    aidShown = false
  } = payload;

  const safeMs = Math.max(150, Math.min(30000, Math.round(responseMs || 0)));
  const slowThresholdMs = getPegSlowThresholdMs(state);
  const isSlow = safeMs >= slowThresholdMs;

  const st = ensurePegStat(state, code);
  st.attempts += 1;
  if (ok) st.correct += 1;
  else st.wrong += 1;
  if (isSlow) st.slowCount += 1;
  if (hintUsed) st.hintCount += 1;

  if (ok && !hintUsed && !isSlow) {
    st.streak = (st.streak || 0) + 1;
  } else if (ok) {
    st.streak = Math.min(st.streak || 0, 1);
  } else {
    st.streak = 0;
  }

  st.totalMs += safeMs;
  st.ewmaMs = st.ewmaMs > 0 ? Math.round(st.ewmaMs * 0.65 + safeMs * 0.35) : safeMs;
  st.lastMs = safeMs;
  st.minMs = st.minMs === null ? safeMs : Math.min(st.minMs, safeMs);
  st.maxMs = Math.max(st.maxMs || 0, safeMs);
  st.lastOk = Boolean(ok);
  st.lastSlow = isSlow;
  st.lastHint = Boolean(hintUsed);
  st.lastGiven = String(given || "");
  st.lastKind = kind;
  st.lastSeenAt = Date.now();

  const dirKey = kind === "w2n" ? "w2n" : "n2w";
  const dirStat = st.byDir[dirKey] || { attempts: 0, correct: 0, wrong: 0, ewmaMs: 0 };
  dirStat.attempts += 1;
  if (ok) dirStat.correct += 1;
  else dirStat.wrong += 1;
  dirStat.ewmaMs = dirStat.ewmaMs > 0 ? Math.round(dirStat.ewmaMs * 0.65 + safeMs * 0.35) : safeMs;
  st.byDir[dirKey] = dirStat;

  if (!Array.isArray(state.pegAttempts)) {
    state.pegAttempts = [];
  }

  const attemptEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    ts: Date.now(),
    date: getLocalDateKey(),
    code,
    peg: peg || getPegForCode(state, code),
    kind: dirKey,
    ok: Boolean(ok),
    given: String(given || ""),
    isOfficial: Boolean(isOfficial),
    responseMs: safeMs,
    slow: isSlow,
    hintUsed: Boolean(hintUsed),
    aidShown: Boolean(aidShown)
  };

  state.pegAttempts.unshift(attemptEntry);
  if (state.pegAttempts.length > 1000) {
    state.pegAttempts = state.pegAttempts.slice(0, 1000);
  }

  saveState(state);
  return { stat: st, attemptEntry, isSlow, slowThresholdMs };
}

function getPegStatusInfo(stat, slowThresholdMs = 4500) {
  if (!stat || !stat.attempts) {
    return {
      status: "new",
      label: "Nova",
      priority: 18,
      avgMs: 0,
      errorRate: 0,
      accuracy: null,
      isErrorProne: false,
      isSlowItem: false,
      isWeak: false,
      isMastered: false
    };
  }

  const avgMs = stat.ewmaMs || Math.round((stat.totalMs || 0) / Math.max(1, stat.attempts));
  const errorRate = (stat.wrong || 0) / Math.max(1, stat.attempts);
  const accuracy = Math.round(((stat.correct || 0) / Math.max(1, stat.attempts)) * 100);
  const isErrorProne = stat.lastOk === false || errorRate >= 0.25 || (stat.wrong > 0 && (stat.streak || 0) < 2);
  const isSlowItem = Boolean(stat.lastSlow) || avgMs >= slowThresholdMs || Boolean(stat.lastHint);
  const isMastered = stat.attempts >= 2 && (stat.streak || 0) >= 3 && avgMs < slowThresholdMs * 0.85 && stat.lastOk === true && !stat.lastHint;

  let priority = 10;
  if (stat.lastOk === false) priority += 58;
  priority += errorRate * 46;
  if (stat.wrong > 0 && (stat.streak || 0) < 3) {
    priority += (3 - (stat.streak || 0)) * 10;
  }

  const slowRatio = avgMs / Math.max(1000, slowThresholdMs);
  if (slowRatio >= 1) {
    priority += Math.min(48, 20 + (slowRatio - 1) * 30);
  } else if (slowRatio >= 0.8) {
    priority += (slowRatio - 0.8) * 35;
  }
  if (stat.lastSlow) priority += 18;
  if (stat.lastHint) priority += 16;

  const hoursSince = Math.max(0, (Date.now() - (stat.lastSeenAt || 0)) / 3600000);
  priority += Math.min(18, Math.log1p(hoursSince) * 3.5);

  if (isMastered) {
    priority = Math.max(3, priority * 0.28);
  }

  let status = "learning";
  let label = "Em treino";
  if (isErrorProne) {
    status = "error";
    label = "Com erros";
  } else if (isSlowItem) {
    status = "slow";
    label = "Lenta";
  } else if (isMastered) {
    status = "mastered";
    label = "Dominada";
  }

  return {
    status,
    label,
    priority: Math.round(priority * 10) / 10,
    avgMs,
    errorRate,
    accuracy,
    isErrorProne,
    isSlowItem,
    isWeak: isErrorProne || isSlowItem,
    isMastered
  };
}

function getPegGlobalSummary(state) {
  const slowThresholdMs = getPegSlowThresholdMs(state);
  const allCodes = Array.from({ length: 100 }, (_, i) => String(i).padStart(2, "0"));
  let practiced = 0;
  let errorCount = 0;
  let slowCount = 0;
  let masteredCount = 0;
  let totalAttempts = 0;
  let totalCorrect = 0;
  let totalMs = 0;

  allCodes.forEach((code) => {
    const st = state.pegStats?.[code];
    if (!st || !st.attempts) return;
    practiced += 1;
    totalAttempts += st.attempts;
    totalCorrect += st.correct || 0;
    totalMs += st.totalMs || 0;
    const info = getPegStatusInfo(st, slowThresholdMs);
    if (info.status === "error") errorCount += 1;
    else if (info.status === "slow") slowCount += 1;
    else if (info.status === "mastered") masteredCount += 1;
  });

  return {
    slowThresholdMs,
    practiced,
    errorCount,
    slowCount,
    weakCount: errorCount + slowCount,
    masteredCount,
    totalAttempts,
    totalCorrect,
    accuracy: totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null,
    avgMs: totalAttempts > 0 ? Math.round(totalMs / totalAttempts) : 0
  };
}

function schedulePegReview(reviewQueue, { code, kind, ok, isSlow, hintUsed, responseMs, currentIdx, poolSize, wasReviewStage = 0 }) {
  // Evita duplicatas do mesmo código na fila de curto prazo
  for (let i = reviewQueue.length - 1; i >= 0; i--) {
    if (reviewQueue[i].code === code) {
      reviewQueue.splice(i, 1);
    }
  }

  const safePool = Math.max(2, poolSize || 20);
  if (!ok) {
    const gap = Math.max(2, Math.min(3, Math.floor(safePool / 3) || 2));
    reviewQueue.push({
      code,
      kind,
      dueAt: currentIdx + gap,
      urgency: 3,
      stage: 1,
      reason: "session_error",
      reasonDetail: "Revisão de erro"
    });
    return { scheduled: true, gap, reason: "error" };
  }

  if (isSlow || hintUsed) {
    const gap = Math.max(3, Math.min(5, Math.floor(safePool / 2) || 3));
    reviewQueue.push({
      code,
      kind,
      dueAt: currentIdx + gap,
      urgency: 2,
      stage: 1,
      reason: hintUsed ? "session_hint" : "session_slow",
      reasonDetail: hintUsed ? "Revisão (usou dica)" : `Revisão de tempo (${formatResponseSec(responseMs)})`
    });
    return { scheduled: true, gap, reason: hintUsed ? "hint" : "slow" };
  }

  if (wasReviewStage === 1) {
    const gap = Math.max(6, Math.min(10, Math.floor(safePool * 0.7) || 6));
    reviewQueue.push({
      code,
      kind,
      dueAt: currentIdx + gap,
      urgency: 1,
      stage: 2,
      reason: "session_confirm",
      reasonDetail: "Confirmação de domínio"
    });
    return { scheduled: true, gap, reason: "confirm" };
  }

  return { scheduled: false, gap: 0, reason: null };
}

function pickNextSmartPeg({ state, poolCodes, recentCodes, reviewQueue, currentIdx, direction, smartMode }) {
  const slowThresholdMs = getPegSlowThresholdMs(state);
  const lastCode = recentCodes.length ? recentCodes[recentCodes.length - 1] : null;
  const poolSet = new Set(poolCodes);

  const pickKindForCode = (code, preferredKind = null) => {
    if (direction !== "mixed") return direction;
    if (preferredKind === "n2w" || preferredKind === "w2n") return preferredKind;
    const st = state.pegStats?.[code];
    if (st && st.byDir) {
      const n2w = st.byDir.n2w || { attempts: 0, wrong: 0, ewmaMs: 0 };
      const w2n = st.byDir.w2n || { attempts: 0, wrong: 0, ewmaMs: 0 };
      const scoreDir = (d) => (d.wrong || 0) * 30 + (d.ewmaMs || 0) / 200 - (d.attempts || 0) * 1.5;
      const diff = scoreDir(n2w) - scoreDir(w2n);
      if (Math.abs(diff) >= 12) {
        return diff > 0 ? "n2w" : "w2n";
      }
    }
    return currentIdx % 2 === 0 ? "n2w" : "w2n";
  };

  // 1. Verificar fila de repetição imediata da sessão (somente nos modos inteligentes)
  if (smartMode !== "random" && reviewQueue.length > 0) {
    const dueCandidates = reviewQueue
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => poolSet.has(item.code) && item.dueAt <= currentIdx && (poolCodes.length <= 1 || item.code !== lastCode));

    if (dueCandidates.length > 0) {
      dueCandidates.sort((a, b) => {
        if (b.item.urgency !== a.item.urgency) return b.item.urgency - a.item.urgency;
        return a.item.dueAt - b.item.dueAt;
      });
      const picked = dueCandidates[0];
      reviewQueue.splice(picked.idx, 1);
      return {
        code: picked.item.code,
        kind: pickKindForCode(picked.item.code, picked.item.kind),
        reason: picked.item.reason,
        reasonDetail: picked.item.reasonDetail,
        reviewStage: picked.item.stage,
        fallbackFocus: false
      };
    }
  }

  // 2. Avaliar todos os códigos da faixa
  const scored = poolCodes.map((code) => {
    const st = state.pegStats?.[code] || null;
    const info = getPegStatusInfo(st, slowThresholdMs);
    return { code, st, info };
  });

  let candidates = scored;
  let fallbackFocus = false;

  if (smartMode === "focus") {
    const weak = scored.filter((x) => x.info.isWeak);
    if (weak.length >= 2) {
      candidates = weak;
    } else if (weak.length === 1) {
      const others = scored
        .filter((x) => x.code !== weak[0].code)
        .sort((a, b) => b.info.priority - a.info.priority)
        .slice(0, 3);
      candidates = [weak[0], ...others];
    } else {
      fallbackFocus = true;
      candidates = [...scored]
        .sort((a, b) => b.info.priority - a.info.priority)
        .slice(0, Math.min(12, scored.length));
    }
  }

  const nonImmediate = candidates.length > 1 ? candidates.filter((c) => c.code !== lastCode) : candidates;
  const recent4 = new Set(recentCodes.slice(-4));
  const recent8 = new Set(recentCodes.slice(-8));

  const weighted = nonImmediate.map((c) => {
    let w = Math.pow(Math.max(1, c.info.priority), 1.35);
    if (recent4.has(c.code)) w *= 0.08;
    else if (recent8.has(c.code)) w *= 0.32;
    return { ...c, weight: Math.max(0.01, w) };
  });

  const totalWeight = weighted.reduce((acc, item) => acc + item.weight, 0);
  let r = Math.random() * totalWeight;
  let chosen = weighted[weighted.length - 1];
  for (const item of weighted) {
    r -= item.weight;
    if (r <= 0) {
      chosen = item;
      break;
    }
  }

  let reason = "practice";
  let reasonDetail = "";
  if (chosen.info.status === "error") {
    reason = "history_error";
    reasonDetail = chosen.st?.lastOk === false
      ? "Errou na última"
      : `${chosen.st?.wrong || 0} erro(s) registrados`;
  } else if (chosen.info.status === "slow") {
    reason = "history_slow";
    reasonDetail = chosen.st?.lastHint
      ? "Usou dica na última"
      : `Lenta (média ${formatResponseSec(chosen.info.avgMs)})`;
  } else if (chosen.info.status === "new") {
    reason = "new";
    reasonDetail = "Novo par";
  } else if (chosen.info.status === "mastered") {
    reason = "mastered";
    reasonDetail = `Dominada (${formatResponseSec(chosen.info.avgMs)})`;
  }

  return {
    code: chosen.code,
    kind: pickKindForCode(chosen.code),
    reason,
    reasonDetail,
    reviewStage: 0,
    fallbackFocus
  };
}

// ==========================================================================
// Helpers de Metadados + Merge Inteligente entre Dispositivos (PC <-> Tablet)
// ==========================================================================

function setCustomPegValue(state, code, rawWord) {
  if (!state.customPegs || typeof state.customPegs !== "object") state.customPegs = {};
  if (!state.customPegsMeta || typeof state.customPegsMeta !== "object") state.customPegsMeta = {};
  const trimmed = String(rawWord || "").trim();
  const defWord = MAJOR_DEFAULT_PEGS[code] || "";
  const now = Date.now();
  if (!trimmed || trimmed.toLowerCase() === defWord.toLowerCase()) {
    delete state.customPegs[code];
    state.customPegsMeta[code] = { value: null, ts: now };
  } else {
    state.customPegs[code] = trimmed;
    state.customPegsMeta[code] = { value: trimmed, ts: now };
  }
}

function extractByDeviceMap(log) {
  if (log && log.byDevice && typeof log.byDevice === "object" && Object.keys(log.byDevice).length > 0) {
    return log.byDevice;
  }
  const sec = log?.seconds || 0;
  const blocks = { ...emptyBlockSeconds(), ...(log?.blockSeconds || {}) };
  const hasBlocks = TECHNIQUE_ORDER.some((t) => (blocks[t] || 0) > 0);
  if (sec > 0 || hasBlocks) {
    return { legacy: { seconds: sec, blockSeconds: blocks } };
  }
  return {};
}

function applyAttemptToPegStat(st, att) {
  const safeMs = Math.max(150, Math.min(30000, Math.round(att.responseMs || 0)));
  st.attempts = (st.attempts || 0) + 1;
  if (att.ok) st.correct = (st.correct || 0) + 1;
  else st.wrong = (st.wrong || 0) + 1;
  if (att.slow) st.slowCount = (st.slowCount || 0) + 1;
  if (att.hintUsed) st.hintCount = (st.hintCount || 0) + 1;

  if (att.ok && !att.hintUsed && !att.slow) {
    st.streak = (st.streak || 0) + 1;
  } else if (att.ok) {
    st.streak = Math.min(st.streak || 0, 1);
  } else {
    st.streak = 0;
  }

  st.totalMs = (st.totalMs || 0) + safeMs;
  st.ewmaMs = st.ewmaMs > 0 ? Math.round(st.ewmaMs * 0.65 + safeMs * 0.35) : safeMs;
  if ((att.ts || 0) >= (st.lastSeenAt || 0)) {
    st.lastMs = safeMs;
    st.lastOk = Boolean(att.ok);
    st.lastSlow = Boolean(att.slow);
    st.lastHint = Boolean(att.hintUsed);
    st.lastGiven = String(att.given || "");
    st.lastKind = att.kind || "n2w";
    st.lastSeenAt = att.ts || st.lastSeenAt || 0;
  }
  st.minMs = st.minMs === null || st.minMs === undefined ? safeMs : Math.min(st.minMs, safeMs);
  st.maxMs = Math.max(st.maxMs || 0, safeMs);

  const dirKey = att.kind === "w2n" ? "w2n" : "n2w";
  if (!st.byDir) {
    st.byDir = {
      n2w: { attempts: 0, correct: 0, wrong: 0, ewmaMs: 0 },
      w2n: { attempts: 0, correct: 0, wrong: 0, ewmaMs: 0 }
    };
  }
  const d = st.byDir[dirKey] || { attempts: 0, correct: 0, wrong: 0, ewmaMs: 0 };
  d.attempts += 1;
  if (att.ok) d.correct += 1;
  else d.wrong += 1;
  d.ewmaMs = d.ewmaMs > 0 ? Math.round(d.ewmaMs * 0.65 + safeMs * 0.35) : safeMs;
  st.byDir[dirKey] = d;
}

/**
 * Mescla dois estados (ex.: tablet offline + computador online) de forma idempotente:
 * - Segundos diários: CRDT por dispositivo (soma dispositivos diferentes sem nunca duplicar).
 * - Histórico e pegAttempts: união por ID único.
 * - Configurações, palácios e pinos personalizados: último timestamp vence por seção/código.
 * - Reset intencional: respeita resetAt mais recente.
 */
function mergeStates(localRaw, remoteRaw) {
  const local = normalizeStateObject(localRaw);
  const remote = normalizeStateObject(remoteRaw);

  const localReset = local.resetAt || 0;
  const remoteReset = remote.resetAt || 0;
  if (remoteReset > localReset && remoteReset >= (local.updatedAt || 0)) {
    return JSON.parse(JSON.stringify(remote));
  }
  if (localReset > remoteReset && localReset >= (remote.updatedAt || 0)) {
    return JSON.parse(JSON.stringify(local));
  }

  // 1. Settings (LWW)
  const localSettingsTs = local.settingsUpdatedAt || local.updatedAt || 0;
  const remoteSettingsTs = remote.settingsUpdatedAt || remote.updatedAt || 0;
  const mergedSettings = remoteSettingsTs > localSettingsTs
    ? { ...local.settings, ...remote.settings }
    : { ...remote.settings, ...local.settings };
  const mergedSettingsTs = Math.max(localSettingsTs, remoteSettingsTs);

  // 2. History (união por id)
  const historyById = new Map();
  const localHistIds = new Set();
  const remoteHistIds = new Set();
  (local.history || []).forEach((h) => {
    if (!h || !h.id) return;
    localHistIds.add(h.id);
    historyById.set(h.id, h);
  });
  (remote.history || []).forEach((h) => {
    if (!h || !h.id) return;
    remoteHistIds.add(h.id);
    if (!historyById.has(h.id)) historyById.set(h.id, h);
  });
  const mergedHistory = [...historyById.values()]
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0))
    .slice(0, 350);

  const historyCountByDate = {};
  mergedHistory.forEach((h) => {
    if (h.date) historyCountByDate[h.date] = (historyCountByDate[h.date] || 0) + 1;
  });

  // 3. DailyLogs (CRDT por deviceId)
  const blockTargetSec = Math.max(60, (mergedSettings.blockMinutes || 6) * 60);
  const allDates = new Set([
    ...Object.keys(local.dailyLogs || {}),
    ...Object.keys(remote.dailyLogs || {})
  ]);
  const mergedDailyLogs = {};

  for (const dateKey of allDates) {
    const a = local.dailyLogs?.[dateKey] || null;
    const b = remote.dailyLogs?.[dateKey] || null;
    const mapA = extractByDeviceMap(a);
    const mapB = extractByDeviceMap(b);
    const allDevs = new Set([...Object.keys(mapA), ...Object.keys(mapB)]);

    const mergedByDevice = {};
    let sumSeconds = 0;
    const sumBlocks = emptyBlockSeconds();

    for (const devId of allDevs) {
      const da = mapA[devId] || { seconds: 0, blockSeconds: emptyBlockSeconds() };
      const db = mapB[devId] || { seconds: 0, blockSeconds: emptyBlockSeconds() };
      const devBlocks = emptyBlockSeconds();
      TECHNIQUE_ORDER.forEach((t) => {
        devBlocks[t] = Math.max(da.blockSeconds?.[t] || 0, db.blockSeconds?.[t] || 0);
        sumBlocks[t] += devBlocks[t];
      });
      const devSec = Math.max(da.seconds || 0, db.seconds || 0);
      mergedByDevice[devId] = { seconds: devSec, blockSeconds: devBlocks };
      sumSeconds += devSec;
    }

    const totalSeconds = Math.max(sumSeconds, a?.seconds || 0, b?.seconds || 0);
    const mergedBlockSeconds = emptyBlockSeconds();
    const mergedBlocksDone = emptyBlocksDone();
    TECHNIQUE_ORDER.forEach((t) => {
      mergedBlockSeconds[t] = Math.max(
        sumBlocks[t],
        a?.blockSeconds?.[t] || 0,
        b?.blockSeconds?.[t] || 0
      );
      mergedBlocksDone[t] = Boolean(
        a?.blocksDone?.[t] ||
        b?.blocksDone?.[t] ||
        mergedBlockSeconds[t] >= blockTargetSec
      );
    });

    const mergedRounds = Math.max(
      a?.rounds || 0,
      b?.rounds || 0,
      historyCountByDate[dateKey] || 0
    );

    mergedDailyLogs[dateKey] = {
      seconds: totalSeconds,
      rounds: mergedRounds,
      blocksDone: mergedBlocksDone,
      blockSeconds: mergedBlockSeconds,
      byDevice: mergedByDevice
    };
  }

  // 4. TechniqueStats (reconcilia totalSeconds pelos dias + soma rodadas novas exclusivas)
  const mergedTechniqueStats = createInitialTechniqueStats();
  TECHNIQUE_ORDER.forEach((tech) => {
    const sa = local.techniqueStats?.[tech] || mergedTechniqueStats[tech];
    const sb = remote.techniqueStats?.[tech] || mergedTechniqueStats[tech];

    const aDominant = (sa.totalRounds || 0) >= (sb.totalRounds || 0);
    const base = aDominant ? sa : sb;
    const baseHistIds = aDominant ? localHistIds : remoteHistIds;
    const otherHistory = aDominant ? (remote.history || []) : (local.history || []);

    let extraRounds = 0;
    let extraCorrect = 0;
    let extraItems = 0;
    otherHistory.forEach((h) => {
      if (h && h.technique === tech && h.id && !baseHistIds.has(h.id)) {
        extraRounds += 1;
        extraCorrect += h.correct || 0;
        extraItems += h.total || 0;
      }
    });

    const sumDayTechSec = Object.values(mergedDailyLogs).reduce(
      (acc, d) => acc + (d.blockSeconds?.[tech] || 0),
      0
    );

    // Nível: do lado que tem a rodada mais recente dessa técnica
    const latestA = (local.history || []).find((h) => h.technique === tech)?.timestamp || 0;
    const latestB = (remote.history || []).find((h) => h.technique === tech)?.timestamp || 0;
    const level = latestB > latestA ? (sb.level || 1) : (latestA > latestB ? (sa.level || 1) : Math.max(sa.level || 1, sb.level || 1));

    mergedTechniqueStats[tech] = {
      level,
      bestSpan: Math.max(sa.bestSpan || 0, sb.bestSpan || 0),
      totalRounds: Math.max(sa.totalRounds || 0, sb.totalRounds || 0, (base.totalRounds || 0) + extraRounds),
      totalCorrect: Math.max(sa.totalCorrect || 0, sb.totalCorrect || 0, (base.totalCorrect || 0) + extraCorrect),
      totalItems: Math.max(sa.totalItems || 0, sb.totalItems || 0, (base.totalItems || 0) + extraItems),
      totalSeconds: Math.max(sumDayTechSec, sa.totalSeconds || 0, sb.totalSeconds || 0)
    };
  });

  // 5. PegAttempts (união por id)
  const localAttIds = new Set();
  const remoteAttIds = new Set();
  const attById = new Map();
  (local.pegAttempts || []).forEach((a) => {
    if (!a || !a.id) return;
    localAttIds.add(a.id);
    attById.set(a.id, a);
  });
  (remote.pegAttempts || []).forEach((a) => {
    if (!a || !a.id) return;
    remoteAttIds.add(a.id);
    if (!attById.has(a.id)) attById.set(a.id, a);
  });
  const mergedPegAttempts = [...attById.values()]
    .sort((a, b) => (b.ts || 0) - (a.ts || 0))
    .slice(0, 1200);

  // 6. PegStats (base mais rica + aplica tentativas exclusivas do outro dispositivo)
  const allPegCodes = new Set([
    ...Object.keys(local.pegStats || {}),
    ...Object.keys(remote.pegStats || {})
  ]);
  const mergedPegStats = {};
  for (const code of allPegCodes) {
    const pa = local.pegStats?.[code] || null;
    const pb = remote.pegStats?.[code] || null;
    if (pa && !pb) {
      mergedPegStats[code] = JSON.parse(JSON.stringify(pa));
      continue;
    }
    if (pb && !pa) {
      mergedPegStats[code] = JSON.parse(JSON.stringify(pb));
      continue;
    }
    const aWins = (pa.attempts || 0) > (pb.attempts || 0) ||
      ((pa.attempts || 0) === (pb.attempts || 0) && (pa.lastSeenAt || 0) >= (pb.lastSeenAt || 0));
    const baseStat = JSON.parse(JSON.stringify(aWins ? pa : pb));
    const baseAttIds = aWins ? localAttIds : remoteAttIds;
    const otherAttempts = (aWins ? (remote.pegAttempts || []) : (local.pegAttempts || []))
      .filter((att) => att && att.code === code && att.id && !baseAttIds.has(att.id))
      .sort((x, y) => (x.ts || 0) - (y.ts || 0));

    otherAttempts.forEach((att) => applyAttemptToPegStat(baseStat, att));
    mergedPegStats[code] = baseStat;
  }

  // 7. CustomPegs (LWW por código)
  const allCustomCodes = new Set([
    ...Object.keys(local.customPegs || {}),
    ...Object.keys(remote.customPegs || {}),
    ...Object.keys(local.customPegsMeta || {}),
    ...Object.keys(remote.customPegsMeta || {})
  ]);
  const mergedCustomPegs = {};
  const mergedCustomPegsMeta = {};
  for (const code of allCustomCodes) {
    const metaA = local.customPegsMeta?.[code] || (
      Object.prototype.hasOwnProperty.call(local.customPegs || {}, code)
        ? { value: local.customPegs[code], ts: local.updatedAt || 0 }
        : null
    );
    const metaB = remote.customPegsMeta?.[code] || (
      Object.prototype.hasOwnProperty.call(remote.customPegs || {}, code)
        ? { value: remote.customPegs[code], ts: remote.updatedAt || 0 }
        : null
    );
    const winner = !metaB ? metaA : (!metaA ? metaB : ((metaB.ts || 0) > (metaA.ts || 0) ? metaB : metaA));
    if (winner) {
      mergedCustomPegsMeta[code] = { value: winner.value ?? null, ts: winner.ts || 0 };
      if (winner.value) mergedCustomPegs[code] = winner.value;
    }
  }

  // 8. Palaces (união por id)
  const palacesById = new Map();
  const palaceOrder = [];
  const localPalTs = local.palacesUpdatedAt || local.updatedAt || 0;
  const remotePalTs = remote.palacesUpdatedAt || remote.updatedAt || 0;
  const firstPalList = remotePalTs > localPalTs ? (remote.palaces || []) : (local.palaces || []);
  const secondPalList = remotePalTs > localPalTs ? (local.palaces || []) : (remote.palaces || []);

  [...firstPalList, ...secondPalList].forEach((p) => {
    if (!p || !p.id) return;
    if (!palacesById.has(p.id)) {
      palacesById.set(p.id, JSON.parse(JSON.stringify(p)));
      palaceOrder.push(p.id);
    }
  });
  const mergedPalaces = palaceOrder.map((id) => palacesById.get(id));

  return {
    version: Math.max(local.version || 1, remote.version || 1),
    embeddedSeedVersion: local.embeddedSeedVersion || remote.embeddedSeedVersion || EMBEDDED_SEED_VERSION,
    updatedAt: Math.max(local.updatedAt || 0, remote.updatedAt || 0),
    settingsUpdatedAt: mergedSettingsTs,
    palacesUpdatedAt: Math.max(localPalTs, remotePalTs),
    resetAt: Math.max(localReset, remoteReset),
    settings: mergedSettings,
    dailyLogs: mergedDailyLogs,
    techniqueStats: mergedTechniqueStats,
    history: mergedHistory,
    palaces: mergedPalaces.length ? mergedPalaces : JSON.parse(JSON.stringify(DEFAULT_PALACES)),
    customPegs: mergedCustomPegs,
    customPegsMeta: mergedCustomPegsMeta,
    pegStats: mergedPegStats,
    pegAttempts: mergedPegAttempts
  };
}
