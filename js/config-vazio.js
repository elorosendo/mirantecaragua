/* Ambiente de teste: mesmas visitas 360°, versão sem móveis (pasta tours-vazio/).
   Só é carregado por teste-vazio.html; o site principal não usa este arquivo. */
window.SITE.tours = window.SITE.tours.map(function (t) {
  var vazio = t.id !== "suite"; // ainda não há versão vazia da suíte
  return Object.assign({}, t, {
    src: t.src.replace("tours/", "tours-vazio/"),
    poster: vazio ? "assets/img/tour-vazio-" + t.id : t.poster,
    note: vazio ? "Demonstração ilustrativa · sem móveis" : t.note,
  });
});
