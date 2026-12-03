const botaoTema = document.getElementById("btn-tema");
const campoPesquisa = document.getElementById("campo-pesquisa");
const botoesFiltro = document.querySelectorAll(".btn-filtro");
const cards = document.querySelectorAll(".card-time");
const contador = document.getElementById("contador-resultados");
const mensagemVazia = document.getElementById("mensagem-vazia");

let serieAtual = "todas";
const CACHE_KEY = "escudos_brasileirao_wiki_v2";

// Mapa com o artigo exato de cada clube na Wikipédia para puxar o escudo oficial
const ARTIGOS_WIKIPEDIA = {
  "Athletico Paranaense": "Club Athletico Paranaense",
  "Atletico Mineiro": "Clube Atlético Mineiro",
  "Bahia": "Esporte Clube Bahia",
  "Botafogo": "Botafogo de Futebol e Regatas",
  "Chapecoense": "Associação Chapecoense de Futebol",
  "Corinthians": "Sport Club Corinthians Paulista",
  "Coritiba": "Coritiba Foot Ball Club",
  "Cruzeiro": "Cruzeiro Esporte Clube",
  "Flamengo": "CR Flamengo",
  "Fluminense": "Fluminense FC",
  "Gremio": "Grêmio FBPA",
  "Internacional": "Sport Club Internacional",
  "Mirassol": "Mirassol Futebol Clube",
  "Palmeiras": "Sociedade Esportiva Palmeiras",
  "Red Bull Bragantino": "Red Bull Bragantino",
  "Remo": "Clube do Remo",
  "Santos": "Santos FC",
  "Sao Paulo": "São Paulo FC",
  "Vasco da Gama": "CR Vasco da Gama",
  "Vitoria": "Esporte Clube Vitória",
  "America Mineiro": "América Futebol Clube (MG)",
  "Athletic Club": "Athletic Club (Minas Gerais)",
  "Atletico Goianiense": "Atlético Clube Goianiense",
  "Avai": "Avaí FC",
  "Botafogo SP": "Botafogo Futebol Clube (SP)",
  "Ceara": "Ceará Sporting Club",
  "CRB": "Clube de Regatas Brasil",
  "Criciuma": "Criciúma Esporte Clube",
  "Cuiaba": "Cuiabá Esporte Clube",
  "Fortaleza": "Fortaleza Esporte Clube",
  "Goias": "Goiás Esporte Clube",
  "Juventude": "Esporte Clube Juventude",
  "Londrina": "Londrina Esporte Clube",
  "Nautico": "Clube Náutico Capibaribe",
  "Novorizontino": "Grêmio Novorizontino",
  "Operario Ferroviario": "Operário Ferroviário Esporte Clube",
  "Ponte Preta": "Associação Atlética Ponte Preta",
  "Sao Bernardo": "São Bernardo Futebol Clube",
  "Sport Recife": "Sport Club do Recife",
  "Vila Nova": "Vila Nova Futebol Clube",
  "Amazonas": "Amazonas Futebol Clube",
  "Anapolis": "Anápolis Futebol Clube",
  "Barra": "Barra Futebol Clube (SC)",
  "Botafogo PB": "Botafogo Futebol Clube (PB)",
  "Brusque": "Brusque Futebol Clube",
  "Caxias": "Sociedade Esportiva e Recreativa Caxias do Sul",
  "Confianca": "Associação Desportiva Confiança",
  "Ferroviaria": "Associação Ferroviária de Esportes",
  "Figueirense": "Figueirense Futebol Clube",
  "Floresta": "Floresta Esporte Clube",
  "Guarani": "Guarani FC",
  "Inter de Limeira": "Associação Atlética Internacional (Limeira)",
  "Itabaiana": "Associação Olímpica de Itabaiana",
  "Ituano": "Ituano FC",
  "Maranhao": "Maranhão Atlético Clube",
  "Maringa": "Maringá Futebol Clube",
  "Paysandu": "Paysandu Sport Club",
  "Santa Cruz": "Santa Cruz Futebol Clube",
  "Volta Redonda": "Volta Redonda Futebol Clube",
  "Ypiranga": "Ypiranga Futebol Clube"
};

// Alternar entre modo claro e escuro
botaoTema.addEventListener("click", function () {
  document.body.classList.toggle("escuro");

  if (document.body.classList.contains("escuro")) {
    botaoTema.textContent = "☀️ Modo claro";
  } else {
    botaoTema.textContent = "🌙 Modo escuro";
  }
});

// Remove acentos e deixa minúsculo para facilitar a pesquisa
function normalizar(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
}

// Filtra os times pela barra de pesquisa e pelo botão de série
function filtrarTimes() {
  const termo = normalizar(campoPesquisa.value.trim());
  let visiveis = 0;

  cards.forEach(function (card) {
    const serieDoCard = card.getAttribute("data-serie");
    const textoDoCard = normalizar(card.textContent);

    const combinaSerie = serieAtual === "todas" || serieDoCard === serieAtual;
    const combinaTexto = textoDoCard.includes(termo);

    if (combinaSerie && combinaTexto) {
      card.style.display = "";
      visiveis++;
    } else {
      card.style.display = "none";
    }
  });

  contador.textContent = "Mostrando " + visiveis + " de " + cards.length + " times";
  mensagemVazia.hidden = visiveis > 0;
}

