// ===== AI News Widget =====
const API_BASE_WIDGET = "http://127.0.0.1:8000";

const widget = document.getElementById('ai-widget');
const widgetBody = document.getElementById('ai-widget-body');

// ---- Spawn at Hero's bottom-right corner ----
function spawnAtHero() {
  const hero = document.getElementById('hero');
  if (!hero) {
    console.error('AI Widget: #hero not found');
    return;
  }
  const rect = hero.getBoundingClientRect();
  const left = rect.right + window.scrollX - 240;
  const top = rect.bottom + window.scrollY - 140;
  widget.style.left = `${left}px`;
  widget.style.top = `${top}px`;
  console.log('AI Widget spawned at', left, top);
}

// Wait until layout is fully ready before measuring Hero's position
window.addEventListener('load', spawnAtHero);

// ---- Fetch live headlines ----
function loadHeadlines() {
  fetch(`${API_BASE_WIDGET}/api/ai-news`)
    .then(res => {
      if (!res.ok) throw new Error(`Server responded ${res.status}`);
      return res.json();
    })
    .then(data => {
      widgetBody.innerHTML = '';
      data.headlines.forEach(item => {
        const a = document.createElement('a');
        a.href = item.link;
        a.target = '_blank';
        a.className = 'ai-widget-headline';
        a.textContent = item.title;
        widgetBody.appendChild(a);
      });
    })
    .catch(err => {
      console.error('AI Widget fetch failed:', err);
      widgetBody.innerHTML = '<p class="ai-widget-loading">Unable to load news</p>';
    });
}
loadHeadlines();

// ---- Drag logic: double-click, then drag; trackpad movement ends on the next click ----
let isDragging = false;
let isStickyDragging = false;
let isSecondPressDrag = false;
let draggedOnSecondPress = false;
let dragStartX = 0, dragStartY = 0;
let offsetX = 0, offsetY = 0;

widget.addEventListener('mousemove', (e) => {
  if (isDragging) return;

  const rect = widget.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
  const y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;

  widget.style.transform =
    `perspective(900px) rotateX(${-y * 10}deg) rotateY(${x * 10}deg) rotateZ(-3deg)`;
});

widget.addEventListener('mouseleave', () => {
  widget.style.transform = '';
});

widget.addEventListener('mousedown', (e) => {
  if (isStickyDragging || e.detail !== 2) return;

  isDragging = true;
  isSecondPressDrag = true;
  draggedOnSecondPress = false;
  dragStartX = e.clientX;
  dragStartY = e.clientY;
  widget.style.transform = '';
  widget.classList.add('dragging');

  const rect = widget.getBoundingClientRect();
  offsetX = e.clientX - rect.left;
  offsetY = e.clientY - rect.top;

  e.preventDefault();
});

window.addEventListener('mousedown', () => {
  if (!isStickyDragging) return;
  isStickyDragging = false;
  isDragging = false;
  widget.classList.remove('dragging');
  snapToSection();
});

window.addEventListener('mousemove', (e) => {
  if (!isDragging) return;
  const deltaX = e.clientX - dragStartX;
  const deltaY = e.clientY - dragStartY;
  if ((e.buttons & 1) && deltaX * deltaX + deltaY * deltaY > 16) {
    draggedOnSecondPress = true;
  }
  widget.style.left = `${e.clientX - offsetX + window.scrollX}px`;
  widget.style.top = `${e.clientY - offsetY + window.scrollY}px`;
});

window.addEventListener('mouseup', () => {
  if (isDragging) {
    if (isSecondPressDrag) {
      setTimeout(() => {
        if (!isSecondPressDrag) return;
        isSecondPressDrag = false;
        isDragging = false;
        widget.classList.remove('dragging');
        snapToSection();
      }, 0);
      return;
    }

    isDragging = false;
    widget.classList.remove('dragging');
    snapToSection();
  }
});

widget.addEventListener('dblclick', (e) => {
  isSecondPressDrag = false;
  if (draggedOnSecondPress) {
    draggedOnSecondPress = false;
    isDragging = false;
    widget.classList.remove('dragging');
    snapToSection();
    return;
  }

  isDragging = true;
  isStickyDragging = true;
  widget.style.transform = '';
  widget.classList.add('dragging');
  const rect = widget.getBoundingClientRect();
  offsetX = e.clientX - rect.left;
  offsetY = e.clientY - rect.top;
});

// ---- Snap to bottom-right of whichever section it's dropped in ----
function snapToSection() {
  const widgetRect = widget.getBoundingClientRect();
  const centerY = widgetRect.top + widgetRect.height / 2 + window.scrollY;

  const sections = document.querySelectorAll('section');
  let currentSection = null;

  sections.forEach(sec => {
    const rect = sec.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    const bottom = rect.bottom + window.scrollY;
    if (centerY >= top && centerY <= bottom) {
      currentSection = sec;
    }
  });

  if (!currentSection) return;

  const aiCard = document.querySelector('.fan-card[data-index="0"]');
  if (aiCard) {
    const cardRect = aiCard.getBoundingClientRect();
    const overlaps =
      widgetRect.left < cardRect.right &&
      widgetRect.right > cardRect.left &&
      widgetRect.top < cardRect.bottom &&
      widgetRect.bottom > cardRect.top;

    if (overlaps) {
      mergeIntoCard(aiCard);
      return;
    }
  }

  const secRect = currentSection.getBoundingClientRect();
  const targetLeft = secRect.right + window.scrollX - widgetRect.width - 24;
  const targetTop = secRect.bottom + window.scrollY - widgetRect.height - 24;

  widget.style.left = `${targetLeft}px`;
  widget.style.top = `${targetTop}px`;
}

function mergeIntoCard(card) {
  const cardRect = card.getBoundingClientRect();
  widget.style.left = `${cardRect.left + window.scrollX}px`;
  widget.style.top = `${cardRect.top + window.scrollY}px`;
  widget.classList.add('merging');
  setTimeout(() => {
    widget.style.display = 'none';
  }, 300);
}
