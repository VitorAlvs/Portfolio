/**
 * Page Interactions:
 * 1. Sticky Header reveal via IntersectionObserver on Hero Section (hidden at scrollY === 0)
 * 2. Scroll Spy (native CSS scroll-target-group aria-current sync + IntersectionObserver fallback)
 * 3. Horizontal Projects Rail controls (prev/next by card + gap, disabled bounds, counter, keyboard)
 * 4. Smooth scrolling honoring prefers-reduced-motion
 */

const prefersReducedMotion = () =>
  window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --------------------------------------------------------------------------
   1. Sticky Header Observer (Never visible while Hero is fully in viewport)
   -------------------------------------------------------------------------- */
function initHeaderVisibility() {
  const header = document.getElementById('site-header');
  const hero = document.getElementById('hero');
  if (!header || !hero) return;

  const setHeaderVisible = (visible) => {
    header.classList.toggle('is-visible', visible);
    header.setAttribute('aria-hidden', String(!visible));
    if (visible) {
      header.removeAttribute('inert');
    } else {
      header.setAttribute('inert', '');
    }
  };

  // Evaluate initial state synchronously (supports reload at scrollY > 0)
  const evaluateNow = () => {
    const rect = hero.getBoundingClientRect();
    const visibleRatio = Math.max(0, Math.min(rect.bottom, window.innerHeight)) / Math.max(rect.height, 1);
    const shouldShow = window.scrollY > 40 && visibleRatio < 0.78;
    setHeaderVisible(shouldShow);
  };

  evaluateNow();

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[0];
      if (!entry) return;
      const shouldShow = window.scrollY > 24 && entry.intersectionRatio < 0.78;
      setHeaderVisible(shouldShow);
    },
    {
      threshold: [0, 0.25, 0.5, 0.78, 0.9, 1]
    }
  );

  observer.observe(hero);

  // Safeguard when jumping straight back to top (scrollY === 0)
  window.addEventListener(
    'scroll',
    () => {
      if (window.scrollY <= 12) {
        setHeaderVisible(false);
      }
    },
    { passive: true }
  );
}

/* --------------------------------------------------------------------------
   2. Scroll Spy (Single active link guaranteed; Contact/#hero excluded)
   -------------------------------------------------------------------------- */
function initScrollSpy() {
  document.documentElement.classList.add('js-scrollspy');

  const navLinks = Array.from(
    document.querySelectorAll('.header-nav .nav-link:not([data-scrollspy-ignore])')
  );
  if (navLinks.length === 0) return;

  const trackedIds = navLinks
    .map((link) => link.getAttribute('href')?.slice(1))
    .filter(Boolean);

  const sections = trackedIds
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const header = document.getElementById('site-header');
  let activeId = null;
  let manualOverrideId = null;
  let manualOverrideTimer = null;

  const setActiveNav = (nextId) => {
    if (nextId === activeId) return;
    activeId = nextId;
    navLinks.forEach((link) => {
      const id = link.getAttribute('href')?.slice(1);
      const isActive = Boolean(nextId) && id === nextId;
      link.classList.toggle('is-active', isActive);
      if (isActive) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  // Click on tracked nav link highlights immediately during smooth scroll
  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      const targetId = link.getAttribute('href')?.slice(1);
      if (!targetId) return;
      manualOverrideId = targetId;
      setActiveNav(targetId);
      clearTimeout(manualOverrideTimer);
      manualOverrideTimer = window.setTimeout(() => {
        manualOverrideId = null;
        computeActiveSection();
      }, 850);
    });
  });

  // Clicking Contact (#hero) or brand clears any active state smoothly
  document.querySelectorAll('.header-nav .nav-link[data-scrollspy-ignore]').forEach((link) => {
    link.addEventListener('click', () => {
      manualOverrideId = null;
      clearTimeout(manualOverrideTimer);
      setActiveNav(null);
    });
  });

  const computeActiveSection = () => {
    if (manualOverrideId) return;

    // Back at Hero -> clear active state
    if (window.scrollY <= 40) {
      setActiveNav(null);
      return;
    }

    const headerHeight = header ? header.getBoundingClientRect().height : 64;
    const viewportHeight = window.innerHeight;

    // Reached bottom of page -> highlight final tracked section (Skills & Certs)
    const atBottom =
      viewportHeight + window.scrollY >= document.documentElement.scrollHeight - 24;
    if (atBottom && sections.length > 0) {
      setActiveNav(sections[sections.length - 1].id);
      return;
    }

    const focusLine = headerHeight + (viewportHeight - headerHeight) * 0.34;
    let bestId = null;
    let bestScore = -1;

    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      const visibleTop = Math.max(rect.top, headerHeight);
      const visibleBottom = Math.min(rect.bottom, viewportHeight);
      const visiblePx = Math.max(0, visibleBottom - visibleTop);

      if (visiblePx <= 0) continue;

      // Prefer the section containing the upper-middle reading line, weighted by visible area
      const coversFocusLine = rect.top <= focusLine && rect.bottom >= focusLine;
      const score = visiblePx + (coversFocusLine ? viewportHeight : 0);

      if (score > bestScore) {
        bestScore = score;
        bestId = section.id;
      }
    }

    if (bestId) {
      setActiveNav(bestId);
    }
  };

  let rafId = null;
  const scheduleCompute = () => {
    if (rafId) return;
    rafId = window.requestAnimationFrame(() => {
      computeActiveSection();
      rafId = null;
    });
  };

  window.addEventListener('scroll', scheduleCompute, { passive: true });
  window.addEventListener('resize', scheduleCompute, { passive: true });
  computeActiveSection();
}

