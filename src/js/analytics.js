/* ============================================================
   caosdev — First-party Analytics
   Tracks page views, navigation clicks, project link clicks,
   and contact link clicks. Posts to /api/track (Vercel Function).
   ============================================================ */

(function () {
  'use strict';

  var isLocalAudit = /^(localhost|127\.0\.0\.1)$/.test(window.location.hostname);

  // Load Umami Analytics securely from env
  var umamiId = import.meta.env ? import.meta.env.VITE_UMAMI_WEBSITE_ID : null;
  if (!isLocalAudit && umamiId && !document.querySelector('script[data-website-id]')) {
    var loadUmami = function () {
      if (document.querySelector('script[data-website-id]')) return;
      var script = document.createElement('script');
      script.defer = true;
      script.src = 'https://cloud.umami.is/script.js';
      script.setAttribute('data-website-id', umamiId);
      document.head.appendChild(script);
    };
    if ('requestIdleCallback' in window) requestIdleCallback(loadUmami, { timeout: 5000 });
    else setTimeout(loadUmami, 3000);
  }

  var ENDPOINT = '/api/track';

  function getOrCreateId(key, storage) {
    try {
      var existing = storage.getItem(key);
      if (existing) return existing;
      var id = crypto.randomUUID();
      storage.setItem(key, id);
      return id;
    } catch (e) {
      return crypto.randomUUID();
    }
  }

  function track(eventName, metadata) {
    if (isLocalAudit) return;
    try {
      var visitorId = getOrCreateId('afp_visitor_id', localStorage);
      var sessionId = getOrCreateId('afp_session_id', sessionStorage);
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        keepalive: true, // clicks that leave the page still get recorded
        body: JSON.stringify({
          eventName: eventName,
          visitorId: visitorId,
          sessionId: sessionId,
          path: window.location.pathname,
          metadata: metadata || {}
        })
      });
    } catch (e) {
      // Analytics should never break the page
    }
  }

  // Expose for external use if needed
  window.trackEvent = track;

  document.addEventListener('DOMContentLoaded', function () {
    // data-track is the same in PT and EN, so one link is one metric
    function label(link) { return link.getAttribute('data-track') || link.textContent.trim(); }

    // 1. Page view
    track('page_view', { title: document.title, lang: document.documentElement.lang });

    // 2. Navigation clicks
    document.querySelectorAll('.navlinks a').forEach(function (link) {
      link.addEventListener('click', function () {
        track('nav_click', {
          label: label(link),
          href: link.getAttribute('href')
        });
      });
    });

    // 3. CTA clicks (hero and end of post)
    document.querySelectorAll('.actions .button:not([data-contact]), .post-cta .button:not([data-contact])').forEach(function (btn) {
      btn.addEventListener('click', function () {
        track('cta_click', {
          label: label(btn),
          href: btn.getAttribute('href'),
          channel: btn.closest('.post-cta') ? 'post' : 'hero'
        });
      });
    });

    // 4. Project link clicks
    document.querySelectorAll('.project header a').forEach(function (link) {
      var project = link.closest('.project');
      var title = project ? project.querySelector('h3') : null;
      link.addEventListener('click', function () {
        track('project_link_click', {
          project: title ? title.textContent.trim() : 'unknown',
          href: link.href
        });
      });
    });

    // 5. Contact link clicks
    document.querySelectorAll('[data-contact]').forEach(function (link) {
      link.addEventListener('click', function () {
        track('contact_click', {
          platform: link.getAttribute('data-contact'),
          href: link.href
        });
      });
    });

  });

})();
