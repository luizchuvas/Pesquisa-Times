const botaoTema = document.getElementById("btn-tema");
const campoPesquisa = document.getElementById("campo-pesquisa");
const botoesFiltro = document.querySelectorAll(".btn-filtro");
const cards = document.querySelectorAll(".card-time");
const contador = document.getElementById("contador-resultados");
const mensagemVazia = document.getElementById("mensagem-vazia");

let serieAtual = "todas";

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

// Evento ao digitar na barra de pesquisa
campoPesquisa.addEventListener("input", filtrarTimes);

// Evento ao clicar nos botões de filtro (Todos, Série A, B ou C)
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