

// java script for the personal portfolio site //



const themeToggle = document.getElementById('theme-toggle');
const root = document.documentElement;

const themeOrder = ['light', 'dark', 'comfort'];
const themeIcons = { light: '🌙', dark: '☀️', comfort: '🌿' };

const savedTheme = localStorage.getItem('theme');
if (savedTheme) {
  root.setAttribute('data-theme', savedTheme);
  themeToggle.textContent = themeIcons[savedTheme];
}

themeToggle.addEventListener('click', () => {
  const current = root.getAttribute('data-theme') || 'light';
  const nextIndex = (themeOrder.indexOf(current) + 1) % themeOrder.length;
  const next = themeOrder[nextIndex];
  root.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  themeToggle.textContent = themeIcons[next];
});

// ===== preload =====
const preloader = document.getElementById('preloader');
const preloaderLetters = document.getElementById('preloader-letters');

if (preloader && preloaderLetters) {
  const letters = Array.from(preloaderLetters.querySelectorAll('span'));
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const introDelay = 100;
  const letterStagger = 85;
  const revealDuration = 400;

  if (reducedMotion) {
    letters.forEach((letter) => letter.classList.add('show'));
  } else {
    letters.forEach((letter, i) => {
      setTimeout(() => letter.classList.add('show'), introDelay + i * letterStagger);
    });
  }

  const totalTime = reducedMotion
    ? 0
    : introDelay + Math.max(0, letters.length - 1) * letterStagger + revealDuration + 100;

  window.addEventListener('load', () => {
    setTimeout(() => preloader.classList.add('loaded'), totalTime);
  });

  const canTilt = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  if (canTilt && !reducedMotion) {
    preloader.addEventListener('pointermove', (event) => {
      const bounds = preloader.getBoundingClientRect();
      const x = (event.clientX - bounds.left) / bounds.width;
      const y = (event.clientY - bounds.top) / bounds.height;

      preloader.style.setProperty('--pointer-x', `${x * 100}%`);
      preloader.style.setProperty('--pointer-y', `${y * 100}%`);

      letters.forEach((letter) => {
        const letterBounds = letter.getBoundingClientRect();
        const relativeX = (event.clientX - (letterBounds.left + letterBounds.width / 2)) / (bounds.width / 2);
        const relativeY = (event.clientY - (letterBounds.top + letterBounds.height / 2)) / (bounds.height / 2);
        const tiltX = Math.max(-1, Math.min(1, -relativeY)) * 28;
        const tiltY = Math.max(-1, Math.min(1, relativeX)) * 28;

        letter.style.setProperty('--letter-tilt-x', `${tiltX}deg`);
        letter.style.setProperty('--letter-tilt-y', `${tiltY}deg`);
      });
    });

    preloader.addEventListener('pointerleave', () => {
      preloader.style.setProperty('--pointer-x', '50%');
      preloader.style.setProperty('--pointer-y', '50%');
      letters.forEach((letter) => {
        letter.style.setProperty('--letter-tilt-x', '0deg');
        letter.style.setProperty('--letter-tilt-y', '0deg');
      });
    });
  }
}


// =====================================================
// NAV COLOR — switches based on section under it
// =====================================================
const navEl = document.querySelector('#navbar');
const darkSection = document.querySelector('#about'); // adjust if you use a different id/class

function updateNavColor() {
  if (!navEl || !darkSection) return;

  const navBottom = navEl.getBoundingClientRect().bottom;
  const sectionRect = darkSection.getBoundingClientRect();

  const navIsOverDarkSection = sectionRect.top <= navBottom && sectionRect.bottom >= navBottom;

  navEl.classList.toggle('nav-on-dark', navIsOverDarkSection);
}

window.addEventListener('scroll', updateNavColor, { passive: true });
window.addEventListener('resize', updateNavColor);
updateNavColor();



// =====================================================
// CUSTOM CURSOR — changes per section via data-cursor attributes
// =====================================================
const cursor = document.getElementById('custom-cursor');
const cursorText = cursor ? cursor.querySelector('.cursor-text') : null;

