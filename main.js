/**
 * main.js — PortfolioOS Entry Point
 * ─────────────────────────────────────────────
 * Boot sequence → Desktop initialisation →
 * Dock magnification, context menu, clock,
 * and all interactive wiring.
 */

import { initWallpaper } from './wallpaper.js';
import { WindowManager } from './windows.js';
import { Terminal } from './terminal.js';

/* ── Helpers ── */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ── DOM Ready ── */
document.addEventListener('DOMContentLoaded', () => {
  runBootSequence().then(initDesktop);
});

/* ============================================================
   BOOT SEQUENCE
   ============================================================ */
async function runBootSequence() {
  const screen = document.getElementById('boot-screen');
  const text   = document.getElementById('boot-text');
  const loader = document.getElementById('boot-loader');
  const fill   = document.getElementById('boot-loader-fill');

  const lines = [
    'PortfolioOS v1.0.0',
    'Copyright (c) 2025 Alex Chen. All rights reserved.',
    '',
    '[  0.001] Initializing system...',
    '[  0.124] Loading creative modules.......... OK',
    '[  0.256] Mounting portfolio filesystem...... OK',
    '[  0.389] Starting window manager........... OK',
    '[  0.512] Loading applications.............. OK',
    '[  0.748] Establishing neural pathways...... OK',
    '',
    'All systems nominal. Welcome to PortfolioOS.',
  ];

  for (const line of lines) {
    text.textContent += line + '\n';
    await sleep(line === '' ? 60 : 120);
  }

  loader.classList.add('visible');
  await sleep(150);
  fill.style.width = '100%';
  await sleep(1000);

  screen.classList.add('hidden');
  document.getElementById('desktop').style.opacity = '1';
  await sleep(300);
}

/* ============================================================
   DESKTOP INITIALISATION
   ============================================================ */
function initDesktop() {
  /* Start the wallpaper */
  initWallpaper();

  /* Clock */
  initClock();

  /* Window Manager & Terminal */
  const wm = new WindowManager();
  const terminal = new Terminal(wm);

  /* ── Desktop icons (double-click to open) ── */
  const desktop = document.getElementById('desktop');

  document.querySelectorAll('.desktop-icon').forEach((icon) => {
    icon.addEventListener('click', () => {
      document.querySelectorAll('.desktop-icon').forEach((i) => i.classList.remove('selected'));
      icon.classList.add('selected');
    });
    icon.addEventListener('dblclick', () => wm.openWindow(icon.dataset.app));
  });

  /* Deselect icons when clicking bare desktop */
  desktop.addEventListener('click', (e) => {
    if (e.target === desktop || e.target.id === 'wallpaper-canvas') {
      document.querySelectorAll('.desktop-icon').forEach((i) => i.classList.remove('selected'));
    }
  });

  /* ── Dock clicks ── */
  document.querySelectorAll('.dock-item[data-app]').forEach((item) => {
    item.addEventListener('click', () => wm.openWindow(item.dataset.app));
  });

  /* ── Dock magnification ── */
  initDockMagnification();

  /* ── Context menu ── */
  initContextMenu(wm);

  /* ── Notes sidebar ── */
  document.querySelectorAll('.notes-item').forEach((item) => {
    item.addEventListener('click', () => {
      const id = item.dataset.note;
      document.querySelectorAll('.notes-item').forEach((n) => n.classList.remove('active'));
      document.querySelectorAll('.notes-content').forEach((c) => c.classList.remove('active'));
      item.classList.add('active');
      document.querySelector(`[data-note-content="${id}"]`)?.classList.add('active');
    });
  });

  /* ── Skills monitor tabs ── */
  document.querySelectorAll('.monitor-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const panel = tab.dataset.tab;
      document.querySelectorAll('.monitor-tab').forEach((t) => t.classList.remove('active'));
      document.querySelectorAll('.monitor-panel').forEach((p) => p.classList.remove('active'));
      tab.classList.add('active');
      document.querySelector(`[data-panel="${panel}"]`)?.classList.add('active');
      animateSkillBars();
    });
  });

  /* ── Finder sidebar filter ── */
  document.querySelectorAll('.finder-sidebar-item').forEach((item) => {
    item.addEventListener('click', () => {
      document.querySelectorAll('.finder-sidebar-item').forEach((i) => i.classList.remove('active'));
      item.classList.add('active');
      const filter = item.dataset.filter;
      let count = 0;
      document.querySelectorAll('.finder-item').forEach((fi) => {
        const show = filter === 'all' || fi.dataset.cat === filter;
        fi.style.display = show ? '' : 'none';
        if (show) count++;
      });
      const el = document.getElementById('finder-count');
      if (el) el.textContent = `${count} item${count !== 1 ? 's' : ''}`;
    });
  });

  /* ── Mail send ── */
  const mailBtn = document.getElementById('mail-send');
  if (mailBtn) {
    mailBtn.addEventListener('click', () => {
      mailBtn.innerHTML = '✓ Sent!';
      mailBtn.classList.add('sent');
      setTimeout(() => {
        mailBtn.innerHTML = '<span class="mail-send-icon">↑</span> Send';
        mailBtn.classList.remove('sent');
      }, 2500);
    });
  }

  /* ── Auto-open About window after boot ── */
  setTimeout(() => wm.openWindow('about'), 400);
}

