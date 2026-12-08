/* Rita Miguel Ferreira - Mentoria em Grupo - LP v2
   Reveal com stagger, contadores, linha ligada ao scroll, parallax e nav (sandro main.js);
   animacoes infinitas so com o bloco na tela (victor app.js .anda). */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var reduz = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- modo cliente (?cliente) esconde as marcas [A CONFIRMAR] e a barra da previa */
  var params = new URLSearchParams(location.search);
  if (params.has("cliente")) document.body.classList.add("sem-marcas", "modo-cliente");
  var contador = document.getElementById("previa-n");
  if (contador) contador.textContent = document.querySelectorAll(".ac").length;
  var btnPrevia = document.getElementById("previa-btn");
  if (btnPrevia) btnPrevia.addEventListener("click", function () {
    var off = document.body.classList.toggle("sem-marcas");
    btnPrevia.textContent = off ? "Mostrar marcas" : "Ocultar marcas";
  });

  /* ---------- CTAs: evento de clique (dataLayer) */
  document.querySelectorAll("a[data-cta]").forEach(function (a) {
    a.addEventListener("click", function () {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: "cta_click", cta_local: a.getAttribute("data-cta") });
    });
  });

  /* ---------- links ainda sem destino (previa) */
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

  /* ---------- nav solida ao rolar */
  var nav = document.getElementById("topo");
  function navSolida() { nav.classList.toggle("is-solid", window.scrollY > 40); }

  /* ---------- contadores (so numeros reais da copy: 12, 7, 200) */
  function conta(el) {
    var fim = parseInt(el.getAttribute("data-count"), 10);
    var pre = el.getAttribute("data-pre") || "";
    if (reduz || !fim) { el.textContent = pre + fim; return; }
    var t0 = null, dur = 1600;
    el.textContent = pre + "0";
    function passo(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / dur);
      var e = 1 - Math.pow(2, -10 * k);
      el.textContent = pre + Math.round(fim * (k === 1 ? 1 : e));
      if (k < 1) requestAnimationFrame(passo);
    }
    requestAnimationFrame(passo);
  }

  /* ---------- reveal com stagger por grupo (irmaos .rv) */
  var rvs = [].slice.call(document.querySelectorAll(".rv"));
  rvs.forEach(function (el) {
    var irmaos = [].filter.call(el.parentNode.children, function (c) { return c.classList.contains("rv"); });
    var i = irmaos.indexOf(el);
    var passo = el.closest(".hero") ? 70 : 90;
    el.style.setProperty("--d", Math.min(i, 8) * passo + "ms");
  });
  var contadores = [].slice.call(document.querySelectorAll("[data-count]"));
  var andam = [].slice.call(document.querySelectorAll(".anda, .btn--brilho, .fitas, .borda-viva"));

  if (reduz || !("IntersectionObserver" in window)) {
    rvs.forEach(function (el) { el.classList.add("is-in"); });
    andam.forEach(function (el) { el.classList.add("is-vis"); });
  } else {
    var io = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add("is-in");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    rvs.forEach(function (el) { io.observe(el); });

    var ioc = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) {
        if (!en.isIntersecting) return;
        conta(en.target);
        ioc.unobserve(en.target);
      });
    }, { threshold: 0.6 });
    contadores.forEach(function (el) { ioc.observe(el); });

    andam.forEach(function (el) { el.classList.add("anda"); });
    var iov = new IntersectionObserver(function (ents) {
      ents.forEach(function (en) { en.target.classList.toggle("is-vis", en.isIntersecting); });
    }, { rootMargin: "120px 0px" });
    andam.forEach(function (el) { iov.observe(el); });
  }

  /* ---------- linha do mes ligada ao scroll */
  var mes = document.querySelector(".mes");
  function fracao(el, ini, fim) {
    var r = el.getBoundingClientRect(), vh = window.innerHeight;
    var a = vh * ini, b = vh * fim;
    return Math.max(0, Math.min(1, (a - r.top) / (r.height + a - b)));
  }
  function linhas() { if (mes) mes.style.setProperty("--t", fracao(mes, 0.85, 0.5).toFixed(3)); }

  /* ---------- parallax leve (foto do hero, print da virada) */
  var paralaxe = [].slice.call(document.querySelectorAll("[data-parallax]"));
  function parallax() {
    var vh = window.innerHeight;
    paralaxe.forEach(function (el) {
      var r = el.closest("section").getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      var k = (r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2);
      k = Math.max(-1, Math.min(1, k));
      el.style.setProperty("--py", (k * parseFloat(el.getAttribute("data-parallax"))).toFixed(1) + "px");
    });
  }

  var pend = false;
  function onScroll() {
    if (pend) return;
    pend = true;
    requestAnimationFrame(function () { pend = false; navSolida(); if (!reduz) { linhas(); parallax(); } });
  }
  navSolida();
  if (!reduz) { linhas(); parallax(); }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  /* ---------- caixa para ampliar prints */
  var caixa = document.getElementById("caixa");
  var cImg = document.getElementById("caixa-img");
  var cLeg = document.getElementById("caixa-leg");
  var origem = null;
  function abrir(btn) {
    var id = btn.getAttribute("data-print");
    var img = btn.querySelector("img");
    cImg.src = "assets/img/depoimentos/" + id + ".webp";
    cImg.alt = img && img.alt ? img.alt : "Print da mensagem original";
    cLeg.textContent = btn.getAttribute("data-legenda") || "";
    origem = btn;
    if (typeof caixa.showModal === "function") caixa.showModal();
    else caixa.setAttribute("open", "");
  }
  document.querySelectorAll("[data-print]").forEach(function (b) {
    b.addEventListener("click", function () { abrir(b); });
  });
  function fechar() { if (caixa.open) { if (caixa.close) caixa.close(); else caixa.removeAttribute("open"); } }
  caixa.querySelector(".caixa__fechar").addEventListener("click", fechar);
  caixa.addEventListener("click", function (e) { if (e.target === caixa) fechar(); });
  caixa.addEventListener("close", function () { if (origem) origem.focus(); cImg.removeAttribute("src"); });

  /* ---------- mural de prints (setas) */
  var mural = document.querySelector(".mural");
  document.querySelectorAll(".mural__btn").forEach(function (b) {
    b.addEventListener("click", function () {
      var item = mural.querySelector(".print");
      var passo = item ? item.getBoundingClientRect().width + 34 : 320;
      mural.scrollBy({ left: passo * Number(b.getAttribute("data-dir")), behavior: reduz ? "auto" : "smooth" });
    });
  });
})();