if (cursor) {
  let mouseX = 0, mouseY = 0;
window.addEventListener('mousemove', (e) => {
  mouseX = e.clientX;
  mouseY = e.clientY;
});
function updateCursor() {
  cursor.style.left = `${mouseX}px`;
  cursor.style.top = `${mouseY}px`;
  requestAnimationFrame(updateCursor);
}
requestAnimationFrame(updateCursor);

  const labels = {
    view: 'View',
    send: 'Send',
  };

  document.querySelectorAll('[data-cursor]').forEach((el) => {
    const type = el.getAttribute('data-cursor');

    el.addEventListener('mouseenter', () => {
      cursor.classList.add(`is-${type}`);
      if (labels[type]) cursorText.textContent = labels[type];
    });

    el.addEventListener('mouseleave', () => {
      cursor.classList.remove(`is-${type}`);
      cursorText.textContent = '';
    });
  });

  document.addEventListener('mouseleave', () => {
    cursor.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    cursor.style.opacity = '1';
  });
}

const API_BASE = "http://127.0.0.1:8000";

// ===== Offline-aware Contact Form =====
const contactForm = document.getElementById('contact-form');
const contactStatus = document.getElementById('contact-status');
const PENDING_KEY = 'pendingContactMessage';

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = {
      name: contactForm.name.value,
      email: contactForm.email.value,
      message: contactForm.message.value,
    };
    await trySend(formData);
  });
}

