(function () {
  "use strict";

  var root = document.documentElement;
  var motion = root.classList.contains("motion");
  var WA = "https://wa.me/584120344301";
  var EMAIL = "lilidigital.llc@gmail.com";

  var year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  /* ---------------------------------------------------------
     El disparo: cada .shot recibe obturador + destello
     --------------------------------------------------------- */
  var shots = Array.prototype.slice.call(document.querySelectorAll(".shot"));
  var hero = document.getElementById("inicio");

  shots.forEach(function (el) {
    el.querySelectorAll(".rise").forEach(function (r, i) { r.style.setProperty("--i", i); });
    if (!motion) { el.classList.add("is-done"); return; }
    var fx = document.createElement("div");
    fx.className = "fx";
    fx.setAttribute("aria-hidden", "true");
    fx.innerHTML = '<i class="fx__t"></i><i class="fx__b"></i><i class="fx__f"></i>';
    el.appendChild(fx);
  });

  function fire(el) {
    if (!motion || el.classList.contains("is-shot") || el.classList.contains("is-done")) return;
    el.classList.add("is-shot");
    var delay = parseFloat(getComputedStyle(el).getPropertyValue("--d")) || 0;
    var count = el.querySelectorAll(".rise").length;
    window.setTimeout(function () {
      el.classList.remove("is-shot");
      el.classList.add("is-done");
    }, delay + 1700 + count * 70);
  }

  if (motion) {
    if ("IntersectionObserver" in window) {
      var shotObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { fire(entry.target); shotObserver.unobserve(entry.target); }
        });
      }, { rootMargin: "0px 0px -16% 0px", threshold: 0 });
      shots.forEach(function (el) { if (el !== hero) shotObserver.observe(el); });
    } else {
      shots.forEach(fire);
    }
  }

  /* ---------------------------------------------------------
     Apertura tipo película
     --------------------------------------------------------- */
  var intro = document.getElementById("intro");
  var introOn = root.classList.contains("intro-on");
  var introEnded = false;
  var introTimer = null;

  function endIntro() {
    if (introEnded) return;
    introEnded = true;
    window.clearTimeout(introTimer);
    try { sessionStorage.setItem("ld-intro", "1"); } catch (e) {}
    intro.classList.add("is-ending");
    window.setTimeout(function () { if (hero) { hero.classList.add("via-intro"); fire(hero); } }, 110);
    window.setTimeout(function () {
      root.classList.remove("intro-on");
      if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
      ["pointerdown", "keydown", "wheel", "touchstart"].forEach(function (t) {
        window.removeEventListener(t, endIntro, { passive: true });
      });
    }, 950);
  }

  if (introOn && intro) {
    window.scrollTo(0, 0);
    var started = false;
    var start = function () {
      if (started) return;
      started = true;
      intro.classList.add("is-playing");
      introTimer = window.setTimeout(endIntro, 3420);
    };
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(start);
      window.setTimeout(start, 900);
    } else {
      start();
    }
    ["pointerdown", "keydown", "wheel", "touchstart"].forEach(function (t) {
      window.addEventListener(t, endIntro, { passive: true });
    });
  } else if (hero) {
    if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
    fire(hero);
  }

  /* ---------------------------------------------------------
     Cabecera: toma el color de la escena que tiene debajo
     --------------------------------------------------------- */
  var nav = document.getElementById("nav");
  var sceneN = nav ? nav.querySelector(".nav__scene-n") : null;
  var sceneT = nav ? nav.querySelector(".nav__scene-t") : null;
  var toned = Array.prototype.slice.call(document.querySelectorAll("[data-bg]"));
  var currentToned = null;
  var fab = document.querySelector(".fab");
  var menuOpen = false;

  function updateNav() {
    if (!nav) return;
    var probe = nav.offsetHeight + 2;
    var found = null;
    for (var i = 0; i < toned.length; i++) {
      var r = toned[i].getBoundingClientRect();
      if (r.top <= probe && r.bottom > probe) { found = toned[i]; break; }
    }
    if (found && found !== currentToned) {
      currentToned = found;
      nav.style.setProperty("--nav-bg", found.getAttribute("data-bg"));
      nav.setAttribute("data-tone", found.getAttribute("data-tone") || "dark");
      var holder = found.closest("[data-n]");
      if (holder && sceneN && sceneT) {
        sceneN.textContent = "Escena " + holder.getAttribute("data-n");
        sceneT.textContent = holder.getAttribute("data-scene");
      }
    }
  }

  /* Movimiento de cámara suave (parallax) */
  var depthEls = motion ? Array.prototype.slice.call(document.querySelectorAll("[data-depth]")) : [];

  function updateDepth() {
    var vh = window.innerHeight;
    var reads = depthEls.map(function (el) {
      var host = el.parentElement.closest(".scene") || el.parentElement;
      var r = host.getBoundingClientRect();
      return { el: el, visible: r.bottom > -vh * 0.2 && r.top < vh * 1.2, offset: (r.top + r.height / 2) - vh / 2 };
    });
    reads.forEach(function (d) {
      if (!d.visible) return;
      var depth = parseFloat(d.el.getAttribute("data-depth")) || 0;
      d.el.style.transform = "translate3d(0," + (d.offset * depth).toFixed(1) + "px,0)";
    });
  }

  function updateFab() {
    if (!fab || !hero) return;
    var past = window.scrollY > hero.offsetHeight * 0.7;
    fab.classList.toggle("is-visible", past && !menuOpen);
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      ticking = false;
      updateNav();
      if (depthEls.length) updateDepth();
      updateFab();
    });
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---------------------------------------------------------
     Menú
     --------------------------------------------------------- */
  var menuBtn = nav ? nav.querySelector(".nav__menu") : null;
  var menu = document.getElementById("menu");

  function setMenu(open) {
    if (!menu || !menuBtn) return;
    menuOpen = open;
    menu.hidden = !open;
    menu.classList.toggle("is-open", open);
    nav.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.textContent = open ? "Cerrar" : "Menú";
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      var first = menu.querySelector("a");
      if (first) first.focus({ preventScroll: true });
    }
    updateFab();
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () { setMenu(!menuOpen); });
    menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menuOpen) { setMenu(false); menuBtn.focus(); }
    });
  }

  /* ---------------------------------------------------------
     Formulario: arma el mensaje y lo abre en WhatsApp o en el correo
     --------------------------------------------------------- */
  var form = document.getElementById("contact-form");
  if (form) {
    var errorBox = document.getElementById("form-error");
    var lastVia = "whatsapp";
    form.querySelectorAll("button[type=submit]").forEach(function (b) {
      b.addEventListener("click", function () { lastVia = b.getAttribute("data-via") || "whatsapp"; });
    });
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var via = (e.submitter && e.submitter.getAttribute("data-via")) || lastVia;
      var nombre = form.nombre.value.trim();
      var negocio = form.negocio.value.trim();
      var interes = form.interes.value;
      var mensaje = form.mensaje.value.trim();

      var ok = true;
      [["nombre", nombre], ["mensaje", mensaje]].forEach(function (pair) {
        var input = form[pair[0]];
        var bad = !pair[1];
        input.closest(".field").classList.toggle("is-invalid", bad);
        input.setAttribute("aria-invalid", String(bad));
        if (bad) ok = false;
      });
      errorBox.hidden = ok;
      if (!ok) { (nombre ? form.mensaje : form.nombre).focus(); return; }

      var text = [
        "Hola Lili Digital, soy " + nombre + (negocio ? " de " + negocio : "") + ".",
        "Me interesa: " + interes + ".",
        "",
        mensaje
      ].join("\n");

      if (via === "email") {
        window.location.href = "mailto:" + EMAIL +
          "?subject=" + encodeURIComponent("Consulta desde la web: " + interes) +
          "&body=" + encodeURIComponent(text);
      } else {
        var url = WA + "?text=" + encodeURIComponent(text);
        var w = window.open(url, "_blank");
        if (w) { try { w.opener = null; } catch (err) {} } else { window.location.href = url; }
      }
    });
    form.addEventListener("input", function (e) {
      var field = e.target.closest(".field");
      if (field && e.target.value.trim()) {
        field.classList.remove("is-invalid");
        e.target.removeAttribute("aria-invalid");
      }
    });
  }
})();
