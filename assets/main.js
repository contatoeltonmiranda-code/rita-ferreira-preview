(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Modo cliente (?cliente) esconde as marcas [A CONFIRMAR] e a barra da previa */
  var params = new URLSearchParams(location.search);
  if (params.has("cliente")) document.body.classList.add("sem-marcas", "modo-cliente");
  var nMarcas = document.querySelectorAll(".ac").length;
  var contador = document.getElementById("previa-n");
  if (contador) contador.textContent = nMarcas;
  var btnPrevia = document.getElementById("previa-btn");
  if (btnPrevia) btnPrevia.addEventListener("click", function () {
    var off = document.body.classList.toggle("sem-marcas");
    btnPrevia.textContent = off ? "Mostrar marcas" : "Ocultar marcas";
  });

  /* Timecode REC do hero */
  var tc = document.querySelector(".tc");
  if (tc && !reduz) {
    var t0 = Date.now();
    var dois = function (n) { return (n < 10 ? "0" : "") + n; };
    setInterval(function () {
      var s = Math.floor((Date.now() - t0) / 1000);
      tc.textContent = dois(Math.floor(s / 3600)) + ":" + dois(Math.floor(s / 60) % 60) + ":" + dois(s % 60);
    }, 1000);
  }

  /* Letras M P V acendem; "Gravas, apagas" risca */
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add(e.target.classList.contains("mvp-item") ? "aceso" : "visto");
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: "0px 0px -35% 0px", threshold: 0.2 });
    document.querySelectorAll(".mvp-item, .dor-apaga").forEach(function (el) { io.observe(el); });
  } else {
    document.querySelectorAll(".mvp-item").forEach(function (el) { el.classList.add("aceso"); });
  }

  /* Links ainda sem destino (previa) */
  var aviso = document.getElementById("aviso");
  var tAviso;
  document.querySelectorAll("[data-pendente]").forEach(function (a) {
    a.addEventListener("click", function (ev) {
      ev.preventDefault();
      if (!aviso) return;
      aviso.textContent = "Prévia: falta o destino deste botão (" + a.getAttribute("data-pendente") + ").";
      aviso.classList.add("on");
      clearTimeout(tAviso);
      tAviso = setTimeout(function () { aviso.classList.remove("on"); }, 3200);
    });
  });

  /* Caixa para ampliar prints */
  var caixa = document.getElementById("caixa");
  var cImg = document.getElementById("caixa-img");
  var cLeg = document.getElementById("caixa-leg");
  var origem = null;
  function abrir(btn) {
    var id = btn.getAttribute("data-print");
    var img = btn.querySelector("img");
    cImg.src = "assets/img/depoimentos/" + id + ".webp";
    cImg.alt = img ? img.alt : "Print da mensagem original";
    cLeg.textContent = btn.getAttribute("data-legenda") || "";
    origem = btn;
    if (typeof caixa.showModal === "function") caixa.showModal();
    else caixa.setAttribute("open", "");
  }
  document.querySelectorAll("[data-print]").forEach(function (b) {
    b.addEventListener("click", function () { abrir(b); });
  });
  function fechar() {
    if (caixa.open) caixa.close ? caixa.close() : caixa.removeAttribute("open");
  }
  caixa.querySelector(".caixa-fechar").addEventListener("click", fechar);
  caixa.addEventListener("click", function (e) { if (e.target === caixa) fechar(); });
  caixa.addEventListener("close", function () { if (origem) origem.focus(); cImg.removeAttribute("src"); });

  /* Carrossel */
  var carr = document.querySelector(".carrossel");
  document.querySelectorAll(".carr-btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var item = carr.querySelector(".print");
      var passo = item ? item.getBoundingClientRect().width + 20 : 300;
      carr.scrollBy({ left: passo * Number(b.getAttribute("data-dir")), behavior: reduz ? "auto" : "smooth" });
    });
  });
})();