async function trySend(formData) {
  if (!navigator.onLine) {
    saveForLater(formData);
    return;
  }

  try {
    const res = await fetch(`${API_BASE}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(formData),
    });

    if (!res.ok) throw new Error('Server error');

    contactStatus.textContent = 'Message sent — thanks for reaching out!';
    console.log('SENT SUCCESSFULLY:', formData);
    contactForm.reset();
    localStorage.removeItem(PENDING_KEY);
  } catch (err) {
    saveForLater(formData);
  }
}

function saveForLater(formData) {
  localStorage.setItem(PENDING_KEY, JSON.stringify(formData));
  console.log('SAVED OFFLINE:', formData);                          // temporary
  contactStatus.textContent = "Connection dropped — saved your message, it'll send automatically once you're back online.";
}

window.addEventListener('online', () => {
  const pending = localStorage.getItem(PENDING_KEY);
  if (pending) {
    trySend(JSON.parse(pending));
  }
});

window.addEventListener('DOMContentLoaded', () => {
  const pending = localStorage.getItem(PENDING_KEY);
  if (pending && navigator.onLine) {
    trySend(JSON.parse(pending));
  }
});

setInterval(() => {
  const pending = localStorage.getItem(PENDING_KEY);
  if (pending && navigator.onLine) {
    trySend(JSON.parse(pending));
  }
}, 15000);                                           // retries every 15s if something's pending and you're online 


// =====================================================
// ABOUT — scroll-driven zoom window + splitting text
// =====================================================
const aboutTrack = document.getElementById('about');
const aboutWindow = document.getElementById('about-window');
const aboutWordTop = document.getElementById('about-word-top');
const aboutWordBottom = document.getElementById('about-word-bottom');
const aboutFigure = document.getElementById('about-figure');

if (aboutTrack && aboutWindow) {
  function updateAboutZoom() {
    const rect = aboutTrack.getBoundingClientRect();
    const trackHeight = aboutTrack.offsetHeight;
    const viewportHeight = window.innerHeight;
    const scrolled = -rect.top;
    const scrollable = trackHeight - viewportHeight;
    let progress = scrolled / scrollable;
    progress = Math.max(0, Math.min(1, progress));

    // Window grows
    const minW = 400, maxW = window.innerWidth * 0.95;
    const minH = 260, maxH = window.innerHeight * 0.85;
    const width = minW + (maxW - minW) * progress;
    const height = minH + (maxH - minH) * progress;
    aboutWindow.style.width = `${width}px`;
    aboutWindow.style.height = `${height}px`;
    aboutWindow.classList.toggle('is-expanded', progress > 0.85);

    // ABOUT moves left, ME moves right, both fade out
    const shift = progress * 400;                                    // px of horizontal separation
    aboutWordTop.style.transform = `translateX(${-shift}px)`;
    aboutWordBottom.style.transform = `translateX(${shift}px)`;
    const textOpacity = Math.max(0, 1 - progress * 1.3);
    aboutWordTop.style.opacity = textOpacity;
    aboutWordBottom.style.opacity = textOpacity;
        // Angel fades/scales in as ABOUT/ME separate
    if (aboutFigure) {
      const figureOpacity = Math.min(1, progress * 1.6);
      const figureScale = 0.5 + progress * 0.6;
      aboutFigure.style.opacity = figureOpacity;
      aboutFigure.style.transform = `scale(${figureScale}) rotate(${-4 + progress * 4}deg) translateY(50px)`;
    }
  } // end updateAboutZoom

  window.addEventListener('scroll', updateAboutZoom, { passive: true });
  window.addEventListener('resize', updateAboutZoom);
  updateAboutZoom();
}

// =====================================================
// SKILLS — full-screen pinned panels, R-to-L, persistent ghost bg
// =====================================================
const skillsTrack = document.getElementById('skills-track');
const skillsStage = document.getElementById('skills-stage');
const skillsGhostBg = document.getElementById('skills-ghost-bg');

if (skillsTrack && skillsStage) {
  const panels = Array.from(skillsStage.querySelectorAll('.skill-panel'));
  const n = panels.length;

  function lerpSkills(a, b, t) { return a + (b - a) * t; }

  function updateSkills() {
    const rect = skillsTrack.getBoundingClientRect();
    const trackHeight = skillsTrack.offsetHeight;
    const viewportHeight = window.innerHeight;
    const scrolled = -rect.top;
    const scrollableDistance = trackHeight - viewportHeight;
    let progress = scrolled / scrollableDistance;
    progress = Math.max(0, Math.min(1, progress));
    const activeFloat = progress * (n - 1);

    panels.forEach((panel, i) => {
      const distance = activeFloat - i;
      const closeness = Math.max(0, 1 - Math.abs(distance));
      const xOffset = -distance * 100;
      const opacity = lerpSkills(0, 1, closeness);

      panel.style.transform = `translateX(${xOffset}%)`;
      panel.style.opacity = opacity;
      panel.style.zIndex = Math.round(closeness * 100);
    });

  }

  window.addEventListener('scroll', updateSkills, { passive: true });
  window.addEventListener('resize', updateSkills);
  updateSkills();
}

// =====================================================
// PROJECTS — click-triggered card fan
// =====================================================

const projectsSection = document.getElementById('projects');
const orbitRing = document.getElementById('orbit-ring');

if (projectsSection && orbitRing) {
  const orbitClickHint = document.getElementById('orbit-click-hint');
  const cards = Array.from(orbitRing.querySelectorAll('.orbit-card'));
  const INTRO_INDEX = 0;
  const CENTER_INDEX = INTRO_INDEX;
  const FAN_DURATION = 900;
  const FAN_STAGGER = 70;
  const FOCUS_DURATION = 520;
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let expanded = false;
  let focusedIndex = null;
  let pageLoaded = document.readyState === 'complete';
  let projectsVisible = false;
  let projectPreviewsStarted = false;
  const projectPreviewStarters = [];

  cards.forEach((card) => {
    const preview = card.querySelector('video.preview');
    if (!preview) return;

    const showPreviewFallback = (error) => {
      if (card.classList.contains('is-preview-fallback')) return;
      card.classList.add('is-preview-fallback');
      console.warn(`Project preview unavailable for "${card.querySelector('.label').textContent.trim()}".`, error);
    };

    preview.muted = true;
    preview.playsInline = true;
    const playPreview = () => {
      preview.play().catch(showPreviewFallback);
    };
    preview.addEventListener('error', () => showPreviewFallback(preview.error));
    if (preview.error) {
      showPreviewFallback(preview.error);
    } else {
      projectPreviewStarters.push(playPreview);
    }
  });

  function startProjectPreviews() {
    if (!pageLoaded || !projectsVisible || projectPreviewsStarted) return;
    projectPreviewsStarted = true;
    projectPreviewStarters.forEach((startPreview) => startPreview());
  }

  window.addEventListener('load', () => {
    pageLoaded = true;
    startProjectPreviews();
  }, { once: true });

  orbitRing.style.setProperty('--fan-duration', `${FAN_DURATION}ms`);
  orbitRing.style.setProperty('--focus-duration', `${FOCUS_DURATION}ms`);

  function setCardLayout() {
    const sideCardWidth = cards[0].offsetWidth * 0.84;
    const viewportSpacing = Math.max(0, (window.innerWidth - sideCardWidth) / 2);
    const spacing = Math.min(cards[0].offsetWidth * 0.68, orbitRing.clientWidth * 0.34, viewportSpacing);

    cards.forEach((card, index) => {
      const slot = (index - CENTER_INDEX + cards.length) % cards.length;
      let x = 0;
      let y = 0;
      let z = 35;
      let rotateY = 0;
      let rotateZ = 0;
      let scale = 1;
      let zIndex = 10;

      if (slot === 1) {
        x = spacing;
        y = 12;
        z = -75;
        rotateY = -34;
        rotateZ = 3;
        scale = 0.84;
        zIndex = 5;
      } else if (slot === cards.length - 1) {
        x = -spacing;
        z = -80;
        rotateY = 34;
        rotateZ = -3;
        scale = 0.84;
        zIndex = 4;
      } else if (slot !== 0) {
        x = -spacing * 0.3;
        y = 105;
        z = -140;
        rotateY = 14;
        rotateZ = -8;
        scale = 0.74;
        zIndex = 7;
      }

      let transform = `translate(-50%, -50%) translate3d(${x}px, ${y}px, ${z}px) rotateY(${rotateY}deg) rotateZ(${rotateZ}deg) scale(${scale})`;
      if (prefersReducedMotion && index === INTRO_INDEX) {
        transform = 'translate(-50%, -50%)';
      } else if (!prefersReducedMotion && expanded && index === focusedIndex) {
        const focusScale = Math.min(1.22, (window.innerWidth - 32) / card.offsetWidth);
        transform = `translate(-50%, -50%) translate3d(0, 0, 180px) scale(${focusScale})`;
      }
      card.style.setProperty('--fan-transform', transform);
      card.style.setProperty('--fan-delay', `${slot * FAN_STAGGER}ms`);
      card.style.setProperty('--fan-start-opacity', String(index === INTRO_INDEX ? 1 : 0));
      card.style.transform = expanded || (prefersReducedMotion && index !== INTRO_INDEX)
        ? transform
        : 'translate(-50%, -50%)';
      card.style.zIndex = String(focusedIndex === index ? 20 : index === INTRO_INDEX && !expanded ? 10 : zIndex);
      card.style.pointerEvents = expanded || index === INTRO_INDEX ? 'auto' : 'none';
      card.classList.toggle('is-focused-card', focusedIndex === index);
      card.setAttribute('aria-pressed', String(focusedIndex === index));
    });
  }

  function finishFan(event) {
    if (event.animationName !== 'project-card-fan-out') return;
    const remaining = Number(orbitRing.dataset.animationsRemaining) - 1;
    orbitRing.dataset.animationsRemaining = String(remaining);
    if (remaining === 0) orbitRing.classList.remove('is-expanding');
  }

  function revealCards() {
    if (expanded) return;
    expanded = true;
    if (orbitClickHint) orbitClickHint.classList.remove('show');
    orbitRing.classList.add('is-expanded');
    cards.forEach((card) => {
      card.setAttribute('aria-hidden', 'false');
      card.setAttribute('tabindex', '0');
      card.setAttribute('role', 'button');
      card.setAttribute('aria-label', card.querySelector('.label').textContent.trim());
      card.setAttribute('aria-pressed', 'false');
    });
    introCard.setAttribute('aria-expanded', 'true');

    if (prefersReducedMotion) {
      setCardLayout();
      return;
    }

    orbitRing.dataset.animationsRemaining = String(cards.length);
    orbitRing.classList.add('is-expanding');
    setCardLayout();
  }

  if (orbitClickHint) orbitClickHint.addEventListener('click', revealCards);

  function handleCardAction(index) {
    if (!expanded) {
      if (index === INTRO_INDEX) revealCards();
      return;
    }
    if (orbitRing.classList.contains('is-expanding')) return;

    focusedIndex = focusedIndex === index ? null : index;
    orbitRing.classList.toggle('is-focused', focusedIndex !== null);
    setCardLayout();
  }

  const introCard = cards[INTRO_INDEX];
  introCard.classList.add('is-intro');
  introCard.setAttribute('aria-label', `Reveal project cards, starting with ${introCard.querySelector('.label').textContent.trim()}`);
  introCard.setAttribute('aria-pressed', 'false');
  introCard.setAttribute('aria-expanded', 'false');
  cards.forEach((card, index) => {
    if (index !== INTRO_INDEX) {
      card.setAttribute('aria-hidden', 'true');
      card.setAttribute('tabindex', '-1');
    }
    card.addEventListener('animationend', finishFan);
    card.addEventListener('click', () => handleCardAction(index));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        handleCardAction(index);
      }
    });
  });

  orbitRing.addEventListener('click', (event) => {
    if (!expanded || event.target !== orbitRing) return;
    const point = { x: event.clientX, y: event.clientY };
    const hitCard = cards
      .map((card, index) => ({ card, index, rect: card.getBoundingClientRect() }))
      .filter(({ card, rect }) => (
        card.style.pointerEvents !== 'none'
        && point.x >= rect.left && point.x <= rect.right
        && point.y >= rect.top && point.y <= rect.bottom
      ))
      .sort((a, b) => Number(b.card.style.zIndex) - Number(a.card.style.zIndex))[0];
    if (hitCard) handleCardAction(hitCard.index);
  });

  projectsSection.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && focusedIndex !== null) {
      event.preventDefault();
      const focusedCard = cards[focusedIndex];
      focusedIndex = null;
      orbitRing.classList.remove('is-focused');
      setCardLayout();
      focusedCard.focus();
    }
  });

  window.addEventListener('resize', setCardLayout);
  setCardLayout();

  if ('IntersectionObserver' in window) {
    const projectObserver = new IntersectionObserver((entries, observer) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        projectsVisible = true;
        orbitRing.classList.add('is-visible');
        startProjectPreviews();
        if (orbitClickHint) {
          setTimeout(() => {
            if (!expanded) orbitClickHint.classList.add('show');
          }, 500);
        }
        observer.disconnect();
      }
    }, { threshold: 0.25 });
    projectObserver.observe(projectsSection);
  } else {
    projectsVisible = true;
    orbitRing.classList.add('is-visible');
    startProjectPreviews();
  }
}

// =====================================================
// UPCOMING PROJECTS — card and image grow in place
// =====================================================
const upcomingSection = document.getElementById('upcoming-projects');
const upcomingTrack = document.getElementById('upcoming-track');
const upcomingCard = document.getElementById('upcoming-card');
const upcomingImage = document.getElementById('upcoming-image-reveal');

if (upcomingSection && upcomingTrack && upcomingCard && upcomingImage) {

  // ripple only plays while the section is on screen
  const rippleObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      upcomingSection.classList.toggle('in-view', entry.isIntersecting);
    });
  }, { threshold: 0.3 });
  rippleObserver.observe(upcomingSection);

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function updateUpcoming() {
    const rect = upcomingTrack.getBoundingClientRect();
    const trackHeight = upcomingTrack.offsetHeight;
    const viewportHeight = window.innerHeight;
    const scrolled = -rect.top;
    const scrollableDistance = trackHeight - viewportHeight;
    let progress = scrolled / scrollableDistance;
    progress = Math.max(0, Math.min(1, progress));

    // Card grows in place — position is fixed via CSS, JS only controls size
    const growProgress = Math.min(1, progress / 0.75);
    const minW = 420, maxW = window.innerWidth * 0.8;
    const minH = 260, maxH = window.innerHeight * 0.7;
    upcomingCard.style.width = `${lerp(minW, maxW, growProgress)}px`;
    upcomingCard.style.height = `${lerp(minH, maxH, growProgress)}px`;

    // Let the image grow into view with the card.
    upcomingImage.style.opacity = growProgress;

    // ripple fades out as the card grows
    upcomingSection.querySelector('.ripple-rings').style.opacity = 1 - growProgress;
  }

  window.addEventListener('scroll', updateUpcoming, { passive: true });
  window.addEventListener('resize', updateUpcoming);
  updateUpcoming();
}


// ===== Last Deployed =====
fetch('deploy-info.json')
  .then(res => res.json())
  .then(data => {
    const deployed = new Date(data.deployedAt);
    const daysAgo = Math.floor((Date.now() - deployed) / 86400000);
    const text = daysAgo === 0
      ? 'Deployed today'
      : `Last deployed ${daysAgo} day${daysAgo === 1 ? '' : 's'} ago`;
    document.getElementById('deployed-status').textContent = text;
  })
  .catch(() => {
    document.getElementById('deployed-status').textContent = '';
  });


const eduCard = document.getElementById('education-card');
if (eduCard) {
  const eduBackButton = document.getElementById('education-back-button');
  const educationBackContent = eduCard.querySelector('.education-back-content');
  let closeTimer = null;
  let openScrollResetTimer = null;
  let educationCardPlaceholder = null;
  let bodyOverflowBeforeOpen = '';
  const canTiltEducationCard = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const resetEducationTilt = () => {
    eduCard.style.setProperty('--education-tilt-x', '0deg');
    eduCard.style.setProperty('--education-tilt-y', '0deg');
  };

  if (canTiltEducationCard) {
    eduCard.addEventListener('pointermove', (event) => {
      if (eduCard.classList.contains('is-fullscreen')) return;

      const rect = eduCard.getBoundingClientRect();
      const horizontalPosition = (event.clientX - rect.left) / rect.width - 0.5;
      const verticalPosition = (event.clientY - rect.top) / rect.height - 0.5;
      eduCard.style.setProperty('--education-tilt-x', `${-verticalPosition * 12}deg`);
      eduCard.style.setProperty('--education-tilt-y', `${horizontalPosition * 15}deg`);
    });

    eduCard.addEventListener('pointerleave', resetEducationTilt);
  }

  const setEducationFlip = (isFlipped) => {
    eduCard.classList.toggle('is-flipped', isFlipped);
    eduCard.setAttribute('aria-expanded', String(isFlipped));
    eduCard.querySelector('.education-card-front').setAttribute('aria-hidden', String(isFlipped));
    eduCard.querySelector('.education-card-back').setAttribute('aria-hidden', String(!isFlipped));
  };

  const openEducationBack = () => {
    if (eduCard.classList.contains('is-fullscreen')) return;

    resetEducationTilt();
    const rect = eduCard.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      throw new Error('Education card cannot open while it has no visible size');
    }

    educationCardPlaceholder = document.createElement('div');
    educationCardPlaceholder.className = 'education-card-placeholder';
    educationCardPlaceholder.style.height = `${eduCard.offsetHeight}px`;
    eduCard.parentNode.insertBefore(educationCardPlaceholder, eduCard);
    document.body.appendChild(eduCard);

    eduCard.style.setProperty('--education-left', `${rect.left}px`);
    eduCard.style.setProperty('--education-top', `${rect.top}px`);
    eduCard.style.setProperty('--education-width', `${rect.width}px`);
    eduCard.style.setProperty('--education-height', `${rect.height}px`);
    bodyOverflowBeforeOpen = document.body.style.overflow;
    if (educationBackContent) educationBackContent.scrollTop = 0;
    eduCard.classList.add('is-fullscreen');
    document.body.style.overflow = 'hidden';
    setEducationFlip(true);

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        eduCard.classList.add('is-open');
        if (openScrollResetTimer) window.clearTimeout(openScrollResetTimer);
        openScrollResetTimer = window.setTimeout(() => {
          if (educationBackContent && eduCard.classList.contains('is-open')) {
            educationBackContent.scrollTop = 0;
          }
          openScrollResetTimer = null;
        }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 700);
      });
    });
  };

  const closeEducationBack = () => {
    if (!eduCard.classList.contains('is-fullscreen')) {
      setEducationFlip(false);
      return;
    }
    if (eduCard.classList.contains('is-closing')) return;

    if (openScrollResetTimer) {
      window.clearTimeout(openScrollResetTimer);
      openScrollResetTimer = null;
    }
    eduCard.classList.add('is-closing');
    if (eduBackButton) eduBackButton.disabled = true;
    eduCard.classList.remove('is-open');

    if (closeTimer) window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      eduCard.classList.remove('is-fullscreen');
      eduCard.classList.remove('is-closing');
      eduCard.removeAttribute('style');
      eduCard.classList.remove('is-flipped');
      setEducationFlip(false);
      if (educationBackContent) educationBackContent.scrollTop = 0;
      if (educationCardPlaceholder && educationCardPlaceholder.parentNode) {
        educationCardPlaceholder.parentNode.insertBefore(eduCard, educationCardPlaceholder);
        educationCardPlaceholder.remove();
      }
      educationCardPlaceholder = null;
      if (eduBackButton) eduBackButton.disabled = false;
      document.body.style.overflow = bodyOverflowBeforeOpen;
      eduCard.focus();
      closeTimer = null;
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 650);
  };

  eduCard.addEventListener('click', () => {
    if (!eduCard.classList.contains('is-fullscreen')) openEducationBack();
  });

  eduCard.addEventListener('keydown', (event) => {
    if (event.target !== eduCard) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openEducationBack();
    }
  });

  if (eduBackButton) {
    eduBackButton.addEventListener('click', (event) => {
      event.stopPropagation();
      closeEducationBack();
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && eduCard.classList.contains('is-fullscreen')) {
      closeEducationBack();
    }
  });
}