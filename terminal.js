/**
 * terminal.js — Interactive Terminal Emulator
 * ─────────────────────────────────────────────
 * Supports: help, about, skills, projects, experience,
 * contact, neofetch, whoami, open, ls, cat, pwd, clear,
 * echo, date, sudo, rm, and more.
 */

export class Terminal {
  constructor(windowManager) {
    this.wm = windowManager;
    this.output = document.getElementById('terminal-output');
    this.input  = document.getElementById('terminal-input');
    this.history = [];
    this.histIdx = -1;

    if (!this.input) return;

    this.input.addEventListener('keydown', (e) => this._onKey(e));

    /* Focus input when clicking anywhere in the terminal body */
    const body = document.querySelector('.window-body--terminal');
    if (body) body.addEventListener('click', () => this.input.focus());

    /* Welcome message */
    this._print('Welcome to PortfolioOS Terminal v1.0.0', 'cmd-success');
    this._print('Type "help" to see available commands.\n');
  }

  /* ── Keydown handler ── */
  _onKey(e) {
    if (e.key === 'Enter') {
      const raw = this.input.value.trim();
      this.input.value = '';
      if (raw) { this.history.push(raw); this.histIdx = this.history.length; }
      this._print(`visitor@portfolio ~ $ ${raw}`, 'cmd-line');
      this._exec(raw);
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (this.histIdx > 0) { this.histIdx--; this.input.value = this.history[this.histIdx]; }
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (this.histIdx < this.history.length - 1) { this.histIdx++; this.input.value = this.history[this.histIdx]; }
      else { this.histIdx = this.history.length; this.input.value = ''; }
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      this._autocomplete();
    }
  }

  /* ── Print a line to the output ── */
  _print(text, cls = '') {
    const el = document.createElement('div');
    el.textContent = text;
    if (cls) el.className = cls;
    this.output.appendChild(el);
    this.output.scrollTop = this.output.scrollHeight;
  }

  /* ── Tab-autocomplete ── */
  _autocomplete() {
    const val = this.input.value;
    const cmds = ['help','about','skills','projects','experience','contact','neofetch','whoami',
                  'open','ls','cat','pwd','clear','echo','date','sudo','rm','history'];
    const match = cmds.filter(c => c.startsWith(val));
    if (match.length === 1) this.input.value = match[0];
    else if (match.length > 1) this._print(match.join('  '));
  }

  /* ── Execute a command ── */
  _exec(raw) {
    if (!raw) return;
    const [cmd, ...args] = raw.split(' ');
    const lc = cmd.toLowerCase();

    const handlers = {
      help: () => this._print(
`Available commands:
  about       — Who I am
  skills      — Technical skills
  projects    — My work
  experience  — Where I've worked
  contact     — Get in touch
  neofetch    — System info
  whoami      — Current user
  open <app>  — Launch an app  (about, projects, skills, experience, contact, terminal)
  ls          — List sections
  cat <file>  — Read a file  (try: README.md)
  pwd         — Working directory
  clear       — Clear screen
  echo <msg>  — Print text
  date        — Current date
  history     — Command history
  help        — This message`),

      about: () => this._print(
`╭──────────────────────────────────────╮
│            ALEX  CHEN                │
│        Software Developer            │
╰──────────────────────────────────────╯

CS student passionate about the intersection
of design and technology. I build robust,
scalable applications with modern web tech.

  → 15+ projects completed
  → 3+ years of coding experience
  → 8 technologies mastered
  → 500+ GitHub contributions`),

      skills: () => this._print(
`LANGUAGES        FRAMEWORKS       TOOLS
─────────        ──────────       ─────
JavaScript ████░ React     ████░  Git     ████░
TypeScript ████░ Next.js   ████░  Docker  ███░░
Python     ████░ Node.js   ████░  AWS     ███░░
Java       ███░░ Tailwind  ████░  Figma   ████░
C++        ███░░ Express   ███░░  Firebase███░░`),

      projects: () => this._print(
`PROJECT          STACK                     STATUS
───────          ─────                     ──────
CloudSync        React, Node, MongoDB      ● Live
NeuralVision     Python, TensorFlow        ● Live
DataPulse        Next.js, D3.js, Postgres  ● Live
SoundScape       React Native, Firebase    ○ Beta`),

      experience: () => this._print(
`TIMELINE
────────
2025–Now    Software Engineering Intern  @ TechNova Labs
2024–2025   Frontend Developer           @ PixelCraft Studio
2023–2024   Open Source Contributor       @ Various Projects`),

      contact: () => this._print(
`GET IN TOUCH
────────────
  Email:    alex@example.com
  GitHub:   github.com/alexchen
  LinkedIn: linkedin.com/in/alexchen
  Twitter:  @alexchen_dev

Or type: open contact`),

      neofetch: () => this._print(
`     ╭──────╮      visitor@portfolioos
     │ ◆ OS │      ──────────────────
     ╰──────╯      OS:        PortfolioOS v1.0.0
    ╱        ╲     Host:      Alex Chen
   ╱   ╭──╮   ╲   Kernel:    JavaScript ES2024
  │    │AC│    │   Shell:     Terminal.app v1.0
   ╲   ╰──╯   ╱   Engine:    Three.js r170
    ╲        ╱     WM:        Custom WindowManager
     ╰──────╯      Theme:     Dark Nebula
                   Icons:     Emoji Pack v15
                   CPU:       Your Browser™
                   Memory:    Unlimited Ambition`),

      whoami: () => this._print('visitor — Welcome to my portfolio! 👋'),

      clear: () => { this.output.innerHTML = ''; },

      date: () => this._print(new Date().toString()),

      echo: () => this._print(args.join(' ') || ''),

      pwd: () => this._print('/home/visitor'),

      ls: () => this._print('about/  projects/  skills/  experience/  contact/  terminal/  README.md'),

      cat: () => {
        const f = (args[0] || '').toLowerCase();
        if (f === 'readme.md') {
          this._print(
`# Alex Chen — Portfolio

Welcome to my interactive portfolio OS.
Explore the apps in the dock or use the terminal.

Built with Three.js, Vanilla JS, and lots of ☕`);
        } else {
          this._print(`cat: ${args[0] || '(no file)'}: No such file or directory`, 'cmd-error');
        }
      },

      open: () => {
        const app = (args[0] || '').toLowerCase();
        const valid = ['about','terminal','projects','skills','experience','contact'];
        if (valid.includes(app)) {
          this.wm.openWindow(app);
          this._print(`Opening ${app}...`, 'cmd-success');
        } else {
          this._print(`Usage: open <app>\nAvailable: ${valid.join(', ')}`, 'cmd-error');
        }
      },

      history: () => {
        this.history.forEach((h, i) => this._print(`  ${i + 1}  ${h}`));
      },

      sudo: () => this._print('Nice try 😏 — you don\'t have root access here.', 'cmd-error'),
      rm:   () => this._print('🚫 Permission denied. This portfolio is permanent!', 'cmd-error'),
      exit: () => { this.wm.closeWindow('terminal'); },
    };

    if (handlers[lc]) {
      handlers[lc]();
    } else {
      this._print(`command not found: ${cmd}. Type 'help' for available commands.`, 'cmd-error');
    }
  }
}
