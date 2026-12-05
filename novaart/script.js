/* =========================================================
   NovaArt — interações
   JavaScript puro, sem dependências.
   ========================================================= */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  /* ---------- Header: estado ao rolar ----------
     O header é fixo, então mudar a altura dele não mexe no fluxo da página.
     A faixa morta entre 30 e 90px evita que ele pisque ao cruzar o limite. */
  var header = $('#siteHeader');
  if (header) {
    var ENTRA = 90, SAI = 30;
    var stuck = false, agendado = false;

    var aplicar = function () {
      agendado = false;
      var y = window.scrollY || document.documentElement.scrollTop || 0;
      var novo = stuck ? (y > SAI) : (y > ENTRA);
      if (novo === stuck) return;
      stuck = novo;
      header.classList.toggle('is-stuck', stuck);
      var altura = header.getBoundingClientRect().height;
      document.documentElement.style.setProperty('--header-now', Math.round(altura) + 'px');
    };

    var aoRolar = function () {
      if (agendado) return;
      agendado = true;
      window.requestAnimationFrame(aplicar);
    };

    window.addEventListener('scroll', aoRolar, { passive: true });
    window.addEventListener('resize', function () {
      document.documentElement.style.setProperty(
        '--header-now', Math.round(header.getBoundingClientRect().height) + 'px');
    });
    aplicar();
    document.documentElement.style.setProperty(
      '--header-now', Math.round(header.getBoundingClientRect().height) + 'px');
  }


  /* ---------- Menu suspenso ----------
     No desktop o CSS abre no hover e no foco. Aqui cuidamos do que o CSS
     não alcança: aria-expanded, Escape e o primeiro toque em tela sensível. */
  var itensMenu = $$('.nav__item--menu');
  if (itensMenu.length) {
    var temHover = window.matchMedia('(hover: hover)').matches;

    var fecharTodos = function (exceto) {
      itensMenu.forEach(function (li) {
        if (li === exceto) return;
        li.classList.remove('is-aberto');
        var a = $('.nav__link', li);
        if (a) a.setAttribute('aria-expanded', 'false');
      });
    };

    itensMenu.forEach(function (li) {
      var gatilho = $('.nav__link', li);
      if (!gatilho) return;

      var marcar = function (aberto) {
        gatilho.setAttribute('aria-expanded', String(aberto));
      };

      if (temHover) {
        li.addEventListener('mouseenter', function () { marcar(true); fecharTodos(li); });
        li.addEventListener('mouseleave', function () { marcar(false); });
        li.addEventListener('focusin', function () { marcar(true); fecharTodos(li); });
        li.addEventListener('focusout', function (e) {
          if (!li.contains(e.relatedTarget)) marcar(false);
        });
      } else {
        // sem hover: o primeiro toque abre o submenu, o segundo segue o link
        gatilho.addEventListener('click', function (e) {
          if (!li.classList.contains('is-aberto')) {
            e.preventDefault();
            fecharTodos(li);
            li.classList.add('is-aberto');
            marcar(true);
          }
        });
      }
    });

    document.addEventListener('click', function (e) {
      if (!e.target.closest('.nav__item--menu')) fecharTodos(null);
    });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var dentro = document.activeElement && document.activeElement.closest('.nav__item--menu');
      fecharTodos(null);
      if (dentro) { var l = $('.nav__link', dentro); if (l) l.focus(); }
    });
  }

  /* ---------- Menu mobile ---------- */
  var menuBtn = $('#menuOpen');
  var mobileMenu = $('#mobileMenu');

  function setMenu(open) {
    if (!menuBtn || !mobileMenu) return;
    mobileMenu.hidden = !open;
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    document.body.classList.toggle('is-locked', open);
    if (open) closeSearch();
  }

  if (menuBtn) {
    menuBtn.addEventListener('click', function () {
      setMenu(mobileMenu.hidden);
    });
    $$('a', mobileMenu).forEach(function (link) {
      link.addEventListener('click', function () { setMenu(false); });
    });
  }

  /* ---------- Busca ---------- */
  var searchOpen = $('#searchOpen');
  var searchPanel = $('#searchPanel');
  var searchInput = $('#searchInput');
  var searchClose = $('#searchClose');

  function closeSearch() {
    if (!searchPanel || searchPanel.hidden) return;
    searchPanel.hidden = true;
    if (searchOpen) {
      searchOpen.setAttribute('aria-expanded', 'false');
      searchOpen.setAttribute('aria-label', 'Abrir busca');
    }
  }

  if (searchOpen && searchPanel) {
    searchOpen.addEventListener('click', function () {
      var willOpen = searchPanel.hidden;
      searchPanel.hidden = !willOpen;
      searchOpen.setAttribute('aria-expanded', String(willOpen));
      searchOpen.setAttribute('aria-label', willOpen ? 'Fechar busca' : 'Abrir busca');
      if (willOpen) {
        setMenu(false);
        if (searchInput) searchInput.focus();
      }
    });
  }
  if (searchClose) {
    searchClose.addEventListener('click', function () {
      closeSearch();
      if (searchOpen) searchOpen.focus();
    });
  }

  /* Busca de verdade, no próprio navegador.
     O índice (busca.json) é gerado junto com as páginas e só é baixado na
     primeira vez que alguém abre a busca. A consulta é normalizada, reduzida
     a radicais e expandida por temas, então "eleição" encontra o Mar Vermelho
     e "IA" encontra a matéria sobre designers. */
  var searchForm = $('#searchForm');
  var searchResults = $('#searchResults');
  var searchHint = $('.search-panel__hint');
  var indice = null;
  var carregando = null;

  var VAZIAS = (' a o as os um uma de do da dos das em no na nos nas por para pelo pela ' +
    'com sem sobre entre e ou mas que se como quando onde quem qual quais ja nao sim ' +
    'muito mais menos tambem ser ter estar foi era sao seu sua ele ela eles elas isso ' +
    'isto ao aos num numa pra pro apenas ainda depois antes entao assim porque cada ' +
    'todo toda todos todas outro outra mesmo tao quanto la aqui agora hoje ').split(' ');

  function semAcento(t) {
    return t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9\s-]/g, ' ');
  }

  var SUFIXOS = ['acoes', 'acao', 'mente', 'idade', 'istas', 'ista', 'ismo', 'ores',
    'oras', 'eiro', 'eira', 'ador', 'ando', 'endo', 'indo', 'ais', 'eis', 'ois',
    'ns', 'es', 's'];

  function radical(p) {
    for (var i = 0; i < SUFIXOS.length; i++) {
      var s = SUFIXOS[i];
      if (p.length - s.length >= 4 && p.slice(-s.length) === s) return p.slice(0, -s.length);
    }
    return p;
  }

  function termos(txt) {
    var out = [];
    var brutos = semAcento(txt).split(/\s+/);
    for (var i = 0; i < brutos.length; i++) {
      var bruto = brutos[i];
      if (!bruto) continue;
      /* "e-sports" vira e-sports + esports + sports, como no índice */
      var formas = [bruto];
      if (bruto.indexOf('-') > -1) {
        formas.push(bruto.replace(/-/g, ''));
        formas = formas.concat(bruto.split('-').filter(Boolean));
      }
      for (var j = 0; j < formas.length; j++) {
        var p = formas[j];
        if (p.length < 2 || VAZIAS.indexOf(p) > -1) continue;
        out.push(radical(p));
      }
    }
    return out;
  }

  /* distância de edição até 1: cobre o erro de digitação mais comum */
  function pertinho(a, b) {
    if (a === b) return true;
    var da = a.length - b.length;
    if (da > 1 || da < -1) return false;
    var i = 0, j = 0, erros = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++erros > 1) return false;
      if (a.length > b.length) i++;
      else if (a.length < b.length) j++;
      else { i++; j++; }
    }
    return erros + (a.length - i) + (b.length - j) <= 1;
  }

  function carregarIndice() {
    if (indice) return Promise.resolve(indice);
    if (carregando) return carregando;
    carregando = fetch('busca.json')
      .then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
      .then(function (j) { indice = j; return j; });
    return carregando;
  }

  function expandir(consulta) {
    /* cada termo vale 1; os temas relacionados entram valendo bem menos,
       para ampliar o alcance sem atropelar quem digitou a palavra exata */
    var pesos = {};
    consulta.forEach(function (t) { pesos[t] = Math.max(pesos[t] || 0, 1); });
    if (!indice || !indice.rel) return pesos;
    indice.rel.forEach(function (grupo) {
      var radicais = grupo.map(radical);
      var bateu = radicais.some(function (g) {
        return consulta.some(function (t) { return g === t || g.indexOf(t) === 0 || t.indexOf(g) === 0; });
      });
      if (!bateu) return;
      radicais.forEach(function (g) { pesos[g] = Math.max(pesos[g] || 0, 0.28); });
    });
    return pesos;
  }

  function buscar(texto) {
    var consulta = termos(texto);
    if (!consulta.length) return [];
    var pesos = expandir(consulta);
    var chaves = Object.keys(pesos);

    return indice.docs.map(function (doc) {
      var nota = 0, exatos = 0;
      chaves.forEach(function (q) {
        var peso = pesos[q], melhor = 0;
        for (var tk in doc.p) {
          var v = 0;
          if (tk === q) v = doc.p[tk];
          /* prefixo só a partir de 4 letras e sem esticar demais: senão
             "mar" casaria com "marques" e bagunçaria a ordem */
          else if (q.length >= 4 && Math.abs(tk.length - q.length) <= 4 &&
                   (tk.indexOf(q) === 0 || q.indexOf(tk) === 0)) v = doc.p[tk] * 0.7;
          else if (q.length >= 5 && pertinho(tk, q)) v = doc.p[tk] * 0.45;
          if (v > melhor) melhor = v;
        }
        if (melhor) {
          nota += melhor * peso;
          if (peso === 1) exatos++;
        }
      });
      /* quem cobre mais termos da consulta sobe: evita que uma palavra
         repetida mil vezes ganhe de um resultado que casa com tudo */
      if (consulta.length > 1) nota *= 1 + 0.5 * (exatos / consulta.length);
      return { doc: doc, nota: nota, exatos: exatos };
    }).filter(function (r) {
      return r.nota > 0 && (consulta.length === 1 || r.exatos > 0 || r.nota > 18);
    }).sort(function (a, b) { return b.nota - a.nota; }).slice(0, 12);
  }

  function escapar(s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function pintar(lista, texto) {
    if (!searchResults) return;
    if (!lista.length) {
      searchResults.innerHTML = '<p class="search-vazio">Nada encontrado para <b>' +
        escapar(texto) + '</b>. Tente um tema mais amplo — cultura, eleições, economia, moda.</p>';
      return;
    }
    var html = '<p class="search-contagem">' + lista.length +
      (lista.length === 1 ? ' resultado' : ' resultados') + '</p><ul class="search-lista">';
    lista.forEach(function (r) {
      var d = r.doc;
      html += '<li class="search-item"><a href="' + escapar(d.u) + '">' +
        '<span class="search-item__tag">' + escapar(d.e || d.k) + '</span>' +
        '<span class="search-item__titulo">' + escapar(d.t) + '</span>' +
        (d.r ? '<span class="search-item__resumo">' + escapar(d.r) + '…</span>' : '') +
        (d.a ? '<span class="search-item__autor">' + escapar(d.a) + '</span>' : '') +
        '</a></li>';
    });
    searchResults.innerHTML = html + '</ul>';
  }

  function rodarBusca() {
    var texto = searchInput ? searchInput.value.trim() : '';
    if (!searchResults) return;
    if (!texto) { searchResults.innerHTML = ''; return; }
    searchResults.innerHTML = '<p class="search-contagem">Buscando…</p>';
    carregarIndice().then(function () {
      pintar(buscar(texto), texto);
    })['catch'](function () {
      searchResults.innerHTML = '<p class="search-vazio">Não consegui carregar o índice de busca. Recarregue a página e tente de novo.</p>';
    });
  }

  var adiar;
  if (searchInput) {
    searchInput.addEventListener('input', function () {
      clearTimeout(adiar);
      adiar = setTimeout(rodarBusca, 160);
    });
    searchInput.addEventListener('focus', carregarIndice);
  }
  if (searchForm) {
    searchForm.addEventListener('submit', function (e) {
      e.preventDefault();
      clearTimeout(adiar);
      rodarBusca();
    });
  }
  if (searchHint) {
    searchHint.addEventListener('click', function (e) {
      var alvo = e.target.closest('[data-busca]');
      if (!alvo || !searchInput) return;
      searchInput.value = alvo.getAttribute('data-busca');
      rodarBusca();
      searchInput.focus();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    closeSearch();
    if (mobileMenu && !mobileMenu.hidden) {
      setMenu(false);
      if (menuBtn) menuBtn.focus();
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 1080 && mobileMenu && !mobileMenu.hidden) setMenu(false);
  });

  /* ---------- Revelação ao entrar na viewport ---------- */
  var revealables = $$('.reveal');
  if (revealables.length) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      revealables.forEach(function (el) { el.classList.add('is-in'); });
    } else {
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
      revealables.forEach(function (el) { observer.observe(el); });
    }
  }

  /* ---------- Parallax discreto da reportagem especial ---------- */
  var parallaxEls = $$('[data-parallax]');
  if (parallaxEls.length && !reduceMotion && window.innerWidth > 760) {
    var ticking = false;
    var updateParallax = function () {
      parallaxEls.forEach(function (el) {
        var host = el.parentElement;
        var rect = host.getBoundingClientRect();
        if (rect.bottom < -200 || rect.top > window.innerHeight + 200) return;
        var progress = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
        el.style.transform = 'translate3d(0,' + (progress * -36).toFixed(2) + 'px,0)';
      });
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(updateParallax);
    }, { passive: true });
    updateParallax();
  }

  /* ---------- Player de áudio (maquete visual) ---------- */
  $$('[data-player]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var playing = btn.getAttribute('aria-pressed') === 'true';
      $$('[data-player]').forEach(function (other) {
        other.setAttribute('aria-pressed', 'false');
        other.closest('.player').classList.remove('is-playing');
      });
      if (!playing) {
        btn.setAttribute('aria-pressed', 'true');
        btn.closest('.player').classList.add('is-playing');
      }
    });
  });

  /* ---------- Fallback de imagem ---------- */
  $$('img').forEach(function (img) {
    img.addEventListener('error', function () {
      var frame = img.closest('.media') || img.closest('.embed__frame');
      if (frame) frame.classList.add('is-fallback');
    });
  });


  /* ---------- Links "Início": sempre voltam ao topo ---------- */
  $$('[data-home]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var single = !!document.getElementById('view-home');   // build de arquivo único
      var onHome = single
        ? !document.getElementById('view-home').hidden
        : /(^|\/)index\.html?$|\/$/.test(window.location.pathname);

      if (!onHome) return;          // em outra página, deixa o link navegar

      e.preventDefault();
      if (single && window.location.hash && window.location.hash !== '#/') {
        window.location.hash = '/';
      } else if (!single && window.location.hash) {
        history.replaceState(null, '', window.location.pathname + window.location.search);
      }
      window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      if (mobileMenu && !mobileMenu.hidden) setMenu(false);
      closeSearch();
    });
  });

  /* ---------- Carrossel ---------- */
  /* O trilho é um scroller: navegar é rolar. A posição manda em tudo — índice,
     bolinhas e contador saem do scrollLeft —, então arrastar com o dedo e
     clicar na seta passam pelo mesmo caminho e nunca saem de sincronia. */
  var suportaRolagemAnimada =
    window.CSS && CSS.supports && CSS.supports('(animation-timeline: view()) and (animation-range: entry)');

  $$('[data-carousel]').forEach(function (root) {
    var track = $('[data-carousel-track]', root);
    if (!track) return;

    var slides = $$('.carousel__slide', track);
    var total = slides.length;
    if (!total) return;

    var dots = $$('[data-carousel-go]', root);
    var elCurrent = $('[data-carousel-current]', root);
    var toggle = $('[data-carousel-toggle]', root);
    var interval = parseInt(root.getAttribute('data-interval'), 10) || 5000;

    var index = 0;
    var timer = null;
    var paused = reduceMotion;      // sem autoplay para quem pede menos movimento
    var visible = false;
    var agendado = false;

    function larguraSlide() {
      return slides[0].getBoundingClientRect().width || track.clientWidth || 1;
    }

    function indiceAtual() {
      var i = Math.round(track.scrollLeft / larguraSlide());
      return Math.max(0, Math.min(total - 1, i));
    }

    function pintar() {
      slides.forEach(function (s, i) {
        var atual = i === index;
        s.setAttribute('aria-hidden', String(!atual));
        $$('a, button', s).forEach(function (f) {
          if (atual) { f.removeAttribute('tabindex'); } else { f.setAttribute('tabindex', '-1'); }
        });
      });
      dots.forEach(function (d, i) {
        d.classList.toggle('is-active', i === index);
        if (i === index) { d.setAttribute('aria-current', 'true'); } else { d.removeAttribute('aria-current'); }
      });
      if (elCurrent) elCurrent.textContent = String(index + 1);
    }

    function aoRolar() {
      if (agendado) return;
      agendado = true;
      window.requestAnimationFrame(function () {
        agendado = false;
        var i = indiceAtual();
        if (i !== index) { index = i; pintar(); }
      });
    }
    track.addEventListener('scroll', aoRolar, { passive: true });

    function go(para, instantaneo) {
      var i = (para + total) % total;
      track.scrollTo({
        left: i * larguraSlide(),
        behavior: (instantaneo || reduceMotion) ? 'auto' : 'smooth'
      });
      index = i;
      pintar();
    }
    function next() { go(index + 1); }
    function prev() { go(index - 1); }

    function stop() { if (timer) { window.clearInterval(timer); timer = null; } }
    function start() {
      stop();
      if (paused || !visible || total < 2) return;
      timer = window.setInterval(next, interval);
    }
    function setPaused(state) {
      paused = state;
      root.classList.toggle('is-paused', paused);
      if (toggle) {
        toggle.setAttribute('aria-label', paused ? 'Retomar passagem automática' : 'Pausar passagem automática');
      }
      start();
    }

    var btnNext = $('[data-carousel-next]', root);
    var btnPrev = $('[data-carousel-prev]', root);
    if (btnNext) btnNext.addEventListener('click', function () { next(); start(); });
    if (btnPrev) btnPrev.addEventListener('click', function () { prev(); start(); });
    dots.forEach(function (d) {
      d.addEventListener('click', function () {
        go(parseInt(d.getAttribute('data-carousel-go'), 10) || 0);
        start();
      });
    });
    if (toggle) toggle.addEventListener('click', function () { setPaused(!paused); });

    // pausa enquanto o ponteiro está sobre o carrossel ou o foco está dentro dele
    root.addEventListener('mouseenter', stop);
    root.addEventListener('mouseleave', start);
    root.addEventListener('focusin', stop);
    root.addEventListener('focusout', function (e) {
      if (!root.contains(e.relatedTarget)) start();
    });
    // arrastar com o dedo é rolagem nativa; só seguramos a passagem automática
    track.addEventListener('touchstart', stop, { passive: true });
    track.addEventListener('touchend', start, { passive: true });

    // setas do teclado
    root.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); next(); start(); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); start(); }
    });

    // ao mudar a largura, o slide atual tem de continuar encaixado
    var larguraAnterior = window.innerWidth;
    window.addEventListener('resize', function () {
      if (window.innerWidth === larguraAnterior) return;
      larguraAnterior = window.innerWidth;
      go(index, true);
    });

    // só roda enquanto está na tela
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { visible = en.isIntersecting; start(); });
      }, { threshold: 0.25 }).observe(root);
    } else {
      visible = true;
    }

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { stop(); } else { start(); }
    });

    /* Navegador sem animação dirigida por rolagem: refazemos o esmaecimento
       na mão, com uma animação pausada por slide cujo tempo acompanha a
       posição. Mesma curva do CSS, para não haver duas aparências. */
    if (!suportaRolagemAnimada && !reduceMotion) {
      var figuras = $$('.carousel__figure', track);
      var animacoes = figuras.map(function (fig) {
        var a = fig.animate(
          [
            { opacity: 0, transform: 'translateX(16%)', offset: 0 },
            { opacity: 1, transform: 'none', offset: 0.42 },
            { opacity: 1, transform: 'none', offset: 0.58 },
            { opacity: 0, transform: 'translateX(-16%)', offset: 1 }
          ],
          { duration: 1000, fill: 'both', easing: 'linear' }
        );
        a.pause();
        return a;
      });
      var sincronizar = function () {
        var caixa = track.getBoundingClientRect();
        figuras.forEach(function (fig, i) {
          var r = fig.getBoundingClientRect();
          // 0 quando o slide ainda está à direita, 1 quando já saiu pela esquerda
          var progresso = (caixa.right - r.left) / (caixa.width + r.width);
          animacoes[i].currentTime = Math.max(0, Math.min(1, progresso)) * 1000;
        });
      };
      track.addEventListener('scroll', function () {
        window.requestAnimationFrame(sincronizar);
      }, { passive: true });
      window.addEventListener('resize', sincronizar);
      sincronizar();
    }

    root.classList.toggle('is-paused', paused);
    pintar();
    start();
  });

