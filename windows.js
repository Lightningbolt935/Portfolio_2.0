/**
 * windows.js — Window Manager
 * ─────────────────────────────────────────────
 * Manages window open/close/minimize/maximize,
 * z-index stacking, and drag-to-move.
 */

export class WindowManager {
  constructor() {
    this.zIndex = 10;
    this.windows = {};
    this.dragState = null;

    this._initWindows();
    this._initDragging();
  }

  /* ── Discover all windows in the DOM ── */
  _initWindows() {
    document.querySelectorAll('.window').forEach((el) => {
      const app = el.dataset.app;
      this.windows[app] = {
        el,
        isOpen: false,
        isMinimized: false,
        isMaximized: false,
        posSet: false,
      };

      /* Traffic-light buttons */
      el.querySelectorAll('.tl').forEach((btn) => {
        btn.addEventListener('mousedown', (e) => e.stopPropagation());
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const action = btn.dataset.action;
          if (action === 'close')    this.closeWindow(app);
          if (action === 'minimize') this.minimizeWindow(app);
          if (action === 'maximize') this.toggleMaximize(app);
        });
      });

      /* Focus on any mousedown inside the window */
      el.addEventListener('mousedown', () => this.focusWindow(app));
    });
  }

  /* ── Open (or restore) a window ── */
  openWindow(app) {
    const w = this.windows[app];
    if (!w) return;

    /* Already visible → just focus */
    if (w.isOpen && !w.isMinimized) {
      this.focusWindow(app);
      return;
    }

    /* Restore from minimise */
    if (w.isMinimized) {
      w.el.style.display = 'flex';
      w.el.classList.add('window-animating');
      void w.el.offsetWidth; // Force layout
      w.el.classList.remove('minimizing');
      w.isMinimized = false;
      setTimeout(() => w.el.classList.remove('window-animating'), 450);
      this.focusWindow(app);
      return;
    }

    /* First-time positioning: cascade from centre */
    if (!w.posSet) {
      const openCount = Object.values(this.windows).filter((o) => o.isOpen).length;
      const elW = w.el.offsetWidth || 480;
      const elH = w.el.offsetHeight || 340;
      const x = Math.max(60, (window.innerWidth - elW) / 2 + openCount * 28);
      const y = Math.max(40, (window.innerHeight - elH) / 2 - 30 + openCount * 28);
      w.el.style.left = x + 'px';
      w.el.style.top  = y + 'px';
      w.posSet = true;
    }

    w.el.style.display = 'flex';
    
    /* Calculate scale-up origin from dock or desktop icon */
    const dockItem = document.querySelector(`.dock-item[data-app="${app}"]`) || document.querySelector(`.desktop-icon[data-app="${app}"]`);
    if (dockItem) {
      const winRect = w.el.getBoundingClientRect();
      const dockRect = dockItem.getBoundingClientRect();
      const transX = dockRect.left + dockRect.width / 2 - (winRect.left + winRect.width / 2);
      const transY = dockRect.top + dockRect.height / 2 - (winRect.top + winRect.height / 2);
      w.el.style.setProperty('--min-x', transX + 'px');
      w.el.style.setProperty('--min-y', transY + 'px');
    } else {
      w.el.style.setProperty('--min-x', '0px');
      w.el.style.setProperty('--min-y', '50px');
    }

    w.el.classList.add('window-animating');
    setTimeout(() => {
      w.el.classList.remove('window-animating');
    }, 550);

    w.isOpen = true;
    this.focusWindow(app);
    this._updateDock();
    this._updateMenuTitle(app);

    /* Bounce the dock icon */
    this._bounceDockIcon(app);

    /* If skills window, animate bars after render */
    if (app === 'skills') {
      setTimeout(() => this._animateVisibleBars(), 100);
    }
  }

  /* ── Close ── */
  closeWindow(app) {
    const w = this.windows[app];
    if (!w) return;
    
    w.el.classList.add('closing');
    
    setTimeout(() => {
      w.el.style.display = 'none';
      w.el.classList.remove('maximized', 'minimizing', 'closing');
      w.isOpen = w.isMinimized = w.isMaximized = false;
      this._updateDock();
      this._updateMenuTitle(null);
    }, 250);
  }

  /* ── Minimise (animate to dock) ── */
  minimizeWindow(app) {
    const w = this.windows[app];
    if (!w) return;
    
    const dockItem = document.querySelector(`.dock-item[data-app="${app}"]`) || document.querySelector(`.desktop-icon[data-app="${app}"]`);
    if (dockItem) {
      const winRect = w.el.getBoundingClientRect();
      const dockRect = dockItem.getBoundingClientRect();
      const transX = dockRect.left + dockRect.width / 2 - (winRect.left + winRect.width / 2);
      const transY = dockRect.top + dockRect.height / 2 - (winRect.top + winRect.height / 2);
      w.el.style.setProperty('--min-x', transX + 'px');
      w.el.style.setProperty('--min-y', transY + 'px');
    } else {
      w.el.style.setProperty('--min-x', '0px');
      w.el.style.setProperty('--min-y', '500px');
    }
    
    w.el.classList.add('window-animating');
    w.el.classList.add('minimizing');
    w.isMinimized = true;
    
    setTimeout(() => {
      w.el.style.display = 'none';
      w.el.classList.remove('minimizing', 'window-animating');
    }, 450);
  }

  /* ── Maximise toggle ── */
  toggleMaximize(app) {
    const w = this.windows[app];
    if (!w) return;
    w.isMaximized = !w.isMaximized;
    w.el.classList.toggle('maximized', w.isMaximized);
  }

  /* ── Focus (bring to front) ── */
  focusWindow(app) {
    const w = this.windows[app];
    if (!w) return;
    Object.values(this.windows).forEach((o) => o.el.classList.remove('focused'));
    this.zIndex++;
    w.el.style.zIndex = this.zIndex;
    w.el.classList.add('focused');
    this._updateMenuTitle(app);
  }

  /* ── Dock dot indicators ── */
  _updateDock() {
    document.querySelectorAll('.dock-item[data-app]').forEach((item) => {
      const app = item.dataset.app;
      const w = this.windows[app];
      item.classList.toggle('open', w ? w.isOpen : false);
    });
  }

  /* ── Menu bar app name ── */
  _updateMenuTitle(app) {
    const el = document.getElementById('menu-app-name');
    if (!el) return;
    const names = {
      about: 'About Me', terminal: 'Terminal', projects: 'Finder',
      skills: 'Skills Monitor', experience: 'Notes', contact: 'Mail',
    };
    el.textContent = app ? (names[app] || 'Finder') : 'Finder';
  }

  /* ── Bounce dock icon on open ── */
  _bounceDockIcon(app) {
    const item = document.querySelector(`.dock-item[data-app="${app}"]`);
    if (!item) return;
    item.classList.add('bouncing');
    setTimeout(() => item.classList.remove('bouncing'), 650);
  }

  /* ── Animate skill bars that are currently visible ── */
  _animateVisibleBars() {
    document.querySelectorAll('.monitor-panel.active .monitor-fill').forEach((bar) => {
      const level = bar.dataset.level;
      bar.style.width = '0%';
      requestAnimationFrame(() => {
        requestAnimationFrame(() => { bar.style.width = level + '%'; });
      });
    });
  }

  /* ── Drag-to-move via title bars ── */
  _initDragging() {
    document.addEventListener('mousedown', (e) => {
      const titlebar = e.target.closest('[data-drag="true"]');
      if (!titlebar) return;
      const win = titlebar.closest('.window');
      if (!win || win.classList.contains('maximized')) return;

      e.preventDefault();
      const rect = win.getBoundingClientRect();
      this.dragState = { win, offX: e.clientX - rect.left, offY: e.clientY - rect.top };
      win.style.transition = 'none';
    });

    document.addEventListener('mousemove', (e) => {
      if (!this.dragState) return;
      const { win, offX, offY } = this.dragState;
      win.style.left = Math.max(0, Math.min(e.clientX - offX, window.innerWidth - 80)) + 'px';
      win.style.top  = Math.max(28, Math.min(e.clientY - offY, window.innerHeight - 40)) + 'px';
    });

    document.addEventListener('mouseup', () => {
      if (this.dragState) {
        this.dragState.win.style.transition = '';
        this.dragState = null;
      }
    });
  }
}
