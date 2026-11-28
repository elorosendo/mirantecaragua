/* Teste: visita 360° com fotos panorâmicas (página 360-fotos.html).
   Substitui a lista de visitas só nesta página; o site oficial não usa este arquivo. */
(function () {
  var P = function (id, room, desc, yaw) {
    return { id: id, room: room, src: "tours-foto/pano.html?" + new URLSearchParams({ id: id, room: room, desc: desc, yaw: yaw || 0 }), note: "Imagem ilustrativa" };
  };
  window.SITE.tours = [
    P("sala-cozinha",    "Sala e cozinha",     "Sala 3,70 × 4,50 m · cozinha 3,70 × 2,20 m"),
    P("banheiro-social", "Banheiro social",    "1,50 × 2,45 m"),
    P("banheiro-suite",  "Banheiro da suíte",  "2,65 × 1,45 m"),
    P("quarto-solteiro", "Quarto de solteiro", "Quarto 2 · 2,65 × 3,20 m", 45),
    P("lavanderia",      "Lavanderia",         "Lavanderia externa aberta · 1,15 × 2,45 m", -50),
    P("quintal",         "Quintal",            "Quintal · 6,00 × 4,50 m"),
  ];
})();
