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

  function closeMenu() {
    if (!menu.classList.contains('is-open')) {
      return;
    }
    menu.classList.remove('is-open');
    overlay.classList.remove('is-open');
    menu.setAttribute('inert', '');
    menu.setAttribute('aria-hidden', 'true');
    burger.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    burger.focus();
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

  menu.querySelectorAll('a').forEach(function (link) {
    link.addEventListener('click', closeMenu);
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

/* --- 8. Sommaire mobile Interventions : centrer la puce active -------------- */
(function () {
  var nav = document.querySelector('.interventions-nav__list');
  if (!nav) {
    return;
  }

  var links = Array.prototype.slice.call(
    nav.querySelectorAll('a[href^="#domaine-"]')
  );
  if (!links.length) {
    return;
  }

  function reveal(link) {
    // Sur desktop, la liste est verticale : rien à faire horizontalement.
    if (nav.scrollWidth <= nav.clientWidth) {
      return;
    }
    var navRect = nav.getBoundingClientRect();
    var linkRect = link.getBoundingClientRect();
    var left = nav.scrollLeft + (linkRect.left - navRect.left) -
      (nav.clientWidth - linkRect.width) / 2;
    nav.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }

  function activate(id) {
    var active = null;
    links.forEach(function (link) {
      var isActive = link.getAttribute('href') === '#' + id;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'location');
        active = link;
      } else {
        link.removeAttribute('aria-current');
      }
    });
    if (active) {
      reveal(active);
    }
  }

  document.addEventListener('click', function (event) {
    var target = event.target;
    if (!target || !target.closest) {
      return;
    }
    var link = target.closest('a[href^="#domaine-"]');
    if (!link) {
      return;
    }
    activate(link.getAttribute('href').slice(1));
  });

  function fromHash() {
    if (window.location.hash) {
      activate(window.location.hash.slice(1));
    }
  }

  window.addEventListener('hashchange', fromHash);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', fromHash);
  } else {
    fromHash();
  }
})();

