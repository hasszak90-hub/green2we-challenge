/* ==========================================================================
   Green 2we Challenge — scripts partagés
   Chargé par index.html, interventions.html et secteurs.html (defer).
   Contient : reveal, menu mobile, retour en haut, carrousel du hero.
   ========================================================================== */

/* --- 1. Reveal au scroll --------------------------------------------------- */
(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var revealables = Array.prototype.slice.call(
    document.querySelectorAll('.reveal, [data-stagger]')
  );

  function revealAll() {
    revealables.forEach(function (element) {
      element.classList.add('is-visible');
    });
  }

  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealAll();
  } else {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) {
          return;
        }
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0, rootMargin: '0px 0px 120px 0px' });

    revealables.forEach(function (element) {
      observer.observe(element);
    });
  }

  root.classList.add('js');
})();

/* --- 2. Menu mobile (burger + tiroir) ------------------------------------- */
(function () {
  var burger = document.getElementById('burger');
  var menu = document.getElementById('mobile-menu');
  var overlay = document.getElementById('mobile-overlay');
  var closeBtn = document.getElementById('mobile-close');

  if (!burger || !menu || !overlay) {
    return;
  }

  function openMenu() {
    menu.classList.remove('is-closing');
    overlay.classList.remove('is-closing');
    menu.classList.add('is-open');
    overlay.classList.add('is-open');
    menu.removeAttribute('inert');
    menu.setAttribute('aria-hidden', 'false');
    burger.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
    if (closeBtn) {
      closeBtn.focus();
    }
  }

  function closeMenu(options) {
    if (!menu.classList.contains('is-open')) {
      return;
    }
    var restoreFocus = !options || options.restoreFocus !== false;
    menu.classList.remove('is-open');
    overlay.classList.remove('is-open');
    menu.setAttribute('inert', '');
    menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    if (restoreFocus) {
      burger.focus();
    }
  }

  burger.addEventListener('click', openMenu);
  overlay.addEventListener('click', closeMenu);
  if (closeBtn) {
    closeBtn.addEventListener('click', closeMenu);
  }

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape') {
      closeMenu();
    }
  });

  function normalizePath(path) {
    return path
      .replace(/\/index\.html$/, '/')
      .replace(/\.html$/, '')
      .replace(/\/+$/, '') || '/';
  }

  function scrollToHash(targetUrl) {
    var target = document.getElementById(targetUrl.hash.slice(1));
    if (!target) {
      return;
    }
    if (window.location.hash !== targetUrl.hash) {
      window.location.hash = targetUrl.hash;
      return;
    }
    // Même hash déjà présent : le navigateur ne bouge pas. On force le saut,
    // en respectant le scroll-padding global et le scroll-margin de la cible.
    window.requestAnimationFrame(function () {
      var rootStyle = window.getComputedStyle(document.documentElement);
      var targetStyle = window.getComputedStyle(target);
      var offset = parseFloat(rootStyle.scrollPaddingTop) || 0;
      var margin = parseFloat(targetStyle.scrollMarginTop) || 0;
      var top = target.getBoundingClientRect().top + window.scrollY - offset - margin;
      window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
    });
  }

  menu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', function (event) {
      // Fermeture immédiate : la navigation/le scroll ne doit pas se superposer
      // à l'animation du tiroir, et on ne remet pas le focus sur le burger.
      menu.classList.add('is-closing');
      overlay.classList.add('is-closing');
      closeMenu({ restoreFocus: false });

      var targetUrl = new URL(link.href, window.location.href);
      var plainClick = (event.button === 0 || event.button === undefined) &&
        !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey &&
        (!link.target || link.target === '_self');
      var sameDocument = plainClick &&
        targetUrl.origin === window.location.origin &&
        normalizePath(targetUrl.pathname) === normalizePath(window.location.pathname) &&
        targetUrl.hash.length > 1;

      // Lien vers une ancre de la page courante : pas de rechargement, saut direct.
      if (sameDocument && document.getElementById(targetUrl.hash.slice(1))) {
        event.preventDefault();
        document.documentElement.classList.add('is-jumping');
        scrollToHash(targetUrl);
      }

      window.setTimeout(function () {
        menu.classList.remove('is-closing');
        overlay.classList.remove('is-closing');
        document.documentElement.classList.remove('is-jumping');
      }, 350);
    });
  });

  var accordions = Array.prototype.slice.call(
    document.querySelectorAll('.mobile-accordion')
  );

  accordions.forEach(function (accordion) {
    var toggle = accordion.querySelector('.mobile-accordion__btn');
    if (!toggle) {
      return;
    }

    toggle.addEventListener('click', function () {
      var wasOpen = accordion.classList.contains('is-active');

      // Un seul accordéon ouvert : on ferme les autres
      accordions.forEach(function (other) {
        if (other === accordion) {
          return;
        }
        other.classList.remove('is-active');
        var otherToggle = other.querySelector('.mobile-accordion__btn');
        if (otherToggle) {
          otherToggle.setAttribute('aria-expanded', 'false');
        }
      });

      accordion.classList.toggle('is-active', !wasOpen);
      toggle.setAttribute('aria-expanded', wasOpen ? 'false' : 'true');
    });
  });

  var desktop = window.matchMedia('(min-width: 981px)');
  if (desktop.addEventListener) {
    desktop.addEventListener('change', function (event) {
      if (event.matches) {
        closeMenu();
      }
    });
  }
})();

