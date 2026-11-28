/* Ambiente de teste: mesmas visitas 360°, versão sem móveis (pasta tours-vazio/).
   Só é carregado por teste-vazio.html; o site principal não usa este arquivo. */
window.SITE.tours = window.SITE.tours.map(function (t) {
  var vazio = true;
  return Object.assign({}, t, {
    src: t.src.replace("tours/", "tours-vazio/"),
    poster: vazio ? "assets/img/tour-vazio-" + t.id : t.poster,
    note: vazio ? "Demonstração ilustrativa · sem móveis" : t.note,
  });
});

/* Garagem: por enquanto só no ambiente de teste */
window.SITE.tours.push({
  id: "garagem", room: "Garagem", src: "tours-vazio/garagem.html",
  poster: "assets/img/tour-vazio-garagem",
  alt: "Vista 3D da garagem descoberta com portão preto e faixas de concreto no gramado",
  note: "Demonstração ilustrativa",
});

/* Banheiro social (ao lado da cozinha): por enquanto só no ambiente de teste */
window.SITE.tours.splice(1, 0, {
  id: "banheiro-social", room: "Banheiro social", src: "tours-vazio/banheiro-social.html",
  poster: "assets/img/tour-vazio-banheiro-social",
  alt: "Vista 3D do banheiro social com bancada de granito, vaso e janela alta preta",
  note: "Demonstração ilustrativa",
});