/* ---------- Vídeos externos: só carregam ao clicar ---------- */
  $$('[data-embed-start]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var frame = btn.closest('[data-embed]');
      if (!frame) return;
      var src = frame.getAttribute('data-embed');
      var titulo = frame.getAttribute('data-embed-title') || 'Vídeo';
      var ifr = document.createElement('iframe');
      ifr.src = src;
      ifr.title = titulo;
      ifr.loading = 'lazy';
      ifr.allow = 'autoplay; fullscreen';
      ifr.setAttribute('allowfullscreen', '');
      ifr.setAttribute('referrerpolicy', 'no-referrer-when-downgrade');
      frame.innerHTML = '';
      frame.appendChild(ifr);
    });
  });

  /* ---------- Ano do rodapé ---------- */
  var year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------- Barra de progresso da reportagem ---------- */
  var progress = $('#progress');
  var articleBody = $('.article-body');
  if (progress && articleBody) {
    var updateProgress = function () {
      var rect = articleBody.getBoundingClientRect();
      var total = rect.height - window.innerHeight;
      var done = total > 0 ? Math.min(Math.max(-rect.top / total, 0), 1) : (rect.top < 0 ? 1 : 0);
      progress.style.width = (done * 100).toFixed(2) + '%';
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress);
    updateProgress();
  }

  /* ---------- Compartilhamento ---------- */
  var feedback = $('#shareFeedback');
  function say(message) {
    if (!feedback) return;
    feedback.textContent = message;
    window.setTimeout(function () { feedback.textContent = ''; }, 2600);
  }

  $$('[data-share]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var type = btn.getAttribute('data-share');
      var url = window.location.href;
      var title = document.title;

      if (type === 'copy') {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(url).then(function () { say('Link copiado'); },
            function () { say('Não foi possível copiar'); });
        } else {
          say('Copie o link da barra de endereço');
        }
        return;
      }
      if (type === 'native') {
        if (navigator.share) {
          navigator.share({ title: title, url: url }).catch(function () {});
        } else {
          say('Compartilhamento indisponível neste navegador');
        }
        return;
      }
      var links = {
        whatsapp: 'https://wa.me/?text=' + encodeURIComponent(title + ' ' + url),
        x: 'https://twitter.com/intent/tweet?text=' + encodeURIComponent(title) + '&url=' + encodeURIComponent(url),
        linkedin: 'https://www.linkedin.com/sharing/share-offsite/?url=' + encodeURIComponent(url)
      };
      if (links[type]) window.open(links[type], '_blank', 'noopener');
    });
  });
})();