/* --- 3. Bouton retour en haut --------------------------------------------- */
document.addEventListener('DOMContentLoaded', function () {
  var backToTopBtn = document.getElementById('backToTop');
  if (!backToTopBtn) {
    return;
  }

  function toggleBackToTop() {
    var scrollPos = window.scrollY || window.pageYOffset || document.documentElement.scrollTop;
    if (scrollPos > 150) {
      backToTopBtn.classList.add('is-visible');
    } else {
      backToTopBtn.classList.remove('is-visible');
    }
  }

  toggleBackToTop();
  setTimeout(toggleBackToTop, 100);
  setTimeout(toggleBackToTop, 300);
  setTimeout(toggleBackToTop, 800);

  window.addEventListener('scroll', toggleBackToTop, { passive: true });
  window.addEventListener('resize', toggleBackToTop, { passive: true });

  backToTopBtn.addEventListener('click', function (event) {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

/* --- 5. Fallback des images distantes (remplace l'attribut onerror) -------- */
document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('.service-card__media img').forEach(function (img) {
    function hideBrokenImage() {
      img.remove();
    }
    if (img.complete && img.naturalWidth === 0) {
      hideBrokenImage();
      return;
    }
    img.addEventListener('error', hideBrokenImage);
  });
});


/* --- 6. Carrousel du hero (fondu enchaîné automatique) -------------------- */
(function () {
  // Scénario B : carrousel d'arrière-plan (.hero__bg-carousel).
  // Le sélecteur d'origine reste en secours pour pouvoir revenir en arrière.
  var carousel = document.querySelector('.hero__bg-carousel') ||
                 document.querySelector('.hero__carousel');
  if (!carousel) {
    return;
  }

  var images = carousel.querySelectorAll('.hero__bg-img, .hero__carousel-img');
  if (images.length < 2) {
    return;
  }

  // Chargement différé : seule la première diapositive pèse sur l'affichage
  // initial ; les suivantes arrivent une fois la page entièrement chargée.
  function loadDeferred() {
    images.forEach(function (img) {
      var src = img.getAttribute('data-src');
      if (src) {
        img.removeAttribute('data-src');
        img.src = src;
      }
    });
  }

  if (document.readyState === 'complete') {
    loadDeferred();
  } else {
    window.addEventListener('load', loadDeferred);
  }

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var index = 0;
  var timer = null;

  function show(next) {
    images.forEach(function (img, i) {
      img.classList.toggle('is-active', i === next);
    });
  }

  function start() {
    stop();
    timer = window.setInterval(function () {
      index = (index + 1) % images.length;
      show(index);
    }, 5000);
  }

  function stop() {
    if (timer !== null) {
      window.clearInterval(timer);
      timer = null;
    }
  }

  // Mouvement réduit : la première image reste affichée, pas de défilement.
  if (reduceMotion.matches) {
    show(0);
    return;
  }

  show(0);
  start();

  var onMotionChange = function (event) {
    if (event.matches) {
      stop();
      show(0);
    } else {
      start();
    }
  };

  if (typeof reduceMotion.addEventListener === 'function') {
    reduceMotion.addEventListener('change', onMotionChange);
  } else if (typeof reduceMotion.addListener === 'function') {
    reduceMotion.addListener(onMotionChange);
  }

  // Pause lorsque l'onglet n'est pas visible (économie de ressources).
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) {
      stop();
    } else if (!reduceMotion.matches) {
      start();
    }
  });
})();


/* --- 7. Sélecteur de langue : fermeture automatique ----------------------- */
(function () {
  var pickers = document.querySelectorAll('.lang-picker');
  if (!pickers.length) {
    return;
  }

  // Sur un pointeur fin (souris/trackpad), on ferme dès que le curseur sort.
  var canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  pickers.forEach(function (picker) {
    if (canHover) {
      var closeTimer = null;

      picker.addEventListener('mouseenter', function () {
        if (closeTimer !== null) {
          window.clearTimeout(closeTimer);
          closeTimer = null;
        }
      });

      picker.addEventListener('mouseleave', function () {
        closeTimer = window.setTimeout(function () {
          closeTimer = null;
          if (picker.open) {
            picker.open = false;
          }
        }, 250);
      });
    }

    // Fermeture au clic en dehors du sélecteur
    document.addEventListener('click', function (event) {
      if (picker.open && !picker.contains(event.target)) {
        picker.open = false;
      }
    });

    // Fermeture avec la touche Échap (focus rendu au déclencheur)
    picker.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && picker.open) {
        picker.open = false;
        var summary = picker.querySelector('summary');
        if (summary) {
          summary.focus();
        }
      }
    });
  });
})();

