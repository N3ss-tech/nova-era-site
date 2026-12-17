/*
 * Nova Era — comportamento da página inicial.
 * JavaScript puro. O conteúdo essencial funciona sem este arquivo.
 */
(function () {
  "use strict";

  var root = document.documentElement;
  root.classList.remove("no-js");
  root.classList.add("js");

  var motionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false };

  var config = window.NOVA_ERA_CONFIG || {};
  var serverConfig = config.server || {};
  var discordConfig = config.discord || {};
  var storeConfig = config.store || {};

  function $(selector, context) {
    return (context || document).querySelector(selector);
  }

  function $$(selector, context) {
    return Array.prototype.slice.call((context || document).querySelectorAll(selector));
  }

  function text(value, maxLength) {
    if (typeof value !== "string") return "";
    var clean = value.trim();
    return typeof maxLength === "number" ? clean.slice(0, maxLength) : clean;
  }

  function prefersReducedMotion() {
    return Boolean(motionQuery.matches);
  }

  function make(tag, className, content) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof content === "string") node.textContent = content;
    return node;
  }

  function safeHttpsUrl(value, allowedHosts) {
    var raw = text(value, 500);
    if (!raw) return "";
    try {
      var url = new URL(raw);
      if (url.protocol !== "https:") return "";
      if (allowedHosts && allowedHosts.indexOf(url.hostname.toLowerCase()) === -1) return "";
      return url.href;
    } catch (error) {
      return "";
    }
  }

  function setExternalLink(anchor, url) {
    if (!anchor || !url) return;
    anchor.href = url;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    anchor.hidden = false;
  }

  /* ------------------------------------------------------------------------
     Toast
     ------------------------------------------------------------------------ */

  var toastElement = $("[data-toast]");
  var toastTimer = 0;

  function notify(message) {
    if (!toastElement) return;
    toastElement.textContent = message;
    toastElement.classList.add("is-visible");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toastElement.classList.remove("is-visible");
    }, 3600);
  }

  /* ------------------------------------------------------------------------
     Navegação, menu móvel e seção ativa
     ------------------------------------------------------------------------ */

  function initNavigation() {
    var header = $("[data-header]");
    var toggle = $("[data-nav-toggle]");
    var nav = $("[data-nav]");
    var backdrop = $("[data-nav-backdrop]");
    var desktop = window.matchMedia("(min-width: 981px)");
    var isOpen = false;
    var closeTimer = 0;

    function focusableItems() {
      return $$("a[href], button:not([disabled])", header).filter(function (item) {
        return !item.hidden && item.offsetParent !== null;
      });
    }

    function openMenu() {
      if (!nav || !toggle || !backdrop) return;
      window.clearTimeout(closeTimer);
      isOpen = true;
      backdrop.hidden = false;
      window.requestAnimationFrame(function () {
        backdrop.classList.add("is-visible");
      });
      nav.classList.add("is-open");
      document.body.classList.add("nav-open");
      toggle.setAttribute("aria-expanded", "true");
      toggle.setAttribute("aria-label", "Fechar menu");
      var firstLink = $("a[href]", nav);
      if (firstLink) firstLink.focus();
    }

    function closeMenu(restoreFocus) {
      if (!nav || !toggle || !backdrop || !isOpen) return;
      isOpen = false;
      nav.classList.remove("is-open");
      document.body.classList.remove("nav-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Abrir menu");
      backdrop.classList.remove("is-visible");
      closeTimer = window.setTimeout(function () {
        backdrop.hidden = true;
      }, prefersReducedMotion() ? 0 : 260);
      if (restoreFocus) toggle.focus();
    }

    if (toggle && nav) {
      toggle.addEventListener("click", function () {
        if (isOpen) closeMenu(false);
        else openMenu();
      });

      nav.addEventListener("click", function (event) {
        if (event.target.closest("a")) closeMenu(false);
      });

      if (backdrop) {
        backdrop.addEventListener("click", function () {
          closeMenu(true);
        });
      }

      document.addEventListener("keydown", function (event) {
        if (!isOpen) return;
        if (event.key === "Escape") {
          event.preventDefault();
          closeMenu(true);
          return;
        }
        if (event.key !== "Tab") return;

        var items = focusableItems();
        if (!items.length) return;
        var first = items[0];
        var last = items[items.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      });

      var onBreakpointChange = function (event) {
        if (event.matches) closeMenu(false);
      };
      if (desktop.addEventListener) desktop.addEventListener("change", onBreakpointChange);
      else if (desktop.addListener) desktop.addListener(onBreakpointChange);
    }

    if (header) {
      var updateHeader = function () {
        header.classList.toggle("is-scrolled", window.scrollY > 24);
      };
      window.addEventListener("scroll", updateHeader, { passive: true });
      updateHeader();
    }

    var links = $$("[data-nav-link]");
    var linkById = {};
    var sections = [];

    links.forEach(function (link) {
      var href = link.getAttribute("href") || "";
      var id = href.charAt(0) === "#" ? href.slice(1) : "";
      var section = id ? document.getElementById(id) : null;
      if (section) {
        linkById[id] = link;
        sections.push(section);
      }
    });

    function setActive(id) {
      links.forEach(function (link) {
        var active = linkById[id] === link;
        link.classList.toggle("is-active", active);
        if (active) link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      });
    }

    if ("IntersectionObserver" in window && sections.length) {
      var visible = {};
      var observer = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) visible[entry.target.id] = true;
            else delete visible[entry.target.id];
          });
          for (var index = 0; index < sections.length; index += 1) {
            if (visible[sections[index].id]) {
              setActive(sections[index].id);
              return;
            }
          }
        },
        { rootMargin: "-42% 0px -52% 0px", threshold: 0 }
      );
      sections.forEach(function (section) {
        observer.observe(section);
      });
    }
  }

  /* ------------------------------------------------------------------------
     Servidor: IP, cópia, status e jogadores
     ------------------------------------------------------------------------ */

  var serverState = {
    label: "Em preparação",
    tone: "pending",
    hint: "O portal ainda está sendo configurado.",
    ip: "",
    version: "A definir",
    playersText: "—",
    playersHint: "Aguardando os dados oficiais do servidor."
  };

  function formatIp(ip, port) {
    if (!ip) return "";
    return port ? ip + ":" + port : ip;
  }

  function applyServerState(state) {
    serverState = state;

    $$("[data-status-label]").forEach(function (node) {
      node.textContent = state.label;
    });

    var titles = {
      pending: ["Seu lugar está", "sendo preparado."],
      online: ["O portal está", "aberto."],
      offline: ["O portal está", "em manutenção."]
    };
    var title = titles[state.tone] || titles.pending;
    $$("[data-status-title-top]").forEach(function (node) {
      node.textContent = title[0];
    });
    $$("[data-status-title-bottom]").forEach(function (node) {
      node.textContent = title[1];
    });

    $$("[data-status-dot]").forEach(function (dot) {
      dot.classList.toggle("is-online", state.tone === "online");
      dot.classList.toggle("is-offline", state.tone === "offline");
    });

    $$("[data-status-hint]").forEach(function (node) {
      node.textContent = state.hint;
    });

    $$("[data-status-ip]").forEach(function (node) {
      node.textContent = state.ip || "Em breve";
      node.classList.toggle("is-compact", Boolean(state.ip && state.ip.length > 16));
    });

    $$("[data-server-footer]").forEach(function (node) {
      node.textContent = state.ip ? "Endereço: " + state.ip : "Endereço do servidor — em breve";
    });

    $$("[data-status-ip-hint]").forEach(function (node) {
      node.textContent = state.ip
        ? "Este é o endereço oficial do servidor."
        : "O endereço oficial será divulgado aqui.";
    });

    $$("[data-status-meta]").forEach(function (node) {
      node.textContent = state.ip || "Endereço oficial em breve";
    });

    $$("[data-status-version]").forEach(function (node) {
      node.textContent = state.version || "A definir";
    });

    $$("[data-status-players]").forEach(function (node) {
      node.textContent = state.playersText;
    });

    $$("[data-status-players-hint]").forEach(function (node) {
      node.textContent = state.playersHint;
    });

    $$("[data-copy-ip]").forEach(function (button) {
      button.hidden = !state.ip;
    });
  }

  function copyText(value) {
    if (!value) return Promise.resolve(false);

    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(value).then(
        function () { return true; },
        function () { return legacyCopy(value); }
      );
    }
    return Promise.resolve(legacyCopy(value));
  }

  function legacyCopy(value) {
    var area = document.createElement("textarea");
    area.value = value;
    area.setAttribute("readonly", "");
    area.setAttribute("aria-hidden", "true");
    area.className = "sr-only";
    document.body.appendChild(area);
    area.select();
    var copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }
    area.remove();
    return copied;
  }

  function copyServerIp() {
    if (!serverState.ip) {
      notify("O endereço oficial do servidor ainda não foi divulgado.");
      return;
    }
    copyText(serverState.ip).then(function (copied) {
      if (copied) notify("Endereço copiado: " + serverState.ip);
      else notify("Endereço do servidor: " + serverState.ip);
    });
  }

  function initServer() {
    var configuredIp = formatIp(text(serverConfig.ip, 253), text(serverConfig.port, 10));
    var configuredVersion = text(serverConfig.version, 60);
    var endpoint = text(serverConfig.statusEndpoint, 300);

    var base = {
      label: "Em preparação",
      tone: "pending",
      hint: "O portal ainda está sendo configurado.",
      ip: configuredIp,
      version: configuredVersion || "A definir",
      playersText: "—",
      playersHint: "Aguardando os dados oficiais do servidor."
    };

    if (configuredIp) {
      base.hint = "O endereço oficial já está disponível. O status ao vivo será exibido assim que a fonte for conectada.";
    }

    applyServerState(base);

    function enterServer() {
      if (serverState.ip) {
        copyServerIp();
      } else {
        var target = document.getElementById("servidor");
        if (target) {
          target.scrollIntoView({
            behavior: prefersReducedMotion() ? "auto" : "smooth",
            block: "start"
          });
        }
        notify("O endereço oficial do servidor ainda não foi divulgado. Ele será publicado aqui.");
      }
    }

    $$('[data-action="enter"]').forEach(function (button) {
      button.addEventListener("click", function (event) {
        if (button.tagName === "A") event.preventDefault();
        enterServer();
      });
    });

    $$("[data-copy-ip]").forEach(function (button) {
      button.addEventListener("click", copyServerIp);
    });

    if (!endpoint || typeof fetch !== "function") return;

    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timeout = window.setTimeout(function () {
      if (controller) controller.abort();
    }, 5000);

    fetch(endpoint, {
      method: "GET",
      headers: { accept: "application/json" },
      credentials: "same-origin",
      signal: controller ? controller.signal : undefined
    })
      .then(function (response) {
        if (!response.ok) throw new Error("status_unavailable");
        return response.json();
      })
      .then(function (data) {
        window.clearTimeout(timeout);
        if (!data || data.configured !== true) return;

        var ip = text(data.ip, 253) || configuredIp;
        var version = text(data.version, 60) || configuredVersion || "A definir";
        var online = typeof data.online === "boolean" ? data.online : null;
        var players = typeof data.players === "number" && isFinite(data.players) ? Math.max(0, Math.floor(data.players)) : null;
        var maxPlayers = typeof data.maxPlayers === "number" && isFinite(data.maxPlayers) ? Math.max(0, Math.floor(data.maxPlayers)) : null;

        var next = {
          label: base.label,
          tone: base.tone,
          hint: base.hint,
          ip: ip,
          version: version,
          playersText: base.playersText,
          playersHint: base.playersHint
        };

        if (online === true) {
          next.label = "Online";
          next.tone = "online";
          next.hint = "O servidor está no ar.";
        } else if (online === false) {
          next.label = "Offline";
          next.tone = "offline";
          next.hint = "O servidor está temporariamente fora do ar.";
        }

        if (online !== null) {
          if (players !== null) {
            next.playersText = players + (maxPlayers !== null ? " / " + maxPlayers : "");
            next.playersHint = maxPlayers !== null
              ? "Jogadores conectados agora e capacidade do servidor."
              : "Jogadores conectados agora.";
          } else {
            next.playersText = online ? "—" : "0";
            next.playersHint = online
              ? "O servidor está online, mas a contagem de jogadores não está disponível."
              : "Nenhum jogador conectado enquanto o servidor está fora do ar.";
          }
        }

        applyServerState(next);
      })
      .catch(function () {
        window.clearTimeout(timeout);
        // Mantém o estado pendente ou configurado. Nunca inventa status ou jogadores.
      });
  }

  /* ------------------------------------------------------------------------
     Integrações preparadas: Discord, loja, modos e eventos
     ------------------------------------------------------------------------ */

  function initDiscord() {
    var url = safeHttpsUrl(discordConfig.url, ["discord.gg", "discord.com", "www.discord.com"]);
    if (!url) return;

    $$("[data-discord-link]").forEach(function (anchor) {
      setExternalLink(anchor, url);
    });
    $$("[data-discord-pending]").forEach(function (node) {
      node.hidden = true;
    });
    $$("[data-discord-pending-footer]").forEach(function (node) {
      node.hidden = true;
    });
    $$("[data-discord-link-footer]").forEach(function (anchor) {
      setExternalLink(anchor, url);
    });

    var note = $("[data-discord-note]");
    if (note) note.textContent = "O convite oficial está disponível. Nos vemos por lá.";
    var status = $("[data-community-status-text]");
    if (status) status.textContent = "Convite oficial disponível";
  }

  function productCard(product) {
    var card = make("article", "product-card");
    var meta = make("div", "product-card__meta");
    meta.appendChild(make("span", "", text(product.category, 40) || "Produto oficial"));
    if (text(product.badge, 30)) meta.appendChild(make("span", "", text(product.badge, 30)));
    card.appendChild(meta);

    card.appendChild(make("h3", "product-card__name", text(product.name, 90)));
    if (text(product.price, 40)) card.appendChild(make("p", "product-card__price", text(product.price, 40)));
    if (text(product.description, 280)) card.appendChild(make("p", "product-card__text", text(product.description, 280)));

    var url = safeHttpsUrl(product.url);
    if (url) {
      var link = make("a", "button button--gold button--compact");
      link.href = url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.appendChild(make("span", "", "Ver na loja"));
      card.appendChild(link);
    } else {
      var pending = make("span", "button button--disabled button--compact");
      pending.setAttribute("aria-disabled", "true");
      pending.appendChild(make("span", "", "Em breve"));
      card.appendChild(pending);
    }
    return card;
  }

  function initStore() {
    var products = Array.isArray(storeConfig.products)
      ? storeConfig.products.filter(function (item) { return item && text(item.name); })
      : [];
    var storeUrl = safeHttpsUrl(storeConfig.url);
    var status = $("[data-store-status]");
    var empty = $("[data-store-empty]");
    var grid = $("[data-products-list]");
    var link = $("[data-store-link]");
    var pending = $("[data-store-pending]");

    if (storeUrl) {
      setExternalLink(link, storeUrl);
      if (link) link.hidden = false;
      if (pending) pending.hidden = true;
      if (status) status.textContent = "Loja disponível";
      var footerStore = $("[data-store-footer]");
      if (footerStore) footerStore.textContent = "Loja CraftingStore — disponível";
    }

    if (!products.length || !grid) return;

    grid.textContent = "";
    products.forEach(function (product) {
      grid.appendChild(productCard(product));
    });

    grid.hidden = false;
    if (empty) empty.hidden = true;
    if (status) status.textContent = "Catálogo oficial";
  }

  function initModes() {
    var modes = Array.isArray(config.modes)
      ? config.modes.filter(function (item) { return item && text(item.name); })
      : [];
    var list = $("[data-modes-list]");
    var empty = $("[data-modes-empty]");
    var caption = $(".modes__caption");
    if (!modes.length || !list) return;

    list.textContent = "";
    modes.forEach(function (mode, index) {
      var item = make("li", "mode-card");
      item.appendChild(make("span", "mode-card__index", String(index + 1).padStart(2, "0")));
      item.appendChild(make("h3", "mode-card__name", text(mode.name, 80)));
      var description = text(mode.description, 300) || text(mode.tagline, 160);
      if (description) item.appendChild(make("p", "mode-card__text", description));
      list.appendChild(item);
    });

    list.hidden = false;
    if (empty) empty.hidden = true;
    if (caption) caption.textContent = "Modos disponíveis na Nova Era";
    var note = $("[data-modes-note]");
    if (note) note.textContent = "Escolha o seu caminho e prepare-se para jogar.";
  }

  function formatEventDate(event) {
    var raw = text(event.date, 60);
    if (!raw) return text(event.dateLabel, 60) || "Data em breve";
    var date = new Date(raw);
    if (isNaN(date.getTime())) return text(event.dateLabel, 60) || "Data em breve";

    try {
      return new Intl.DateTimeFormat("pt-BR", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "America/Sao_Paulo"
      }).format(date).replace(".", "");
    } catch (error) {
      return text(event.dateLabel, 60) || "Data em breve";
    }
  }

  function initEvents() {
    var events = Array.isArray(config.events)
      ? config.events.filter(function (item) { return item && text(item.title); })
      : [];
    var list = $("[data-events-list]");
    var empty = $("[data-events-empty]");
    if (!events.length || !list) return;

    list.textContent = "";
    events.forEach(function (event) {
      var card = make("article", "event-card");
      var meta = make("div", "event-card__meta");
      meta.appendChild(make("time", "", formatEventDate(event)));
      if (text(event.tag, 40)) meta.appendChild(make("span", "", text(event.tag, 40)));
      card.appendChild(meta);

      card.appendChild(make("h3", "event-card__title", text(event.title, 100)));
      if (text(event.description, 360)) card.appendChild(make("p", "event-card__text", text(event.description, 360)));

      var url = safeHttpsUrl(event.link);
      if (url) {
        var link = make("a", "button button--ghost button--compact event-card__link");
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.appendChild(make("span", "", "Ver detalhes"));
        card.appendChild(link);
      }
      list.appendChild(card);
    });

    list.hidden = false;
    if (empty) empty.hidden = true;
  }

  /* ------------------------------------------------------------------------
     Movimento: GSAP + ScrollTrigger, sempre opcional
     ------------------------------------------------------------------------ */

  function initMotion() {
    var gsap = window.gsap;
    var ScrollTrigger = window.ScrollTrigger;
    if (!gsap || !ScrollTrigger) return;

    try {
      gsap.registerPlugin(ScrollTrigger);

      var media = gsap.matchMedia();
      media.add(
        {
          reduce: "(prefers-reduced-motion: reduce)",
          allow: "(prefers-reduced-motion: no-preference)"
        },
        function (context) {
          if (context.conditions.reduce) return;

          var heroItems = $$("[data-hero]");
          var heroLines = $$('[data-hero="title-line"]');
          var reveals = $$(".reveal");
          var timeline = gsap.timeline({ defaults: { ease: "power3.out" }, delay: 0.08 });

          gsap.set(heroItems, { autoAlpha: 0, y: 24 });
          gsap.set(heroLines, { yPercent: 108, autoAlpha: 1, y: 0 });

          timeline
            .to('[data-hero="kicker"]', { autoAlpha: 1, y: 0, duration: 0.6 }, 0)
            .from(".hero__scene", { autoAlpha: 0, scale: 0.965, duration: 1.2, ease: "power3.out" }, 0.08)
            .to(heroLines, { yPercent: 0, duration: 1, stagger: 0.1 }, 0.14)
            .to('[data-hero="lead"]', { autoAlpha: 1, y: 0, duration: 0.7 }, 0.5)
            .to('[data-hero="actions"]', { autoAlpha: 1, y: 0, duration: 0.7 }, 0.62)
            .to('[data-hero="meta"]', { autoAlpha: 1, y: 0, duration: 0.7 }, 0.74);

          // Usa opacity (não autoAlpha) para manter o conteúdo na árvore de acessibilidade.
          gsap.set(reveals, { opacity: 0, y: 30 });
          ScrollTrigger.batch(reveals, {
            start: "top 88%",
            once: true,
            onEnter: function (batch) {
              gsap.to(batch, {
                opacity: 1,
                y: 0,
                duration: 0.85,
                ease: "power3.out",
                stagger: 0.08,
                overwrite: true
              });
            }
          });

          if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(function () {
              ScrollTrigger.refresh();
            });
          }
        }
      );
    } catch (error) {
      if (gsap) {
        try {
          gsap.set(".reveal, [data-hero], .hero__scene", { clearProps: "all" });
        } catch (clearError) {
          // Sem GSAP funcional: o CSS mantém todo o conteúdo visível.
        }
      }
    }
  }

  /* ------------------------------------------------------------------------
     Portal 3D: Three.js 0.187.0 com fallback SVG
     ------------------------------------------------------------------------ */

  function initPortal() {
    var wrapper = $("[data-portal]");
    var canvas = $("[data-portal-canvas]");
    if (!wrapper || !canvas) return;

    var controller = null;
    var loading = false;

    function stop() {
      if (controller) {
        controller.destroy();
        controller = null;
      }
      wrapper.classList.remove("has-webgl");
    }

    function start() {
      if (prefersReducedMotion() || loading || controller) return;
      loading = true;

      import("./scene/portal-scene.js")
        .then(function (module) {
          loading = false;
          if (prefersReducedMotion() || controller) return;
          controller = module.createPortalScene({
            canvas: canvas,
            container: wrapper,
            onReady: function () {
              wrapper.classList.add("has-webgl");
            }
          });
        })
        .catch(function () {
          loading = false;
          wrapper.classList.remove("has-webgl");
        });
    }

    start();

    var onChange = function () {
      if (motionQuery.matches) stop();
      else start();
    };

    if (motionQuery.addEventListener) motionQuery.addEventListener("change", onChange);
    else if (motionQuery.addListener) motionQuery.addListener(onChange);
  }

  /* ------------------------------------------------------------------------
     Inicialização
     ------------------------------------------------------------------------ */

  initNavigation();
  initServer();
  initDiscord();
  initStore();
  initModes();
  initEvents();
  initPortal();
  initMotion();

  // Utilitário exposto apenas para testes locais de estado da interface.
  window.NovaEra = {
    applyServerState: applyServerState,
    notify: notify
  };
})();