/* ============================================================
   CLOCK
   ============================================================ */
function initClock() {
  const el = document.getElementById('menu-clock');
  if (!el) return;
  const update = () => {
    el.textContent = new Date().toLocaleTimeString('en-US', {
      hour: '2-digit', minute: '2-digit', hour12: true,
    });
  };
  update();
  setInterval(update, 10_000);
}

/* ============================================================
   DOCK MAGNIFICATION
   ============================================================ */
function initDockMagnification() {
  const dock  = document.getElementById('dock');
  const items = dock.querySelectorAll('.dock-item');

  dock.addEventListener('mousemove', (e) => {
    items.forEach((item) => {
      const rect = item.getBoundingClientRect();
      const cx   = rect.left + rect.width / 2;
      const dist = Math.abs(e.clientX - cx);
      const maxD = 130;
      const maxS = 1.45;

      const iconEl = item.querySelector('.dock-icon');
      if (dist < maxD) {
        const s = 1 + (maxS - 1) * Math.cos((dist / maxD) * Math.PI * 0.5);
        const lift = (s - 1) * 14;
        iconEl.style.transform = `scale(${s}) translateY(-${lift}px)`;
      } else {
        iconEl.style.transform = '';
      }
    });
  });

  dock.addEventListener('mouseleave', () => {
    items.forEach((item) => {
      item.querySelector('.dock-icon').style.transform = '';
    });
  });
}

/* ============================================================
   CONTEXT MENU
   ============================================================ */
function initContextMenu(wm) {
  const ctx     = document.getElementById('context-menu');
  const desktop = document.getElementById('desktop');
  let wpIdx = 0;

  desktop.addEventListener('contextmenu', (e) => {
    const onDesktop = e.target === desktop
      || e.target.id === 'wallpaper-canvas'
      || e.target.closest('.desktop-icons');
    if (!onDesktop) return;

    e.preventDefault();
    ctx.style.display = 'block';
    ctx.style.left = Math.min(e.clientX, window.innerWidth - 220) + 'px';
    ctx.style.top  = Math.min(e.clientY, window.innerHeight - 180) + 'px';
  });

  document.addEventListener('click', () => { ctx.style.display = 'none'; });

  document.getElementById('ctx-about')?.addEventListener('click', () => {
    wm.openWindow('about');
  });

  document.getElementById('ctx-open-terminal')?.addEventListener('click', () => {
    wm.openWindow('terminal');
  });

  document.getElementById('ctx-wallpaper')?.addEventListener('click', () => {
    wpIdx++;
    document.dispatchEvent(new CustomEvent('changeWallpaper', { detail: wpIdx }));
  });

  document.getElementById('ctx-github')?.addEventListener('click', () => {
    window.open('https://github.com', '_blank');
  });
}

/* ============================================================
   SKILL BARS — animate visible bars
   ============================================================ */
function animateSkillBars() {
  document.querySelectorAll('.monitor-panel.active .monitor-fill').forEach((bar) => {
    const level = bar.dataset.level;
    bar.style.width = '0%';
    requestAnimationFrame(() => {
      requestAnimationFrame(() => { bar.style.width = level + '%'; });
    });
  });
}