/* --- 8. Sommaire mobile Interventions : sélecteur de domaine ---------------- */
(function () {
  var root = document.querySelector('.interventions-nav');
  if (!root) {
    return;
  }

  var toggle = root.querySelector('.interventions-nav__toggle');
  var panel = root.querySelector('nav');
  var list = root.querySelector('.interventions-nav__list');
  var current = root.querySelector('.interventions-nav__toggle-current');
  if (!toggle || !panel || !list) {
    return;
  }

  var links = Array.prototype.slice.call(
    list.querySelectorAll('a[href]')
  );
  if (!links.length) {
    return;
  }

  var sections = Array.prototype.slice.call(
    document.querySelectorAll('.interventions-content .domain[id]')
  );

  function setOpen(open) {
    root.classList.toggle('is-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function activate(id) {
    var active = null;
    links.forEach(function (link) {
      var isActive = link.getAttribute('href') === '#' + id ||
        link.getAttribute('data-domain') === id;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'location');
        active = link;
      } else {
        link.removeAttribute('aria-current');
      }
    });
    if (active && current) {
      current.textContent = active.textContent.trim();
    }
  }

  function activateFromHash() {
    if (window.location.hash) {
      activate(window.location.hash.slice(1));
    }
  }

  function updateFromScroll() {
    if (!sections.length) {
      return;
    }
    var activeSection = sections[0];
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= 160) {
        activeSection = section;
      }
    });
    activate(activeSection.id);
  }

  toggle.addEventListener('click', function () {
    setOpen(!root.classList.contains('is-open'));
  });

  panel.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest || !target.closest('a')) {
      return;
    }
    setOpen(false);
  });

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) {
      return;
    }
    var link = target.closest('a[href^="#domaine-"]');
    if (link) {
      activate(link.getAttribute('href').slice(1));
    }
    if (root.classList.contains('is-open') && !root.contains(target)) {
      setOpen(false);
    }
  });

  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape' || !root.classList.contains('is-open')) {
      return;
    }
    setOpen(false);
    toggle.focus();
  });

  window.addEventListener('hashchange', function () {
    setOpen(false);
    activateFromHash();
  });

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) {
      return;
    }
    ticking = true;
    window.requestAnimationFrame(function () {
      updateFromScroll();
      ticking = false;
    });
  }, { passive: true });

  function init() {
    activateFromHash();
    updateFromScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

/* --- 9. Scroll fluide : uniquement après une interaction utilisateur --------- */
(function () {
  function enableSmooth() {
    document.documentElement.classList.add('is-smooth');
    window.removeEventListener('pointerdown', enableSmooth);
    window.removeEventListener('touchstart', enableSmooth);
    window.removeEventListener('keydown', enableSmooth);
  }

  window.addEventListener('pointerdown', enableSmooth, { passive: true });
  window.addEventListener('touchstart', enableSmooth, { passive: true });
  window.addEventListener('keydown', enableSmooth);
})();

/* --- 10. Ancres de la page courante : forcer le scroll même si le hash existe -- */
(function () {
  function normalizePath(path) {
    return path
      .replace(/\/index\.html$/, '/')
      .replace(/\.html$/, '')
      .replace(/\/+$/, '') || '/';
  }

  function scrollToHash(hash) {
    var target = document.getElementById(hash.slice(1));
    if (!target) {
      return;
    }
    if (window.location.hash !== hash) {
      window.location.hash = hash;
      return;
    }
    // Le fragment est déjà dans l'URL : le navigateur ne re-scrolle pas.
    window.requestAnimationFrame(function () {
      var rootStyle = window.getComputedStyle(document.documentElement);
      var targetStyle = window.getComputedStyle(target);
      var offset = parseFloat(rootStyle.scrollPaddingTop) || 0;
      var margin = parseFloat(targetStyle.scrollMarginTop) || 0;
      var top = target.getBoundingClientRect().top + window.scrollY - offset - margin;
      window.scrollTo({ top: Math.max(0, top), behavior: 'auto' });
    });
  }

  document.addEventListener('click', function (event) {
    if (event.defaultPrevented) {
      return;
    }
    var target = event.target;
    if (!target || !target.closest) {
      return;
    }
    var link = target.closest('a[href]');
    if (!link || link.closest('#mobile-menu')) {
      return;
    }
    if (link.target && link.target !== '_self') {
      return;
    }
    if (link.hasAttribute('download')) {
      return;
    }
    var plainClick = (event.button === 0 || event.button === undefined) &&
      !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
    if (!plainClick) {
      return;
    }

    var linkUrl = new URL(link.href, window.location.href);
    var sameDocument = linkUrl.origin === window.location.origin &&
      normalizePath(linkUrl.pathname) === normalizePath(window.location.pathname) &&
      linkUrl.hash.length > 1;
    if (!sameDocument || !document.getElementById(linkUrl.hash.slice(1))) {
      return;
    }

    event.preventDefault();
    scrollToHash(linkUrl.hash);
  });
})();

