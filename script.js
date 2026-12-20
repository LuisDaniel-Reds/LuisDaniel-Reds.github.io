window.__ok = true;

/* Splash */
window.addEventListener('DOMContentLoaded', () => {
  const splash = document.getElementById('splash');
  if (splash) {
    setTimeout(() => splash.classList.add('is-hidden'), 650);
  }
});

/* Theme picker */
(function () {
  const buttons = document.querySelectorAll('[data-theme-choice]');
  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem('portfolio-theme', theme); } catch (e) {}
    buttons.forEach(btn => {
      btn.setAttribute('aria-pressed', String(btn.dataset.themeChoice === theme));
    });
  }
  const current = document.documentElement.getAttribute('data-theme') || 'dark';
  setTheme(current);
  buttons.forEach(btn => {
    btn.addEventListener('click', () => setTheme(btn.dataset.themeChoice));
  });
})();

/* Typewriter */
(function () {
  document.querySelectorAll('[data-typewriter]').forEach(el => {
    const text = el.textContent;
    el.textContent = '';
    let i = 0;
    const timer = setInterval(() => {
      el.textContent += text[i++];
      if (i >= text.length) clearInterval(timer);
    }, 35);
  });
})();

/* Fallback para íconos de habilidades */
document.querySelectorAll('.app-icon-box img').forEach(img => {
  img.addEventListener('error', () => {
    img.style.display = 'none';
    const fb = img.nextElementSibling;
    if (fb) fb.style.display = 'inline';
  });
});

/* Carrusel de certificaciones */
(function () {
  const viewport = document.getElementById('certsViewport');
  const prev = document.getElementById('certPrev');
  const next = document.getElementById('certNext');
  if (!viewport || !prev || !next) return;
  prev.addEventListener('click', () => viewport.scrollBy({ left: -290, behavior: 'smooth' }));
  next.addEventListener('click', () => viewport.scrollBy({ left: 290, behavior: 'smooth' }));
})();

/* Mini ventana (Modal) de Evidencia en Campo */
(function () {
  const modal = document.getElementById('evidenciaModal');
  const openBtn = document.getElementById('openEvidencia');
  const body = document.getElementById('evModalBody');
  const tabs = modal ? modal.querySelectorAll('.ev-tab') : [];
  const cache = {};
  const REPO = 'LuisDaniel-Reds/evidencia-campo-redes';

  if (!modal || !openBtn || !body) return;

  async function loadFolder(folder) {
    body.innerHTML = '<p class="ev-status">Cargando fotos...</p>';

    if (!cache[folder]) {
      try {
        const res = await fetch(`https://api.github.com/repos/${REPO}/contents/${folder}`);
        if (!res.ok) throw new Error('Error al consultar GitHub');
        const files = await res.json();
        cache[folder] = Array.isArray(files)
          ? files.filter(f => f.type === 'file' && /\.(jpe?g|png|webp|gif)$/i.test(f.name))
          : [];
      } catch (err) {
        body.innerHTML = `<p class="ev-status">No se pudieron cargar las fotos. <a href="https://github.com/${REPO}/tree/main/${folder}" target="_blank" rel="noopener noreferrer">Abrir carpeta en GitHub</a></p>`;
        return;
      }
    }

    const imgs = cache[folder];
    if (!imgs.length) {
      body.innerHTML = '<p class="ev-status">No hay imágenes en esta carpeta todavía.</p>';
      return;
    }

    body.innerHTML = imgs.map(file => `
      <a href="${file.download_url}" target="_blank" rel="noopener noreferrer" title="${file.name}">
        <img src="${file.download_url}" alt="${file.name}" loading="lazy">
      </a>
    `).join('');
  }

  function openModal() {
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    const activeTab = modal.querySelector('.ev-tab.active');
    if (activeTab) loadFolder(activeTab.dataset.folder);
  }

  function closeModal() {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  openBtn.addEventListener('click', openModal);

  modal.querySelectorAll('[data-close-modal]').forEach(el => {
    el.addEventListener('click', closeModal);
  });

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
  });

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      loadFolder(tab.dataset.folder);
    });
  });
})();