/* --------------------------------------------------------------------------
   3. Reusable Horizontal Rail Controls & Counter (Experience & Projects)
   -------------------------------------------------------------------------- */
function initHorizontalRail({ railId, prevId, nextId, counterId, cardSelector }) {
  const rail = document.getElementById(railId);
  const prevBtn = document.getElementById(prevId);
  const nextBtn = document.getElementById(nextId);
  const counterEl = document.getElementById(counterId);
  if (!rail || !prevBtn || !nextBtn) return;

  const cards = Array.from(rail.querySelectorAll(cardSelector));
  const totalCount = cards.length;
  const totalStr = String(totalCount).padStart(2, '0');

  const getStepWidth = () => {
    const firstCard = cards[0];
    if (!firstCard) return 300;
    const style = window.getComputedStyle(rail);
    const gap = parseFloat(style.columnGap || style.gap) || 20;
    return firstCard.getBoundingClientRect().width + gap;
  };

  const updateRailUI = () => {
    const maxScroll = Math.max(0, rail.scrollWidth - rail.clientWidth);
    const left = rail.scrollLeft;

    prevBtn.disabled = left <= 2;
    nextBtn.disabled = maxScroll <= 2 || left >= maxScroll - 2;

    if (counterEl && totalCount > 0) {
      const step = getStepWidth();
      let currentIdx = Math.round(left / step) + 1;
      if (left >= maxScroll - 4 && maxScroll > 2) {
        currentIdx = Math.min(totalCount, Math.max(currentIdx, Math.ceil(maxScroll / step) + 1));
      }
      currentIdx = Math.max(1, Math.min(totalCount, currentIdx));
      counterEl.textContent = `${String(currentIdx).padStart(2, '0')} — ${totalStr}`;
    }
  };

  const scrollByStep = (direction) => {
    const step = getStepWidth();
    rail.scrollBy({
      left: direction * step,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth'
    });
  };

  prevBtn.addEventListener('click', () => scrollByStep(-1));
  nextBtn.addEventListener('click', () => scrollByStep(1));

  // Keyboard navigation when the rail is focused
  rail.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollByStep(1);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollByStep(-1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      rail.scrollTo({ left: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    } else if (event.key === 'End') {
      event.preventDefault();
      rail.scrollTo({
        left: rail.scrollWidth,
        behavior: prefersReducedMotion() ? 'auto' : 'smooth'
      });
    }
  });

  let rafId = null;
  rail.addEventListener(
    'scroll',
    () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        updateRailUI();
        rafId = null;
      });
    },
    { passive: true }
  );

  if (typeof ResizeObserver !== 'undefined') {
    const resizeObserver = new ResizeObserver(updateRailUI);
    resizeObserver.observe(rail);
  } else {
    window.addEventListener('resize', updateRailUI, { passive: true });
  }

  updateRailUI();
}

/* --------------------------------------------------------------------------
   4. Smooth Scrolling & Accessible Focus Management
   -------------------------------------------------------------------------- */
function initSmoothScroll() {
  const scrollBehavior = () => (prefersReducedMotion() ? 'auto' : 'smooth');

  document.addEventListener('click', (event) => {
    const topTrigger = event.target.closest('[data-scroll-top]');
    if (topTrigger) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: scrollBehavior() });
      return;
    }

    const anchor = event.target.closest('a[href^="#"]');
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    if (!href || href === '#') return;

    const target = document.querySelector(href);
    if (!target) return;

    event.preventDefault();
    target.scrollIntoView({ behavior: scrollBehavior(), block: 'start' });

    if (target.hasAttribute('tabindex')) {
      target.focus({ preventScroll: true });
    }
  });
}

function initInteractions() {
  initHeaderVisibility();
  initScrollSpy();
  initHorizontalRail({
    railId: 'experience-rail',
    prevId: 'experience-prev',
    nextId: 'experience-next',
    counterId: 'experience-counter',
    cardSelector: '.experience-card'
  });
  initHorizontalRail({
    railId: 'projects-rail',
    prevId: 'projects-prev',
    nextId: 'projects-next',
    counterId: 'projects-counter',
    cardSelector: '.project-card'
  });
  initSmoothScroll();
}

initInteractions();
