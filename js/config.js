/*
 * Dia 100 · configuração da página de vendas.
 * Tudo o que pode mudar (preço, números da biblioteca, estilos, filmes) fica aqui.
 * Campos null não aparecem na página.
 */
window.DIA100 = {
  marca: {
    nome: "Dia 100",
    slogan: "Seu agente de IA vira um estúdio de animações",
    ano: 2026
  },

  oferta: {
    preco: 67,              // número em reais
    precoDe: null,          // ex.: 197 → mostra riscado. null = não mostra
    parcelas: null,         // ex.: { vezes: 12, valor: 6.93 } → "ou 12x de R$ 6,93". null = não mostra
    pagamentoUnico: true,   // true → mostra "pagamento único, sem mensalidade"
    checkoutUrl: "#comprar",
    garantiaDias: 7,        // null = não mostra a garantia
    suporte: null           // ex.: "suporte@seudominio.com" ou URL. null = não mostra
  },

  // Números da biblioteca (bloco "o que vem na mochila"). Reescritos por tools/lp-midia.mjs a partir do catálogo.
  numeros: [
    {valor: 23, rotulo: "estilos visuais"},
    {valor: 2, rotulo: "formatos nativos", detalhe: "9:16 e 16:9"},
    {valor: 38, rotulo: "cenários", detalhe: "com opções"},
    {valor: 12, rotulo: "horários do dia"},
    {valor: 11, rotulo: "climas"},
    {valor: 23, rotulo: "personagens prontos", detalhe: "+ figurantes gerados"},
    {valor: 61, rotulo: "poses"},
    {valor: 29, rotulo: "expressões"},
    {valor: 41, rotulo: "criaturas animadas"},
    {valor: 81, rotulo: "objetos de cena"},
    {valor: 39, rotulo: "itens de mão"},
    {valor: 12, rotulo: "climas de trilha"},
    {valor: 59, rotulo: "efeitos sonoros"},
    {valor: 17, rotulo: "sons de ambiente"},
    {valor: 16, rotulo: "vozes locais", detalhe: "+ a sua, clonada"},
    {valor: 19, rotulo: "histórias prontas", detalhe: "+ modelos"},
    {valor: 222, rotulo: "ideias de história"},
    {valor: 3, rotulo: "idiomas com predefinições", detalhe: "PT · EN · ES"}
  ],

  // Abas do seletor de estilos (vídeo em media/estilo-<id>.mp4 e .jpg)
  estilos: [
    { id: "cartum",  nome: "Cartum",  descricao: "Traço grosso e cores fortes. O visual da tendência." },
    { id: "recorte", nome: "Recorte", descricao: "Formas de papel recortado e luz suave. Para histórias emotivas." },
    { id: "noir",    nome: "Noir",    descricao: "Preto e branco granulado com vermelho de alerta. Terror e suspense." },
    { id: "neon",    nome: "Neon",    descricao: "Contornos que brilham no escuro. Ficção científica e noite." },
    { id: "palito",  nome: "Palito",  descricao: "Bonecos de palito no papel. Manual de sobrevivência e humor." },
    { id: "giz",     nome: "Giz",     descricao: "Giz no quadro-negro. Perfeito para explicar regras." },
    { id: "rabisco", nome: "Rabisco", descricao: "Caneta azul em folha de caderno. Leve e engraçado." }
  ],

  // Galeria de filmes. Arquivos esperados em media/:
  // filme-<slug>-9x16.mp4, filme-<slug>-16x9.mp4, filme-<slug>.jpg (pôster), capa-<slug>-16x9.jpg
  // Campos opcionais (video9x16, video16x9, poster, capa) substituem os nomes padrão.
  filmes: [
    {"slug":"assembleia","titulo":"O prefeito do buraco","estilo":"Recorte cômico","duracao":60,"formatos":["9x16"]},
    {"slug":"atalho","titulo":"A corrida de um passo","estilo":"Stickman","duracao":60,"formatos":["9x16"]},
    {"slug":"vestigio","titulo":"A mão que ficou na pedra","estilo":"Pré-histórico","duracao":60,"formatos":["9x16"]},
    {"slug":"frequencia","titulo":"A voz de amanhã","estilo":"Prisma","duracao":60,"formatos":["9x16"]},
    {"slug":"aplauso","titulo":"O último aplauso","estilo":"Bloco","duracao":60,"formatos":["9x16"]},
    {"slug":"espelho","titulo":"Meu reflexo pediu demissão","estilo":"Mola","duracao":60,"formatos":["9x16"]},
    {"slug":"sinal","titulo":"Três piscadas no mar","estilo":"Guache marinho","duracao":60,"formatos":["9x16"]},
    {"slug":"ilusionismo","titulo":"O truque das duas mangas","estilo":"Teatro de madeira","duracao":60,"formatos":["9x16"]},
    {"slug":"rodizio","titulo":"O sushi de quatro mil reais","estilo":"Bento retrô","duracao":60,"formatos":["9x16"]},
    {slug: "100-dias-zumbi", titulo: "Sobrevivi 100 dias no apocalipse zumbi", estilo: "cartum", duracao: 79, formatos: ["9x16","16x9"]},
    {slug: "9-minutos-bunker", titulo: "Você tem 9 minutos para chegar ao bunker", estilo: "palito", duracao: 41, formatos: ["9x16","16x9"]},
    {slug: "diario-da-selva", titulo: "Dia 30: perdido na selva", estilo: "rabisco", duracao: 42, formatos: ["9x16","16x9"]},
    {slug: "diluvio", titulo: "Dia 12: a água não parou de subir", estilo: "cartum", duracao: 42, formatos: ["9x16","16x9"]},
    {slug: "ia-assumiu", titulo: "Se a IA assumir o controle, não entre no carro", estilo: "neon", duracao: 40, formatos: ["9x16","16x9"]},
    {slug: "ilha-deserta", titulo: "Dia 1: acordei numa ilha deserta", estilo: "recorte", duracao: 44, formatos: ["9x16","16x9"]},
    {slug: "menos-quarenta", titulo: "Menos quarenta graus: a última madeira", estilo: "noir", duracao: 43, formatos: ["9x16","16x9"]},
    {slug: "mercado", titulo: "Dia 39: o mercado não estava vazio", estilo: "cartum", duracao: 18, formatos: ["9x16","16x9"]},
    {slug: "regras-do-metro", titulo: "Se o metrô parar no escuro, siga estas 3 regras", estilo: "giz", duracao: 39, formatos: ["9x16","16x9"]},
    {slug: "sol-214", titulo: "Sol 214: sozinha em Marte", estilo: "cartum", duracao: 45, formatos: ["9x16","16x9"]}
  ],

  agentes: ["Claude Code", "Codex", "Cursor", "Gemini CLI", "GitHub Copilot", "Windsurf", "qualquer agente que lê AGENTS.md"],
  // onde o formato vertical é publicado (o 16:9 é o do YouTube)
  plataformasVerticais: ["Shorts", "TikTok", "Reels", "Kwai"]
};
