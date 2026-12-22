/* Animaker Pro · comportamento da página. A página funciona sem este arquivo; ele só melhora. */
(function () {
  "use strict";

  var cfg = window.ANIMAKER || {};
  var oferta = cfg.oferta || {};
  var doc = document;
  var reduz = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var temIO = "IntersectionObserver" in window;

  function $(s, el) { return (el || doc).querySelector(s); }
  function $$(s, el) { return Array.prototype.slice.call((el || doc).querySelectorAll(s)); }
  function vazio(v) { return v === null || v === undefined || v === ""; }
  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function reais(v) {
    var n = Number(v);
    return "R$ " + n.toLocaleString("pt-BR", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
  }
  function duracao(s) {
    s = Math.round(Number(s) || 0);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  }
  /* ---------------- Oferta e textos do config ---------------- */
  function aplicarOferta() {
    if (!vazio(oferta.checkoutUrl)) {
      $$("[data-checkout]").forEach(function (a) { a.setAttribute("href", oferta.checkoutUrl); });
    }
    var preco = Number(oferta.preco);
    if (!vazio(oferta.preco) && !isNaN(preco)) {
      var inteiro = Math.floor(preco);
      var cent = Math.round((preco - inteiro) * 100);
      $$("[data-preco]").forEach(function (el) { el.textContent = inteiro.toLocaleString("pt-BR"); });
      $$("[data-preco-cent]").forEach(function (el) { el.textContent = "," + String(cent).padStart(2, "0"); });
      $$("[data-preco-curto]").forEach(function (el) { el.textContent = reais(preco); });
    }
    $$("[data-preco-de]").forEach(function (el) {
      if (vazio(oferta.precoDe)) { el.hidden = true; return; }
      el.querySelector("s").textContent = reais(oferta.precoDe);
      el.hidden = false;
    });
    $$("[data-parcelas]").forEach(function (el) {
      var p = oferta.parcelas;
      if (!p || vazio(p.vezes) || vazio(p.valor)) { el.hidden = true; return; }
      el.textContent = "ou " + p.vezes + "x de " + reais(p.valor);
      el.hidden = false;
    });
    $$("[data-unico]").forEach(function (el) { el.hidden = !oferta.pagamentoUnico; });
    $$("[data-garantia]").forEach(function (el) { el.hidden = vazio(oferta.garantiaDias); });
    $$("[data-garantia-dias]").forEach(function (el) { if (!vazio(oferta.garantiaDias)) el.textContent = oferta.garantiaDias; });
    $$("[data-suporte]").forEach(function (el) {
      var s = oferta.suporte;
      if (vazio(s)) { el.hidden = true; return; }
      var href = /^https?:\/\//.test(s) ? s : (s.indexOf("@") > 0 ? "mailto:" + s : null);
      el.innerHTML = "Suporte: " + (href ? '<a href="' + esc(href) + '">' + esc(s) + "</a>" : esc(s));
      el.hidden = false;
    });
    var ano = cfg.marca && cfg.marca.ano;
    if (ano) $$("[data-ano]").forEach(function (el) { el.textContent = ano; });
  }

  function aplicarNumeros() {
    var nums = cfg.numeros;
    var ul = $("[data-numeros]");
    if (ul && nums && nums.length) {
      ul.innerHTML = nums.map(function (n) {
        return "<li><b>" + esc(n.valor) + "</b><span>" + esc(n.rotulo) + "</span>" +
          (n.detalhe ? "<small>" + esc(n.detalhe) + "</small>" : "") + "</li>";
      }).join("");
    }
    var NUMEROS = { estilos: /estilos visuais/i, cenarios: /^cen[áa]rios/i, estruturas: /estruturas/i, roteiros: /roteiros prontos/i, ideias: /ideias/i };
    $$("[data-n]").forEach(function (el) {
      var n = (nums || []).filter(function (x) { return NUMEROS[el.getAttribute("data-n")].test(x.rotulo); })[0];
      if (n) el.textContent = n.valor;
    });
  }

  /* ---------------- Mídia: estado vazio e carregamento preguiçoso ---------------- */
  function marcarFalta(el) {
    var tela = el.closest(".tela");
    if (tela) tela.classList.add("is-faltando");
  }

  function vigiarImagem(img) {
    if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) { marcarFalta(img); return; }
    img.addEventListener("error", function () { marcarFalta(img); }, { once: true });
  }

  function conferirPoster(video) {
    var p = video.getAttribute("poster");
    if (!p) return;
    var i = new Image();
    i.onerror = function () { marcarFalta(video); };
    i.src = p;
  }

  function carregar(video) {
    if (video.dataset.carregado) return;
    var src = video.getAttribute("data-src");
    if (!src) return;
    video.dataset.carregado = "1";
    video.addEventListener("error", function () { video.dataset.erro = "1"; }, { once: true });
    video.src = src;
  }

  function tocar(video) {
    if (video.dataset.erro) return;
    carregar(video);
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }

  var obsVideo = temIO ? new IntersectionObserver(function (entradas) {
    entradas.forEach(function (e) {
      var v = e.target;
      v._visivel = e.isIntersecting;
      if (e.isIntersecting) { if (!reduz || v.dataset.forcar) tocar(v); }
      else if (!v.paused) v.pause();
    });
  }, { threshold: 0.25 }) : null;

  function ambiente(video) {
    conferirPoster(video);
    if (reduz) return; // sem autoplay com movimento reduzido: fica o pôster
    if (obsVideo) obsVideo.observe(video);
    else tocar(video);
  }

  /* Monitor: a luz de gravação segue o estado real do vídeo e o relógio mostra o tempo dele. */
  function monitores() {
    $$("[data-monitor]").forEach(function (m) {
      var v = $("video", m);
      var tc = $("[data-tc]", m);
      if (!v) return;
      function estado() { m.classList.toggle("is-rodando", !v.paused && !v.ended && v.readyState > 2); }
      ["playing", "pause", "ended", "waiting", "emptied"].forEach(function (ev) { v.addEventListener(ev, estado); });
      if (tc) {
        var ultimo = -1;
        v.addEventListener("timeupdate", function () {
          var s = Math.floor(v.currentTime || 0);
          if (s === ultimo) return;
          ultimo = s;
          tc.textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
        });
      }
    });
  }

  /* ---------------- Som: um por vez na página ---------------- */
  function avisarSom(quem) { doc.dispatchEvent(new CustomEvent("animaker:som", { detail: quem })); }

  /* ---------------- Hero: som ---------------- */
  function hero() {
    var grande = $("#video-hero");
    var espelho = $("[data-espelho]");
    var botao = $("[data-som]");
    if (grande && espelho) {
      // Mantém o 9:16 no mesmo ponto do 16:9: um roteiro, dois formatos.
      // Um ajuste só, na primeira reprodução (ajustes repetidos geram buscas em cadeia).
      espelho.addEventListener("playing", function () {
        if (!grande.paused && grande.readyState > 1 && Math.abs(espelho.currentTime - grande.currentTime) > 0.4) {
          try { espelho.currentTime = grande.currentTime; } catch (e) {}
        }
      }, { once: true });
    }
    if (!botao || !grande) return;
    var rotulo = botao.querySelector("span");
    var uso = botao.querySelector("use");
    // O rótulo diz a ação que o botão faz agora; por isso não há aria-pressed.
    function estado(ligado) {
      rotulo.textContent = ligado ? "Desligue o som" : "Ouça com som";
      uso.setAttribute("href", ligado ? "#i-som" : "#i-mudo");
    }
    estado(false);
    doc.addEventListener("animaker:som", function (ev) { if (ev.detail !== "topo" && !grande.muted) { grande.muted = true; estado(false); } });
    botao.addEventListener("click", function () {
      var ligar = grande.muted;
      if (ligar) {
        avisarSom("topo");
        grande.dataset.forcar = "1";
        carregar(grande);
        grande.muted = false;
        try { grande.currentTime = 0; } catch (e) {}
        if (espelho) { try { espelho.currentTime = 0; } catch (e2) {} }
        tocar(grande);
        if (espelho && !reduz) tocar(espelho);
      } else {
        grande.muted = true;
      }
      estado(ligar);
    });
  }

  /* ---------------- Estilos ---------------- */
  function estilos() {
    var raiz = $("[data-estilos]");
    var itens = cfg.estilos;
    if (!raiz || !itens || !itens.length) return;
    var abas = $("[role=tablist]", raiz);
    var painel = $("[role=tabpanel]", raiz);
    var video = $("[data-estilo-video]", raiz);
    var nome = $("[data-estilo-nome]", raiz);
    var desc = $("[data-estilo-desc]", raiz);
    var cod = $("[data-estilo-cod]", raiz);

    abas.innerHTML = itens.map(function (e, i) {
      return '<button type="button" role="tab" id="aba-' + esc(e.id) + '" aria-controls="estilo-painel" aria-selected="' + (i === 0) +
        '" tabindex="' + (i === 0 ? 0 : -1) + '" data-estilo="' + esc(e.id) + '">' + esc(e.nome) + "</button>";
    }).join("");
    var botoes = $$("[role=tab]", abas);
    var atual = 0;

    function escolher(i, foco) {
      if (i === atual && !foco) return;
      var e = itens[i];
      botoes.forEach(function (b, k) {
        b.setAttribute("aria-selected", k === i ? "true" : "false");
        b.tabIndex = k === i ? 0 : -1;
      });
      if (foco) { botoes[i].focus(); botoes[i].scrollIntoView({ block: "nearest", inline: "nearest", behavior: reduz ? "auto" : "smooth" }); }
      painel.setAttribute("aria-labelledby", botoes[i].id);
      nome.textContent = e.nome;
      desc.textContent = e.descricao || "";
      cod.textContent = e.nome.toUpperCase();
      $(".tela", painel).classList.remove("is-faltando");

      var src = e.video || "media/estilo-" + e.id + ".mp4";
      var poster = e.poster || "media/estilo-" + e.id + ".jpg";
      var t = video.currentTime || 0;
      var tocava = !video.paused;
      video.setAttribute("poster", poster);
      video.setAttribute("data-src", src);
      conferirPoster(video);
      delete video.dataset.erro;
      if (video.dataset.carregado) {
        video.classList.add("is-trocando");
        video.addEventListener("loadeddata", function pronto() {
          video.removeEventListener("loadeddata", pronto);
          try { if (video.duration) video.currentTime = t % video.duration; } catch (x) {}
          video.classList.remove("is-trocando");
          if (tocava || video._visivel) tocar(video);
        });
        video.addEventListener("error", function () { video.classList.remove("is-trocando"); video.dataset.erro = "1"; }, { once: true });
        video.src = src;
        video.load();
      }
      atual = i;
    }

    botoes.forEach(function (b, i) {
      b.addEventListener("click", function () { escolher(i, false); });
    });
    abas.addEventListener("keydown", function (ev) {
      var i = atual, n = botoes.length;
      if (ev.key === "ArrowRight" || ev.key === "ArrowDown") i = (atual + 1) % n;
      else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") i = (atual - 1 + n) % n;
      else if (ev.key === "Home") i = 0;
      else if (ev.key === "End") i = n - 1;
      else return;
      ev.preventDefault();
      escolher(i, true);
    });
    // Prefere o primeiro estilo do config caso o HTML estático seja diferente
    if (itens[0].id !== "cartum") { atual = -1; escolher(0, false); }
  }

  /* ---------------- Galeria de filmes e capas ---------------- */
  function arquivos(f) {
    var s = f.slug;
    return {
      v9: f.video9x16 || "media/filme-" + s + "-9x16.mp4",
      poster: f.poster || "media/filme-" + s + ".jpg",
      capa: f.capa || "media/capa-" + s + "-16x9.jpg"
    };
  }

  function galeria() {
    var box = $("[data-filmes]");
    var filmes = cfg.filmes;
    if (!box) return;
    if (filmes && filmes.length) {
      box.innerHTML = filmes.map(function (f) {
        var a = arquivos(f);
        var meta = [f.estilo, f.duracao ? duracao(f.duracao) : null].filter(Boolean).join(" · ");
        return '<article class="filme">' +
          '<button type="button" class="filme__tela tela r9" aria-label="Assistir: ' + esc(f.titulo) + '" data-video="' + esc(a.v9) + '">' +
          '<span class="sem-sinal" aria-hidden="true"><span>SEM SINAL</span></span>' +
          '<img class="tela__v" src="' + esc(a.poster) + '" alt="" loading="lazy" decoding="async" width="540" height="960">' +
          '<span class="filme__play" aria-hidden="true"><svg class="ic"><use href="#i-play"/></svg></span>' +
          "</button>" +
          '<div class="filme__info"><h3>' + esc(f.titulo) + "</h3>" +
          (meta ? '<p class="filme__meta">' + esc(meta) + "</p>" : "") + "</div></article>";
      }).join("");
    }
    var nav = $(".filmes-nav"), cards = $$(".filme",box);
    if (!nav || !cards.length) return;
    var ant = $("[data-ant]",nav), prox = $("[data-prox]",nav);
    var faixa = $("[data-faixa]",nav), barra = $(".filmes-trilho div",nav);
    var drag = null, frame = 0, destino = 0, bloquear = false, passo = 0, limite = 0;
    var tocando = null;
    function atualizar() {
      if (!passo) return;
      var x = Math.max(0,Math.min(limite,box.scrollLeft));
      var inicio = Math.round(x / passo);
      var visiveis = Math.max(1,Math.floor((box.clientWidth + passo - cards[0].offsetWidth + 1) / passo));
      var fim = Math.min(cards.length, inicio + visiveis);
      if (x >= limite-1) { fim = cards.length; inicio = fim-visiveis; }
      var texto = (inicio+1) + (fim>inicio+1 ? " a "+fim : "") + " de " + cards.length;
      if (faixa.textContent !== texto) faixa.textContent = texto;
      ant.disabled = x<=1;
      prox.disabled = x>=limite-1;
      barra.style.transform = "translateX(" + (100*x / box.clientWidth) + "%)";
    }
    function cancelar() {
      cancelAnimationFrame(frame);
      frame = 0;
      box.classList.remove("em-movimento");
    }
    function medir() {
      cancelar();
      limite = Math.max(0,box.scrollWidth-box.clientWidth);
      nav.hidden = limite<2;
      if (cards.length<2) return;
      passo = cards[1].getBoundingClientRect().left-cards[0].getBoundingClientRect().left;
      barra.style.width = (100*box.clientWidth/box.scrollWidth)+"%";
      atualizar();
    }
    function encaixar(x) {
      var antes = Math.floor(x/passo)*passo;
      var depois = Math.min(limite,antes+passo);
      return Math.max(0,Math.min(limite,x-antes<depois-x ? antes : depois));
    }
    function deslizar(x, velocidade) {
      cancelAnimationFrame(frame);
      var origem = box.scrollLeft;
      destino = encaixar(x);
      var delta = destino-origem;
      if (reduz || Math.abs(delta)<1) {
        box.scrollLeft = destino;
        cancelar(); atualizar(); return;
      }
      box.classList.add("em-movimento");
      var tempo = performance.now();
      var dur = Math.min(640,265+Math.abs(delta)*0.46);
      // Hermite com velocidade final zero e inclinação inicial limitada para não ultrapassar o destino.
      var v = velocidade == null ? 2.4 : Math.max(0,Math.min(3,velocidade*dur/delta));
      function mover(agora) {
        var u = Math.max(0,Math.min(1,(agora-tempo)/dur));
        box.scrollLeft = origem+delta*(u*u*(3-2*u)+v*u*(1-u)*(1-u));
        if (u<1) frame = requestAnimationFrame(mover);
        else { cancelar(); atualizar(); }
      }
      frame = requestAnimationFrame(mover);
    }
    function avancar(dir) {
      var x = frame ? destino : box.scrollLeft;
      var i = dir>0 ? Math.floor((x+1)/passo)+1 : Math.ceil((x-1)/passo)-1;
      deslizar(i*passo);
    }
    ant.onclick = function(){ avancar(-1); };
    prox.onclick = function(){ avancar(1); };
    box.addEventListener("keydown",function(ev){
      if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
      if (ev.key==="ArrowLeft") avancar(-1);
      else if(ev.key==="ArrowRight") avancar(1);
      else if(ev.key==="Home") deslizar(0);
      else if(ev.key==="End") deslizar(limite);
      else return;
      ev.preventDefault();
    });
    box.addEventListener("scroll",atualizar,{passive:true});
    box.addEventListener("wheel",function(){if(frame)cancelar();},{passive:true});
    box.addEventListener("dragstart",function(ev){ev.preventDefault();});
    box.addEventListener("pointerdown",function(ev){
      bloquear = false;
      if (!ev.isPrimary || ev.button!==0) return;
      // Toque usa a inércia e o encaixe nativos sem bloquear a rolagem da página.
      if (ev.pointerType==="touch") { cancelar(); return; }
      if (frame) { cancelAnimationFrame(frame); frame=0; }
      drag = {id:ev.pointerId, x:ev.clientX, origem:box.scrollLeft, ultimo:ev.clientX, t:ev.timeStamp, v:0, ativo:false};
    });
    window.addEventListener("pointermove",function(ev){
      if (!drag || drag.id!==ev.pointerId) return;
      var dx=drag.x-ev.clientX;
      if (!drag.ativo) {
        if (Math.abs(dx)<6) return;
        drag.ativo=true;
        box.setPointerCapture(ev.pointerId);
        box.classList.add("em-movimento","arrastando");
        if(tocando) parar(tocando);
      }
      var dt=Math.max(1,ev.timeStamp-drag.t);
      var peso=1-Math.exp(-dt/35);
      drag.v+=peso*((drag.ultimo-ev.clientX)/dt-drag.v);
      drag.t=ev.timeStamp;
      drag.ultimo=ev.clientX;
      box.scrollLeft=drag.origem+dx;
    });
    function soltar(ev) {
      if (!drag || ev.pointerId!==drag.id) return;
      var d=drag;
      drag=null;
      box.classList.remove("arrastando");
      if (!d.ativo) { if(box.classList.contains("em-movimento"))deslizar(box.scrollLeft); return; }
      bloquear=true;
      var v=ev.type==="pointerup" ? d.v*Math.exp(-Math.max(0,ev.timeStamp-d.t)/65) : 0;
      var impulso=reduz ? 0 : Math.max(-passo*3,Math.min(passo*3,v*175));
      deslizar(box.scrollLeft+impulso,v);
    }
    window.addEventListener("pointerup",soltar);
    window.addEventListener("pointercancel",soltar);
    window.addEventListener("blur",function(){if(drag)soltar({pointerId:drag.id});});
    box.addEventListener("lostpointercapture",soltar);
    box.addEventListener("click",function(ev){
      if(bloquear && ev.detail) { ev.preventDefault(); ev.stopPropagation(); }
    },true);
    medir();
    if(window.ResizeObserver) new ResizeObserver(medir).observe(box);
    else window.addEventListener("resize",medir);
    function parar(card) {
      var v = card.querySelector("video");
      if (v) v.pause();
      card.closest(".filme").classList.remove("is-tocando");
      card.setAttribute("aria-label", card.getAttribute("aria-label").replace("Parar:", "Assistir:"));
      if (tocando === card) tocando = null;
    }
    function play(card) {
      if (tocando && tocando !== card) parar(tocando);
      var v = card.querySelector("video");
      if (!v) {
        v = doc.createElement("video");
        v.className = "tela__v";
        v.playsInline = true;
        v.setAttribute("playsinline", "");
        v.setAttribute("aria-hidden", "true");
        v.preload = "none";
        var img = card.querySelector("img");
        if (img) v.poster = img.getAttribute("src");
        v.addEventListener("error", function () { v.remove(); card.closest(".filme").classList.remove("is-tocando"); }, { once: true });
        v.addEventListener("ended", function () { v.currentTime = 0; parar(card); });
        v.src = card.getAttribute("data-video");
        card.insertBefore(v, card.querySelector(".filme__play"));
      }
      avisarSom("galeria");
      var p = v.play();
      if (p && p.catch) p.catch(function () {});
      card.closest(".filme").classList.add("is-tocando");
      card.setAttribute("aria-label", card.getAttribute("aria-label").replace("Assistir:", "Parar:"));
      tocando = card;
    }
    doc.addEventListener("animaker:som", function (ev) { if (ev.detail !== "galeria" && tocando) parar(tocando); });
    $$(".filme__tela", box).forEach(function (card) {
      if (!card.getAttribute("data-video")) return;
      card.addEventListener("click", function () { card.closest(".filme").classList.contains("is-tocando") ? parar(card) : play(card); });

    });
    if (temIO) {
      var obs = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (!e.isIntersecting && e.target.closest(".filme").classList.contains("is-tocando")) parar(e.target); });
      });
      $$(".filme__tela", box).forEach(function (c) { obs.observe(c); });
    }
  }

  /* ---------------- Mochila: carrossel de pranchas com tudo o que vem no kit ---------------- */
  function mochila() {
    var raiz = $("[data-mochila]");
    var kit = window.ANIMAKER_KIT;
    if (!raiz || !kit || !kit.length) return;
    var abas = $("[data-mochila-abas]", raiz);
    var painel = $("[data-prancha]", raiz);
    var corpo = $("[data-prancha-corpo]", raiz);
    var elN = $("[data-prancha-n]", raiz), elNome = $("[data-prancha-nome]", raiz);
    var elNota = $("[data-prancha-nota]", raiz), elPos = $("[data-prancha-pos]", raiz);
    var elProx = $("[data-mochila-prox-nome]", raiz);
    var reserva = $("[data-numeros]", raiz);
    if (reserva) reserva.hidden = true;
    painel.hidden = false;

    abas.innerHTML = kit.map(function (p) {
      return '<button type="button" role="tab" id="aba-kit-' + esc(p.id) + '" aria-controls="prancha" aria-selected="false" tabindex="-1"><b>' +
        esc(p.n) + "</b> " + esc(p.nome) + "</button>";
    }).join("");
    var botoes = $$("[role=tab]", abas);
    var atual = -1, audio = null, tocando = null;

    function pararSom() {
      if (audio) audio.pause();
      if (tocando) {
        tocando.classList.remove("is-tocando");
        $("use", tocando).setAttribute("href", "#i-play");
        tocando = null;
      }
    }

    function grade(p) {
      if (p.forma === "som") {
        var largo = !window.matchMedia || window.matchMedia("(min-width: 760px)").matches;
        return p.grupos.map(function (g, gi) {
          return '<details class="som-grupo"' + (largo || gi === 0 ? " open" : "") + "><summary>" + esc(g.nome) + " <span>" + g.itens.length + '</span></summary><ul class="som-lista">' +
            g.itens.map(function (it) {
              return '<li><button type="button" class="toca" data-som="' + esc(it.som) + '"><svg class="ic" aria-hidden="true"><use href="#i-play"/></svg><span>' +
                esc(it.nome) + (it.detalhe ? " <small>" + esc(it.detalhe) + "</small>" : "") + "</span></button></li>";
            }).join("") + "</ul></details>";
        }).join("");
      }
      var dims = p.forma === "cena" ? [480, 270] : p.forma === "retrato" ? [240, 360] : [200, 200];
      return '<ul class="grade grade--' + esc(p.forma) + " grade--" + esc(p.id) + '">' + p.itens.map(function (it) {
        // com rótulo visível, o alt fica vazio para o nome não ser lido duas vezes
        return '<li><img src="' + esc(it.img) + '" alt="' + (p.rotulos ? "" : esc(it.nome)) + '" loading="lazy" decoding="async" width="' + dims[0] +
          '" height="' + dims[1] + '">' + (p.rotulos ? "<span>" + esc(it.nome) + "</span>" : "") + "</li>";
      }).join("") + "</ul>";
    }

    function mostrar(i, dir, foco) {
      i = (i + kit.length) % kit.length;
      if (i === atual) return;
      pararSom();
      var p = kit[i], b = botoes[i];
      botoes.forEach(function (x, k) {
        x.setAttribute("aria-selected", k === i ? "true" : "false");
        x.tabIndex = k === i ? 0 : -1;
      });
      if (foco) b.focus({ preventScroll: true });
      // no celular as abas rolam de lado: a escolhida vem para o meio, sem mexer na rolagem da página
      if (abas.scrollWidth > abas.clientWidth + 2) {
        abas.scrollTo({ left: b.offsetLeft - (abas.clientWidth - b.offsetWidth) / 2, behavior: reduz ? "auto" : "smooth" });
      }
      painel.setAttribute("aria-labelledby", b.id);
      elN.textContent = p.n;
      elNome.textContent = p.nome;
      elNota.textContent = p.nota || "";
      elPos.textContent = (i + 1) + " de " + kit.length;
      if (elProx) elProx.textContent = "Próxima: " + kit[(i + 1) % kit.length].nome;
      corpo.innerHTML = grade(p);
      corpo.classList.remove("entra-d", "entra-e");
      if (atual >= 0 && !reduz) { void corpo.offsetWidth; corpo.classList.add(dir < 0 ? "entra-e" : "entra-d"); }
      // se o topo da prancha já saiu da tela (prancha alta no celular), a troca volta para ele
      if (atual >= 0 && painel.getBoundingClientRect().top < 0) {
        window.scrollTo({ top: painel.getBoundingClientRect().top + window.pageYOffset - 80, behavior: reduz ? "auto" : "smooth" });
      }
      atual = i;
    }

    botoes.forEach(function (b, i) { b.addEventListener("click", function () { mostrar(i, i < atual ? -1 : 1, false); }); });
    abas.addEventListener("keydown", function (ev) {
      var i = atual, n = botoes.length;
      if (ev.key === "ArrowRight" || ev.key === "ArrowDown") i = atual + 1;
      else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") i = atual - 1;
      else if (ev.key === "Home") i = 0;
      else if (ev.key === "End") i = n - 1;
      else return;
      ev.preventDefault();
      mostrar(i, i < atual ? -1 : 1, true);
    });
    $("[data-mochila-ant]", raiz).addEventListener("click", function () { mostrar(atual - 1, -1, false); });
    $("[data-mochila-prox]", raiz).addEventListener("click", function () { mostrar(atual + 1, 1, false); });
    $("[data-mochila-ant2]", raiz).addEventListener("click", function () { mostrar(atual - 1, -1, false); });
    $("[data-mochila-prox2]", raiz).addEventListener("click", function () { mostrar(atual + 1, 1, false); });
    painel.addEventListener("keydown", function (ev) {
      if (ev.target !== painel) return;
      if (ev.key === "ArrowRight") { ev.preventDefault(); mostrar(atual + 1, 1, false); }
      else if (ev.key === "ArrowLeft") { ev.preventDefault(); mostrar(atual - 1, -1, false); }
    });

    // arrastar de lado no toque troca de prancha (a rolagem vertical continua da página)
    var sx = null, sy = 0;
    painel.addEventListener("pointerdown", function (ev) { if (ev.pointerType === "mouse") return; sx = ev.clientX; sy = ev.clientY; });
    painel.addEventListener("pointerup", function (ev) {
      if (sx === null) return;
      var dx = ev.clientX - sx, dy = ev.clientY - sy;
      sx = null;
      if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6) mostrar(atual + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1, false);
    });
    painel.addEventListener("pointercancel", function () { sx = null; });

    // amostras de som: uma por vez
    doc.addEventListener("animaker:som", function (ev) { if (ev.detail !== "kit") pararSom(); });
    corpo.addEventListener("click", function (ev) {
      var b = ev.target.closest ? ev.target.closest(".toca") : null;
      if (!b) return;
      if (tocando === b) { pararSom(); return; }
      pararSom();
      if (!audio) {
        audio = new Audio();
        audio.addEventListener("ended", pararSom);
        audio.addEventListener("error", pararSom);
      }
      avisarSom("kit");
      audio.src = b.getAttribute("data-som");
      tocando = b;
      b.classList.add("is-tocando");
      $("use", b).setAttribute("href", "#i-para");
      var pr = audio.play();
      if (pr && pr.catch) pr.catch(pararSom);
    });

    // ?prancha=objetos abre direto numa categoria (útil para apontar um link para ela)
    var pedida = (location.search.match(/[?&]prancha=([\w-]+)/) || [])[1];
    var ini = 0;
    kit.forEach(function (p, k) { if (p.id === pedida) ini = k; });
    mostrar(ini, 1, false);
  }

  /* ---------------- Entradas e barra fixa ---------------- */
  function entradas() {
    var els = $$(".rv");
    if (reduz || !temIO) { els.forEach(function (e) { e.classList.add("is-in"); }); return; }
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); obs.unobserve(e.target); }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" });
    els.forEach(function (e) { obs.observe(e); });
    /* Rede de segurança: se o observador não disparar (aba em segundo plano, navegador
       embutido de aplicativo), a rolagem revela o que já entrou na tela. Nada fica invisível. */
    var pend = false;
    function confere() {
      pend = false;
      var h = window.innerHeight || document.documentElement.clientHeight;
      els.forEach(function (e) {
        if (e.classList.contains("is-in")) return;
        var r = e.getBoundingClientRect();
        if (r.top < h * 0.94 && r.bottom > 0) { e.classList.add("is-in"); obs.unobserve(e); }
      });
    }
    function agenda() { if (!pend) { pend = true; (window.requestAnimationFrame || setTimeout)(confere); setTimeout(confere, 120); } }
    window.addEventListener("scroll", agenda, { passive: true });
    window.addEventListener("resize", agenda);
    setTimeout(confere, 600);
  }

  function barraFixa() {
    var barra = $("[data-barra-cta]");
    if (!barra || !temIO) return;
    barra.hidden = false;
    // some onde a página já mostra um botão de compra grande
    var escondem = $$("#inicio, #comprar, #fim");
    var visiveis = new Set(escondem.slice(0, 1));
    var obs = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) visiveis.add(e.target); else visiveis.delete(e.target); });
      barra.classList.toggle("is-on", !visiveis.size);
    }, { threshold: 0.05 });
    escondem.forEach(function (el) { obs.observe(el); });
  }

  /* ---------------- Demonstração: uma tela por vez; sem JavaScript ficam as quatro ---------------- */
  function demonstracao() {
    var raiz = $("[data-demo]");
    if (!raiz) return;
    var abas = $$("[data-aba]", raiz), paineis = $$("[data-painel]", raiz);
    function mostrar(i) {
      abas.forEach(function (a, k) { a.setAttribute("aria-selected", String(k === i)); a.tabIndex = k === i ? 0 : -1; });
      paineis.forEach(function (p, k) { p.hidden = k !== i; });
    }
    $(".demo__abas", raiz).setAttribute("role", "tablist");
    abas.forEach(function (a, i) {
      a.setAttribute("role", "tab");
      a.setAttribute("aria-controls", paineis[i].id);
      paineis[i].setAttribute("role", "tabpanel");
      a.addEventListener("click", function (ev) { ev.preventDefault(); mostrar(i); });
      a.addEventListener("keydown", function (ev) {
        var d = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
        if (ev.key === " ") { ev.preventDefault(); mostrar(i); }
        if (!d) return;
        ev.preventDefault();
        var j = (i + d + abas.length) % abas.length;
        mostrar(j); abas[j].focus();
      });
    });
    mostrar(0);
  }

  /* ---------------- Início ---------------- */
  aplicarOferta();
  aplicarNumeros();
  estilos();
  galeria();
  mochila();
  demonstracao();
  entradas();
  monitores();
  $$("img.tela__v").forEach(vigiarImagem);
  $$("video[data-ambiente]").forEach(ambiente);
  hero();
  barraFixa();
})();
