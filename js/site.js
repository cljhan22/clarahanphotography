/**
 * Clara Han Photography — Local Site Interactions
 * Vanilla JS: header navigation, mobile pop-out menu, crossfade slideshows,
 * tab switchers, masonry lightbox, smooth scroll parallax, and inquiry form.
 */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Header Navigation & Mobile Pop-Out Menu
     ------------------------------------------------------------------------ */
  function initNavigation() {
    var header = document.querySelector('.site-header');
    var toggleBtn = document.querySelector('[data-nav-toggle]');
    var mobileMenu = document.querySelector('.mobile-menu');
    var closeBtn = document.querySelector('[data-mobile-close]');

    if (!header || !toggleBtn) return;

    function isMobile() {
      return window.matchMedia('(max-width: 768px)').matches;
    }

    function closeMobileMenu() {
      if (!mobileMenu) return;
      mobileMenu.classList.remove('is-open');
      mobileMenu.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('no-scroll');
      toggleBtn.setAttribute('aria-expanded', 'false');
    }

    function openMobileMenu() {
      if (!mobileMenu) return;
      mobileMenu.classList.add('is-open');
      mobileMenu.setAttribute('aria-hidden', 'false');
      document.body.classList.add('no-scroll');
      toggleBtn.setAttribute('aria-expanded', 'true');
    }

    toggleBtn.addEventListener('click', function () {
      if (isMobile()) {
        if (mobileMenu && mobileMenu.classList.contains('is-open')) {
          closeMobileMenu();
        } else {
          openMobileMenu();
        }
      } else {
        var isOpen = header.classList.toggle('is-nav-open');
        toggleBtn.setAttribute('aria-expanded', String(isOpen));
      }
    });

    if (closeBtn) {
      closeBtn.addEventListener('click', closeMobileMenu);
    }

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (mobileMenu && mobileMenu.classList.contains('is-open')) {
          closeMobileMenu();
        } else if (header.classList.contains('is-nav-open')) {
          header.classList.remove('is-nav-open');
          toggleBtn.setAttribute('aria-expanded', 'false');
        }
      }
    });

    window.addEventListener('resize', function () {
      if (!isMobile() && mobileMenu && mobileMenu.classList.contains('is-open')) {
        closeMobileMenu();
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. Auto-Crossfading Slideshows
     ------------------------------------------------------------------------ */
  function initSlideshows() {
    var shows = document.querySelectorAll('[data-slideshow]');
    var prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    shows.forEach(function (show) {
      var slides = show.querySelectorAll('.slide');
      if (slides.length < 2 || prefersReduced) return;

      var interval = parseInt(show.getAttribute('data-interval'), 10) || 4000;
      var index = 0;

      slides.forEach(function (slide, i) {
        if (slide.classList.contains('is-active')) index = i;
      });

      window.setInterval(function () {
        slides[index].classList.remove('is-active');
        index = (index + 1) % slides.length;
        slides[index].classList.add('is-active');
      }, interval);
    });
  }

  /* ------------------------------------------------------------------------
     3. Tab Switchers (About Bio, Portfolio Galleries, Contact Inquiry Types)
     ------------------------------------------------------------------------ */
  function initTabs() {
    var groups = document.querySelectorAll('[data-tabs]');

    groups.forEach(function (group) {
      var buttons = group.querySelectorAll('[data-tab-target]');
      var panels = group.querySelectorAll('[data-tab-panel]');
      var hiddenTypeInput = group.querySelector('[data-inquiry-type]');

      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          var target = btn.getAttribute('data-tab-target');

          buttons.forEach(function (b) {
            var active = b === btn;
            b.classList.toggle('is-active', active);
            b.setAttribute('aria-selected', String(active));
          });

          if (panels.length) {
            panels.forEach(function (panel) {
              var match = panel.getAttribute('data-tab-panel') === target;
              panel.classList.toggle('is-active', match);
              panel.hidden = !match;
            });
          }

          if (hiddenTypeInput) {
            hiddenTypeInput.value = btn.textContent.trim();
          }
        });
      });
    });
  }

  /* ------------------------------------------------------------------------
     4. Fullscreen Masonry Lightbox
     ------------------------------------------------------------------------ */
  function initLightbox() {
    var triggers = document.querySelectorAll('[data-lightbox-group]');
    if (!triggers.length) return;

    var groups = {};
    triggers.forEach(function (btn) {
      var groupName = btn.getAttribute('data-lightbox-group');
      var idx = parseInt(btn.getAttribute('data-lightbox-index'), 10);
      var img = btn.querySelector('img');
      if (!img) return;
      if (!groups[groupName]) groups[groupName] = [];
      groups[groupName].push({
        index: isNaN(idx) ? groups[groupName].length : idx,
        src: img.getAttribute('src'),
        alt: img.getAttribute('alt') || ''
      });
    });

    Object.keys(groups).forEach(function (key) {
      groups[key].sort(function (a, b) {
        return a.index - b.index;
      });
    });

    var overlay = document.createElement('div');
    overlay.className = 'lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', 'Image gallery viewer');
    overlay.innerHTML =
      '<button type="button" class="lightbox-btn lightbox-close" aria-label="Close gallery">' +
        '<svg viewBox="0 0 50 50" aria-hidden="true"><path d="M27.12,25l8.94-8.94a1.5,1.5,0,0,0-2.12-2.12L25,22.88l-8.94-8.94a1.5,1.5,0,0,0-2.12,2.12L22.88,25l-8.94,8.94a1.5,1.5,0,1,0,2.12,2.12L25,27.12l8.94,8.94a1.5,1.5,0,0,0,2.12-2.12Z"/></svg>' +
      '</button>' +
      '<button type="button" class="lightbox-btn lightbox-prev" aria-label="Previous image">' +
        '<svg viewBox="0 0 50 50" aria-hidden="true"><path d="M30.36,41.44A1.5,1.5,0,0,1,29.3,41L14.36,26.06a1.5,1.5,0,0,1,0-2.12L29.3,9a1.5,1.5,0,1,1,2.12,2.12L17.54,25,31.42,38.88a1.5,1.5,0,0,1-1.06,2.56Z"/></svg>' +
      '</button>' +
      '<div class="lightbox-stage"><img class="lightbox-img" src="" alt=""></div>' +
      '<button type="button" class="lightbox-btn lightbox-next" aria-label="Next image">' +
        '<svg viewBox="0 0 50 50" aria-hidden="true"><path d="M19.64,41.44a1.5,1.5,0,0,1-1.06-2.56L32.46,25,18.58,11.12A1.5,1.5,0,1,1,20.7,9L35.64,23.94a1.5,1.5,0,0,1,0,2.12L20.7,41A1.5,1.5,0,0,1,19.64,41.44Z"/></svg>' +
      '</button>';

    document.body.appendChild(overlay);

    var lbImg = overlay.querySelector('.lightbox-img');
    var closeBtn = overlay.querySelector('.lightbox-close');
    var prevBtn = overlay.querySelector('.lightbox-prev');
    var nextBtn = overlay.querySelector('.lightbox-next');

    var activeItems = [];
    var currentPos = 0;

    function render() {
      var item = activeItems[currentPos];
      if (!item) return;
      lbImg.src = item.src;
      lbImg.alt = item.alt;
    }

    function open(groupName, itemIndex) {
      activeItems = groups[groupName] || [];
      if (!activeItems.length) return;
      var found = activeItems.findIndex(function (it) {
        return it.index === itemIndex;
      });
      currentPos = found >= 0 ? found : 0;
      render();
      overlay.classList.add('is-open');
      document.body.classList.add('no-scroll');
      closeBtn.focus();
    }

    function close() {
      overlay.classList.remove('is-open');
      document.body.classList.remove('no-scroll');
    }

    function step(delta) {
      if (!activeItems.length) return;
      currentPos = (currentPos + delta + activeItems.length) % activeItems.length;
      render();
    }

    triggers.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var groupName = btn.getAttribute('data-lightbox-group');
        var idx = parseInt(btn.getAttribute('data-lightbox-index'), 10);
        open(groupName, isNaN(idx) ? 0 : idx);
      });
    });

    closeBtn.addEventListener('click', close);
    prevBtn.addEventListener('click', function () { step(-1); });
    nextBtn.addEventListener('click', function () { step(1); });

    overlay.addEventListener('click', function (e) {
      if (e.target === overlay) close();
    });

    document.addEventListener('keydown', function (e) {
      if (!overlay.classList.contains('is-open')) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') step(-1);
      else if (e.key === 'ArrowRight') step(1);
    });
  }

  /* ------------------------------------------------------------------------
     5. Smooth Scroll Parallax
     ------------------------------------------------------------------------ */
  function initParallax() {
    var banners = document.querySelectorAll('.parallax-banner');
    if (!banners.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    var ticking = false;

    function update() {
      ticking = false;
      var vh = window.innerHeight || 900;

      banners.forEach(function (banner) {
        var bg = banner.querySelector('.parallax-bg');
        if (!bg) return;
        var rect = banner.getBoundingClientRect();
        if (rect.bottom < -100 || rect.top > vh + 100) return;

        var progress = (rect.top + rect.height / 2 - vh / 2) / vh;
        var offset = Math.max(-10, Math.min(10, progress * 12));
        bg.style.transform = 'translate3d(0, ' + offset.toFixed(2) + '%, 0)';
      });
    }

    function onScroll() {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(update);
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    update();
  }

  /* ------------------------------------------------------------------------
     6. Local Inquiry Form Handling
     ------------------------------------------------------------------------ */
  function initContactForm() {
    var form = document.querySelector('[data-contact-form]');
    if (!form) return;

    var errorEl = document.querySelector('[data-contact-error]');
    var thanksEl = document.querySelector('[data-contact-thanks]');
    var introEl = document.querySelector('[data-contact-intro]');
    var resetBtn = document.querySelector('[data-contact-reset]');

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var name = (form.elements.fullName && form.elements.fullName.value || '').trim();
      var email = (form.elements.email && form.elements.email.value || '').trim();

      if (!name || !email || email.indexOf('@') === -1) {
        if (errorEl) {
          errorEl.textContent = 'Please enter your full name and a valid email address.';
          errorEl.classList.add('is-visible');
        }
        return;
      }

      if (errorEl) errorEl.classList.remove('is-visible');
      form.style.display = 'none';
      if (introEl) introEl.style.display = 'none';
      if (thanksEl) thanksEl.classList.add('is-visible');
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        form.reset();
        form.style.display = '';
        if (introEl) introEl.style.display = '';
        if (thanksEl) thanksEl.classList.remove('is-visible');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    initNavigation();
    initSlideshows();
    initTabs();
    initLightbox();
    initParallax();
    initContactForm();
  });
})();
