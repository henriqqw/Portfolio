/* ============================================================
   caosdev — Main Script
   Handles: navbar (mobile menu, scroll spy, blur on scroll),
   project filters, scroll reveal, language hint
   ============================================================ */

(function () {
  'use strict';

  /* ——— Mobile menu (hamburger → X) ——— */
  var toggle = document.getElementById('navToggle');
  var navLinks = document.getElementById('navLinks');

  function setMenu(open) {
    navLinks.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? toggle.dataset.labelClose : toggle.dataset.labelOpen);
  }
  function closeMenu() { setMenu(false); }

  if (toggle && navLinks) {
    toggle.addEventListener('click', function () {
      setMenu(!navLinks.classList.contains('open'));
    });
    document.addEventListener('keydown', function (event) {
      if (event.key !== 'Escape' || !navLinks.classList.contains('open')) return;
      closeMenu();
      toggle.focus();
    });

    navLinks.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });

    // Close menu if window resizes past mobile breakpoint
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900) closeMenu();
    });
  }


  /* ——— Navbar blur on scroll & progress bar ——— */
  var mainNav = document.getElementById('mainNav');
  var progressBar = document.getElementById('scrollProgress');
  var backToTop = document.getElementById('backToTop');

  /* ——— Scroll spy — highlights the nav link for the current section ——— */
  var navAnchors = document.querySelectorAll('.navlinks > a');
  var sections = document.querySelectorAll('section[id]');

  var scrollFrame = 0;

  function setActiveSection(current) {
    navAnchors.forEach(function (anchor) {
      anchor.classList.toggle('active', anchor.getAttribute('href') === '#' + current);
    });
  }

  function updateScrollUi() {
    scrollFrame = 0;
    var winScroll = window.scrollY || document.documentElement.scrollTop;
    var height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    var scrolled = height > 0 ? (winScroll / height) * 100 : 0;

    if (progressBar) {
      progressBar.style.width = scrolled + '%';
    }

    // Blur intensifies after scrolling past 60px
    if (mainNav) {
      mainNav.classList.toggle('scrolled', winScroll > 60);
    }

    if (backToTop) {
      backToTop.classList.toggle('is-visible', winScroll > 420);
    }

    if (winScroll + window.innerHeight >= document.documentElement.scrollHeight - 50) {
      var lastSection = sections[sections.length - 1];
      if (lastSection) setActiveSection(lastSection.id);
    }
  }

  function onScroll() {
    if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScrollUi);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  updateScrollUi();

  if ('IntersectionObserver' in window) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setActiveSection(entry.target.id);
      });
    }, { rootMargin: '-120px 0px -65% 0px', threshold: 0 });
    sections.forEach(function (section) { sectionObserver.observe(section); });
  }

  /* Hero ASCII art: every screen size, loaded after first paint. */
  var artHost = document.getElementById('heroArt');
  var artLoading = false;
  if (artHost) {
    var loadArt = function () {
      if (artLoading || artHost.dataset.ready === 'true') return;
      artLoading = true;
      import('./hero-art.js').then(function (module) {
        module.initHeroArt(artHost);
      }).catch(function () {
        artLoading = false;
      });
    };
    window.addEventListener('load', function () {
      if ('requestIdleCallback' in window) requestIdleCallback(loadArt, { timeout: 3000 });
      else setTimeout(loadArt, 1200);
    }, { once: true });
  }


  /* ——— Project filters & card click ——— */
  var filters = document.querySelectorAll('.filter');
  var projects = document.querySelectorAll('.project');
  var emptyMessage = document.getElementById('empty-message');

  projects.forEach(function (project) {
    var href = project.dataset.href;
    if (href) {
      project.style.cursor = 'pointer';
      project.addEventListener('click', function (e) {
        if (e.target.closest('a')) return;
        if (href.charAt(0) === '/') window.location.href = href;
        else window.open(href, '_blank', 'noopener,noreferrer');
      });
    }
  });

  /* ——— "+ ver mais" / "− ver menos": reveals one more page per click;
     once everything is visible the button collapses back to the first page ——— */
  var PROJECTS_PAGE = 4;
  var ARTICLES_PAGE = 3;

  function updateMoreButton(button, allVisible, needed) {
    if (!button) return;
    button.parentElement.hidden = !needed;
    button.setAttribute('aria-expanded', String(allVisible));
    button.querySelector('[data-more]').hidden = allVisible;
    button.querySelector('[data-less]').hidden = !allVisible;
  }

  // Collapsing pulls content out from above the button, so bring it back into view
  function keepInView(button) {
    button.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  // Next visible count after a click: one more page, or back to the first page
  function nextVisible(visible, total, page) {
    return visible >= total ? page : visible + page;
  }

  /* ——— Projects: filter + paging ——— */
  var moreButton = document.getElementById('projectsMore');
  var selectedFilter = 'all';
  var projectsVisible = PROJECTS_PAGE;
  var projectsMatched = 0;

  function renderProjects() {
    var matched = 0;

    projects.forEach(function (project) {
      // Whole-tag match, so a future "database" tag isn't caught by the "data" filter
      var tags = (project.dataset.tags || '').split(/\s+/);
      var matches = selectedFilter === 'all' || tags.indexOf(selectedFilter) !== -1;
      project.classList.toggle('hidden', !(matches && matched < projectsVisible));
      if (matches) matched++;
    });

    projectsMatched = matched;
    if (emptyMessage) emptyMessage.hidden = matched > 0;
    updateMoreButton(moreButton, projectsVisible >= matched, matched > PROJECTS_PAGE);
  }

  filters.forEach(function (btn) {
    btn.addEventListener('click', function () {
      selectedFilter = btn.dataset.filter;
      projectsVisible = PROJECTS_PAGE;

      filters.forEach(function (f) {
        f.classList.toggle('active', f === btn);
        f.setAttribute('aria-pressed', String(f === btn));
      });

      renderProjects();
    });
  });

  if (moreButton) {
    moreButton.addEventListener('click', function () {
      var collapsing = projectsVisible >= projectsMatched;
      projectsVisible = nextVisible(projectsVisible, projectsMatched, PROJECTS_PAGE);
      renderProjects();
      if (collapsing) keepInView(moreButton);
    });
  }

  renderProjects();


  /* ——— Articles: same paging, no filters ——— */
  var articles = document.querySelectorAll('.article-card');
  var articlesMore = document.getElementById('articlesMore');
  var articlesVisible = ARTICLES_PAGE;

  function renderArticles() {
    articles.forEach(function (article, i) {
      article.classList.toggle('hidden', i >= articlesVisible);
    });

    updateMoreButton(articlesMore, articlesVisible >= articles.length, articles.length > ARTICLES_PAGE);
  }

  if (articlesMore) {
    articlesMore.addEventListener('click', function () {
      var collapsing = articlesVisible >= articles.length;
      articlesVisible = nextVisible(articlesVisible, articles.length, ARTICLES_PAGE);
      renderArticles();
      if (collapsing) keepInView(articlesMore);
    });
  }

  renderArticles();


  /* ——— Scroll reveal ——— */
  if ('IntersectionObserver' in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });

    document.querySelectorAll('.reveal').forEach(function (el) {
      observer.observe(el);
    });
  } else {
    // Fallback: show everything immediately
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('visible');
    });
  }


  /* ——— English hint on the PT page, for browsers set to another language.
     A link rather than a redirect, so crawlers and shared URLs keep working ——— */
  var langHint = document.getElementById('langHint');
  if (langHint && !/^pt/i.test(navigator.language || 'pt')) langHint.hidden = false;

})();
