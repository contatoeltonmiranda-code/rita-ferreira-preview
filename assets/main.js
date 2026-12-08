/* Rita Miguel Ferreira - Mentoria em Grupo - LP v3
   Reveal com stagger, contadores, linha ligada ao scroll, parallax e nav (sandro main.js);
   animacoes infinitas so com o bloco na tela (victor app.js .anda);
   v3: fitas/pilulas sem buraco, nucleo com linhas, passos que acendem e coverflow 3D (victor app.js). */
(function () {
  "use strict";
  var doc = document.documentElement;
  doc.classList.add("js");
  var RM = window.matchMedia("(prefers-reduced-motion: reduce)");
  var reduz = RM.matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return [].slice.call((r || document).querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }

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
  $$("a[data-cta]").forEach(function (a) {
    a.addEventListener("click", function () {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ event: "cta_click", cta_local: a.getAttribute("data-cta") });
    });
  });

  /* ---------- links ainda sem destino (previa) */
  var aviso = document.getElementById("aviso");
  var tAviso;
  $$("[data-pendente]").forEach(function (a) {
    a.addEventListener("click", function (ev) {
      ev.preventDefault();
      if (!aviso) return;
      aviso.textContent = "Prévia: falta o destino deste botão (" + a.getAttribute("data-pendente") + ").";
      aviso.classList.add("on");
      clearTimeout(tAviso);
      tAviso = setTimeout(function () { aviso.classList.remove("on"); }, 3200);
    });
  });

  /* ---------- [67] fitas e pilulas: cada trilho recebe copias do grupo ate cada metade cobrir a tela mais larga + folga;
     a animacao anda -50% (uma metade exata), velocidade constante em px/s (victor app.js item 5) */
  function encher(trilhos, grupoSel, velFn) {
    var feito = 0;
    function monta() {
      var alvo = Math.max(window.innerWidth, (window.screen && screen.width) || 0, 1920) * 1.25 + 240;
      if (alvo <= feito) return;
      feito = alvo;
      trilhos.forEach(function (tr, i) {
        var grupos = $$(grupoSel, tr), base = grupos[0];
        if (!base) return;
        grupos.slice(1).forEach(function (g) { g.parentNode.removeChild(g); });
        var w = base.getBoundingClientRect().width || 1200;
        var n = Math.max(1, Math.ceil(alvo / w));
        for (var k = 1; k < n * 2; k++) { var c = base.cloneNode(true); c.setAttribute("aria-hidden", "true"); tr.appendChild(c); }
        var dur = (n * w) / velFn(tr, i);
        tr.style.animationDuration = dur.toFixed(1) + "s";
        tr.style.animationDelay = (-dur * ((i * 0.37) % 1)).toFixed(1) + "s";
      });
    }
    monta();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { feito = 0; monta(); });
    var t; window.addEventListener("resize", function () { clearTimeout(t); t = setTimeout(monta, 200); });
  }
  encher($$(".fita__trilho"), ".fita__grupo", function (tr) {
    var f = tr.closest(".fita");
    if (f.classList.contains("fita--tras")) return 17;
    return tr.closest(".fitas--depo") ? 13 : 15;
  });
  encher($$(".decl__linha"), "ul", function (tr, i) { return i % 2 ? 6.6 : 7.7; });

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
  var rvs = $$(".rv");
  rvs.forEach(function (el) {
    var irmaos = [].filter.call(el.parentNode.children, function (c) { return c.classList.contains("rv"); });
    var i = irmaos.indexOf(el);
    var passo = el.closest(".hero") ? 70 : 90;
    el.style.setProperty("--d", Math.min(i, 8) * passo + "ms");
  });
  var contadores = $$("[data-count]");
  var andam = $$(".anda, .btn--brilho, .fitas, .borda-viva");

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
  var mes = $(".mes");
  function fracao(el, ini, fim) {
    var r = el.getBoundingClientRect(), vh = window.innerHeight;
    var a = vh * ini, b = vh * fim;
    return Math.max(0, Math.min(1, (a - r.top) / (r.height + a - b)));
  }
  function linhas() { if (mes) mes.style.setProperty("--t", fracao(mes, 0.85, 0.5).toFixed(3)); }

  /* ---------- [75,79] passos: linha vertical acende com o scroll e cada passo acende quando a linha chega (victor .passos) */
  var listasPassos = $$(".passos:not(.passos--nao)");
  function onPassos() {
    var vh = window.innerHeight;
    listasPassos.forEach(function (ps) {
      var r = ps.getBoundingClientRect();
      var p = reduz ? 1 : Math.max(0, Math.min(1, (vh * 0.7 - r.top) / Math.max(1, r.height)));
      ps.style.setProperty("--p", p.toFixed(3));
      $$(":scope > li", ps).forEach(function (li) {
        li.classList.toggle("is-aceso", p > 0 && (li.offsetTop / r.height) <= p + 0.001);
      });
    });
  }

  /* ---------- parallax leve (foto do hero, print da virada) */
  var paralaxe = $$("[data-parallax]");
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
    requestAnimationFrame(function () { pend = false; navSolida(); onPassos(); if (!reduz) { linhas(); parallax(); } });
  }
  navSolida();
  onPassos();
  if (!reduz) { linhas(); parallax(); }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll, { passive: true });

  /* ---------- [70->71] nucleo do metodo: centro alinhado a 1a linha de pilares + linhas desenhadas ate cada pilar */
  (function (nuc) {
    if (!nuc) return;
    var svg = $(".nucleo__linhas", nuc), centro = $(".nucleo__centro", nuc), lista = $(".mvp", nuc), cards = $$(".mvp__item", nuc);
    var NS = "http://www.w3.org/2000/svg";
    var largo = window.matchMedia("(min-width: 981px)");
    function desenha() {
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      if (!largo.matches) { nuc.style.removeProperty("--cy"); return; }
      /* offsets (nao getBoundingClientRect): o reveal .rv ainda pode estar deslocando os cards */
      var c1 = cards[0];
      var cy = lista.offsetTop + c1.offsetTop + c1.offsetHeight / 2;
      nuc.style.setProperty("--cy", cy + "px");
      var W = nuc.offsetWidth;
      var cx = W / 2, R = centro.offsetWidth * 0.4;
      var defs = document.createElementNS(NS, "defs");
      defs.innerHTML = '<linearGradient id="nl-g" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' + W + '" y2="0"><stop offset="0" stop-color="#ff4155" stop-opacity=".75"/><stop offset=".5" stop-color="#b10f1f" stop-opacity=".95"/><stop offset="1" stop-color="#ff4155" stop-opacity=".75"/></linearGradient>';
      svg.appendChild(defs);
      cards.forEach(function (card, i) {
        var L = lista.offsetLeft + card.offsetLeft, T = lista.offsetTop + card.offsetTop, Wc = card.offsetWidth, Hc = card.offsetHeight;
        var meio = Math.abs(L + Wc / 2 - cx) < 40;
        var x0, y0, x1, y1, d;
        if (meio) {
          x0 = cx; y0 = T; x1 = cx; y1 = cy + R;
          d = "M" + x0.toFixed(1) + " " + y0.toFixed(1) + " V" + y1.toFixed(1);
        } else {
          var esq = L + Wc / 2 < cx;
          x0 = esq ? L + Wc : L; y0 = T + Hc / 2;
          var xm = cx + (esq ? -1 : 1) * R * 1.32;
          var ang = Math.atan2(y0 - cy, xm - cx);
          x1 = cx + Math.cos(ang) * R; y1 = cy + Math.sin(ang) * R;
          d = "M" + x0.toFixed(1) + " " + y0.toFixed(1) + " H" + xm.toFixed(1) + " L" + x1.toFixed(1) + " " + y1.toFixed(1);
        }
        var path = document.createElementNS(NS, "path");
        path.setAttribute("d", d);
        svg.appendChild(path);
        var len = Math.ceil(path.getTotalLength()) + 2, dl = i * 160 + 200;
        path.style.setProperty("--len", len); path.style.setProperty("--d", dl + "ms");
        [[x0, y0, 3.6], [x1, y1, 4.2]].forEach(function (p, k) {
          var ci = document.createElementNS(NS, "circle");
          ci.setAttribute("cx", p[0].toFixed(1)); ci.setAttribute("cy", p[1].toFixed(1)); ci.setAttribute("r", p[2]);
          ci.style.setProperty("--d", (dl + (k ? 900 : 0)) + "ms");
          svg.appendChild(ci);
        });
      });
    }
    var t;
    function agenda() { clearTimeout(t); t = setTimeout(desenha, 120); }
    window.addEventListener("resize", agenda);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(desenha);
    desenha();
    if ("ResizeObserver" in window) new ResizeObserver(agenda).observe(nuc);
    if ("IntersectionObserver" in window && !reduz) {
      var ion = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { nuc.classList.add("is-ligado"); ion.disconnect(); } }, { threshold: 0.25 });
      ion.observe(nuc);
    } else nuc.classList.add("is-ligado");
  })($(".nucleo"));

  /* ---------- caixa para ampliar prints */
  var caixa = document.getElementById("caixa");
  var cImg = document.getElementById("caixa-img");
  var cLeg = document.getElementById("caixa-leg");
  var origem = null, aoFechar = null;
  function abrir(id, alt, leg, btn, cb) {
    cImg.src = "assets/img/depoimentos/" + id + ".webp";
    cImg.alt = alt || "Print da mensagem original";
    cLeg.textContent = leg || "";
    origem = btn; aoFechar = cb || null;
    if (typeof caixa.showModal === "function") caixa.showModal();
    else caixa.setAttribute("open", "");
  }
  $$("[data-print]").forEach(function (b) {
    b.addEventListener("click", function () {
      var img = b.querySelector("img");
      abrir(b.getAttribute("data-print"), img && img.alt, b.getAttribute("data-legenda"), b);
    });
  });
  function fechar() { if (caixa.open) { if (caixa.close) caixa.close(); else caixa.removeAttribute("open"); } }
  caixa.querySelector(".caixa__fechar").addEventListener("click", fechar);
  caixa.addEventListener("click", function (e) { if (e.target === caixa) fechar(); });
  caixa.addEventListener("close", function () { if (origem) origem.focus(); cImg.removeAttribute("src"); if (aoFechar) { aoFechar(); aoFechar = null; } });

  /* ---------- [76,77,78,83] coverflow 3D dos prints (victor initPf): ativo ao centro, laterais em perspectiva,
     reflexo, contador, barra de tempo, grupos (Depois do primeiro encontro / Decisoes e mudancas / Resultados) */
  (function (root) {
    if (!root) return;
    var cards = $$(".cf__card", root), n = cards.length; if (!n) return;
    var cur = 0, DUR = 4600, el = 0, last = 0, hover = false, foco = false, vis = false, lbOpen = false;
    var conta2 = $(".cf__conta b", root), barra = $(".cf__barra", root), palco = $(".cf__palco", root);
    var leg = $(".cf__legenda", root), grupos = $$(".cf__g", root);
    function off(i) { var d = i - cur; if (d > n / 2) d -= n; if (d < -n / 2) d += n; return d; }
    function geom() {
      var w = root.clientWidth, mob = w < 768;
      var cw = mob ? Math.min(w * 0.7, 300) : Math.min(Math.max(w * 0.25, 300), 400);
      root.style.setProperty("--cf-w", cw + "px");
      root.style.setProperty("--cf-h", Math.round(cw * 1.25 + (mob ? 40 : 70)) + "px");
      return { cw: cw, mob: mob, o: mob ? [0.6, 1.02, 1.3] : [0.74, 1.32, 1.78] };
    }
    var G = geom();
    function render() {
      cards.forEach(function (c, i) {
        var d = off(i), a = Math.abs(d), s = d < 0 ? -1 : 1, x, ry, sc, z, op, sh;
        if (a === 0) { x = 0; ry = 0; sc = 1; z = 0; op = 1; sh = 0; }
        else if (a === 1) { x = s * G.cw * G.o[0]; ry = -s * 34; sc = 0.84; z = -140; op = 1; sh = 0.5; }
        else if (a === 2) { x = s * G.cw * G.o[1]; ry = -s * 44; sc = 0.7; z = -280; op = G.mob ? 0 : 1; sh = 0.72; }
        else { x = s * G.cw * G.o[2]; ry = -s * 50; sc = 0.58; z = -400; op = 0; sh = 0.85; }
        if (reduz) { ry = 0; z = 0; }
        c.style.transform = "translate3d(" + x.toFixed(1) + "px,0," + z + "px) rotateY(" + ry + "deg) scale(" + sc + ")";
        c.style.opacity = op;
        c.style.zIndex = String(20 - a);
        c.style.pointerEvents = op ? "auto" : "none";
        c.style.visibility = a > 3 ? "hidden" : "visible";
        var sd = $(".cf__sombra", c); if (sd) sd.style.opacity = sh;
        c.classList.toggle("is-active", a === 0);
        c.setAttribute("aria-hidden", a === 0 ? "false" : "true");
        var b = $("button", c); if (b) b.tabIndex = a === 0 ? 0 : -1;
      });
      var ativo = cards[cur], g = ativo.getAttribute("data-g");
      root.setAttribute("data-g", g);
      grupos.forEach(function (bt) { bt.setAttribute("aria-pressed", bt.getAttribute("data-g") === g ? "true" : "false"); });
      if (conta2) conta2.textContent = pad(cur + 1);
      if (leg) {
        var nomeG = $(".cf__g[data-g='" + g + "'] .cf__gt", root);
        $("b", leg).textContent = pad(cur + 1) + (nomeG ? " · " + nomeG.textContent : "");
        $("span", leg).textContent = $(".cf__hit", ativo).getAttribute("data-legenda");
      }
    }
    function vai(i) { cur = (i + n) % n; el = 0; render(); }
    function go(step) { vai(cur + step); }
    function pausado() { return hover || foco || !vis || lbOpen || document.hidden || reduz; }
    function tick(ts) {
      if (!last) last = ts;
      var dt = Math.min(ts - last, 100); last = ts;
      if (!pausado()) { el += dt; if (el >= DUR) go(1); }
      if (barra) barra.style.setProperty("--p", reduz ? 0 : Math.min(el / DUR, 1).toFixed(3));
      requestAnimationFrame(tick);
    }
    root.classList.add("is-ready");
    render();
    if (barra && reduz) barra.style.display = "none";
    $(".cf__btn--p", root).addEventListener("click", function () { go(-1); });
    $(".cf__btn--n", root).addEventListener("click", function () { go(1); });
    grupos.forEach(function (bt) {
      bt.addEventListener("click", function () {
        var g = bt.getAttribute("data-g");
        for (var i = 0; i < n; i++) { if (cards[i].getAttribute("data-g") === g) { vai(i); break; } }
      });
    });
    root.addEventListener("keydown", function (e) {
      if (e.target.closest && e.target.closest("dialog")) return;
      if (e.key === "ArrowRight") { go(1); e.preventDefault(); }
      if (e.key === "ArrowLeft") { go(-1); e.preventDefault(); }
    });
    palco.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") hover = true; });
    palco.addEventListener("pointerleave", function () { hover = false; });
    root.addEventListener("focusin", function () { foco = true; });
    root.addEventListener("focusout", function (e) { if (!root.contains(e.relatedTarget)) foco = false; });
    var x0 = null, moveu = false;
    palco.addEventListener("pointerdown", function (e) { x0 = e.clientX; moveu = false; });
    palco.addEventListener("pointermove", function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 8) moveu = true; });
    palco.addEventListener("pointerup", function (e) { if (x0 === null) return; var dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1); });
    palco.addEventListener("pointercancel", function () { x0 = null; });
    cards.forEach(function (c, i) {
      var b = $("button", c);
      b.addEventListener("click", function (e) {
        e.preventDefault();
        if (moveu) { moveu = false; return; }
        var d = off(i);
        if (d !== 0) { go(d); return; }
        lbOpen = true;
        abrir(b.getAttribute("data-id"), $(".cf__img", c).alt, b.getAttribute("data-legenda"), b, function () { lbOpen = false; });
      });
    });
    var rt;
    window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { G = geom(); render(); }, 120); });
    if ("IntersectionObserver" in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; }, { threshold: 0.35 }).observe(root);
    else vis = true;
    requestAnimationFrame(tick);
  })($(".cf"));

  /* ---------- [98] leque de capas: abaixo de 1024px vira carrossel (toque nativo + arrasto com rato + barra) */
  (function (lista) {
    if (!lista) return;
    var barra = $(".leque__barra i");
    function prog() {
      if (!barra) return;
      var max = lista.scrollWidth - lista.clientWidth;
      var vis = lista.clientWidth / lista.scrollWidth;
      var p = max > 0 ? vis + (1 - vis) * (lista.scrollLeft / max) : 1;
      barra.style.setProperty("--p", p.toFixed(3));
    }
    lista.addEventListener("scroll", prog, { passive: true });
    window.addEventListener("resize", prog);
    prog();
    var x0 = 0, s0 = 0, ativo = false;
    lista.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || lista.scrollWidth <= lista.clientWidth) return;
      ativo = true; x0 = e.clientX; s0 = lista.scrollLeft;
      lista.classList.add("is-arrasto");
      lista.setPointerCapture(e.pointerId);
    });
    lista.addEventListener("pointermove", function (e) { if (ativo) lista.scrollLeft = s0 - (e.clientX - x0); });
    function solta() {
      if (!ativo) return;
      ativo = false;
      var l = lista.scrollLeft;
      lista.classList.remove("is-arrasto");
      lista.scrollLeft = l;
    }
    lista.addEventListener("pointerup", solta);
    lista.addEventListener("pointercancel", solta);
    lista.addEventListener("dragstart", function (e) { e.preventDefault(); });
  })($(".leque__lista"));
})();