campoPesquisa.addEventListener("input", filtrarTimes);

botoesFiltro.forEach(function (botao) {
  botao.addEventListener("click", function () {
    botoesFiltro.forEach(function (btn) {
      btn.classList.remove("ativo");
    });

    botao.classList.add("ativo");
    serieAtual = botao.getAttribute("data-serie");
    filtrarTimes();
  });
});

// Cache local para carregar instantaneamente nas próximas visitas
function lerCache() {
  try {
    return JSON.parse(localStorage.getItem(CACHE_KEY)) || {};
  } catch (erro) {
    return {};
  }
}

function salvarCache(cache) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
  } catch (erro) {
    // Ignora se o navegador bloquear armazenamento local
  }
}

function aplicarEscudo(card, urlImagem) {
  if (!urlImagem) return;

  const img = card.querySelector(".escudo-img");
  const iniciais = card.querySelector(".escudo-iniciais");

  img.referrerPolicy = "no-referrer";

  img.onload = function () {
    iniciais.hidden = true;
    img.hidden = false;
  };

  img.onerror = function () {
    img.hidden = true;
    iniciais.hidden = false;
  };

  img.src = urlImagem;
}

// Consulta a API da Wikipédia em lotes de títulos
async function buscarLoteWikipedia(titulos) {
  const url =
    "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1" +
    "&prop=pageimages&piprop=thumbnail&pithumbsize=120&pilicense=any" +
    "&titles=" + encodeURIComponent(titulos.join("|"));

  const resposta = await fetch(url);
  if (!resposta.ok) return {};

  const dados = await resposta.json();
  if (!dados.query || !dados.query.pages) return {};

  const mapaNormalizado = {};
  (dados.query.normalized || []).forEach(function (item) {
    mapaNormalizado[item.from] = item.to;
  });

  const mapaRedirects = {};
  (dados.query.redirects || []).forEach(function (item) {
    mapaRedirects[item.from] = item.to;
  });

  const imagensPorPagina = {};
  Object.values(dados.query.pages).forEach(function (pagina) {
    if (pagina.thumbnail && pagina.thumbnail.source) {
      imagensPorPagina[pagina.title] = pagina.thumbnail.source;
    }
  });

  const resultado = {};
  titulos.forEach(function (tituloOriginal) {
    let atual = mapaNormalizado[tituloOriginal] || tituloOriginal;
    while (mapaRedirects[atual]) {
      atual = mapaRedirects[atual];
    }
    if (imagensPorPagina[atual]) {
      resultado[tituloOriginal] = imagensPorPagina[atual];
    }
  });

  return resultado;
}

// Busca alternativa caso algum título precise de pesquisa livre
async function buscarAlternativaWikipedia(termoBusca) {
  try {
    const url =
      "https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*" +
      "&generator=search&gsrlimit=1&prop=pageimages&piprop=thumbnail&pithumbsize=120&pilicense=any" +
      "&gsrsearch=" + encodeURIComponent(termoBusca + " football club Brazil");

    const resposta = await fetch(url);
    if (!resposta.ok) return null;

    const dados = await resposta.json();
    if (!dados.query || !dados.query.pages) return null;

    const paginas = Object.values(dados.query.pages);
    if (paginas[0] && paginas[0].thumbnail) {
      return paginas[0].thumbnail.source;
    }
  } catch (erro) {
    return null;
  }
  return null;
}

async function carregarEscudos() {
  const cache = lerCache();
  const pendentes = [];

  cards.forEach(function (card) {
    const chave = card.getAttribute("data-busca");
    if (!chave) return;

    if (cache[chave]) {
      aplicarEscudo(card, cache[chave]);
    } else {
      pendentes.push({
        card: card,
        chave: chave,
        tituloWiki: ARTIGOS_WIKIPEDIA[chave] || chave
      });
    }
  });

  if (pendentes.length === 0) return;

  // Divide em 2 lotes de 30 clubes para carregar tudo em segundos
  for (let i = 0; i < pendentes.length; i += 30) {
    const lote = pendentes.slice(i, i + 30);
    const titulos = lote.map(function (item) {
      return item.tituloWiki;
    });

    try {
      const imagensEncontradas = await buscarLoteWikipedia(titulos);

      for (const item of lote) {
        let urlEscudo = imagensEncontradas[item.tituloWiki];

        if (!urlEscudo) {
          urlEscudo = await buscarAlternativaWikipedia(item.chave);
        }

        if (urlEscudo) {
          cache[item.chave] = urlEscudo;
          aplicarEscudo(item.card, urlEscudo);
        }
      }

      salvarCache(cache);
    } catch (erro) {
      // Mantém as siglas caso esteja sem internet
    }
  }
}

carregarEscudos();