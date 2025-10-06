// Typing loader for "Sai Reddy"
(function () {
  const NAME = "Sai Reddy";
  const typingEl = document.getElementById('typing-text');
  const caret = document.querySelector('.caret');
  const loader = document.getElementById('loader');
  const header = document.querySelector('.site-header');
  const main = document.getElementById('content');
  const footer = document.querySelector('.site-footer');

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function typeText(text, onDone) {
    if (!typingEl) return onDone?.();
    let i = 0;
    const speed = 100; // ms per char
    function step() {
      typingEl.textContent = text.slice(0, i + 1);
      i++;
      if (i < text.length) {
        setTimeout(step, prefersReduced ? 0 : speed);
      } else {
        onDone?.();
      }

  // Maintain top padding equal to header height for fixed header
  function updateHeaderSpace() {
    const hdr = header;
    if (!hdr) return;
    const h = Math.ceil(hdr.getBoundingClientRect().height);
    document.documentElement.style.setProperty('--header-h', h + 'px');
  }

  window.addEventListener('resize', () => {
    updateHeaderSpace();
  });
    }
    if (prefersReduced) {
      typingEl.textContent = text;
      onDone?.();
    } else {
      setTimeout(step, 400);
    }
  }

  function reveal() {
    if (!loader) return;
    loader.classList.add('hidden-out');
    setTimeout(() => {
      loader.remove();
      [header, main, footer].forEach((el) => {
        if (!el) return;
        el.hidden = false;
        el.classList.add('revealed');
      });
      const yearEl = document.getElementById('year');
      if (yearEl) yearEl.textContent = new Date().getFullYear();
      // After reveal, start code typing in hero editor
      startCodeTyping();
      // After reveal, compute header height padding for fixed header
      updateHeaderSpace();
    }, prefersReduced ? 0 : 650);
  }

  // Start typing when DOM is ready
  document.addEventListener('DOMContentLoaded', () => {
    typeText(NAME, () => setTimeout(reveal, prefersReduced ? 0 : 500));

    // Mobile nav toggle
    const toggle = document.querySelector('.nav-toggle');
    const menu = document.getElementById('nav-menu');
    if (toggle && menu) {
      toggle.addEventListener('click', () => {
        const open = toggle.getAttribute('aria-expanded') === 'true';
        toggle.setAttribute('aria-expanded', String(!open));
        menu.style.display = open ? 'none' : 'flex';
        // Header height might change when menu opens on mobile
        requestAnimationFrame(updateHeaderSpace);
      });
    }

    // Make entire project tiles clickable to their GitHub links
    const tiles = document.querySelectorAll('.gallery .tile');
    tiles.forEach((tile) => {
      const link = tile.querySelector('a[href]');
      if (!link) return;
      tile.addEventListener('click', (e) => {
        // Avoid double-trigger if clicking directly on the anchor or other interactive elements
        const target = e.target;
        if (target.closest('a, button, input, textarea, select')) return;
        const href = link.getAttribute('href');
        const targetAttr = link.getAttribute('target') || '_self';
        window.open(href, targetAttr);
      });
      // Keyboard accessibility
      tile.setAttribute('tabindex', '0');
      tile.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const href = link.getAttribute('href');
          const targetAttr = link.getAttribute('target') || '_self';
          window.open(href, targetAttr);
        }
      });
    });

    // Education section: scroll reveal each timeline item with stagger
    const eduItems = document.querySelectorAll('#education .edu-item');
    if (eduItems.length) {
      if (prefersReduced) {
        eduItems.forEach((el) => el.classList.add('edu-show'));
      } else {
        eduItems.forEach((el, i) => {
          el.classList.add('edu-hide');
          // Stagger in order as they appear in DOM
          el.style.setProperty('--stagger', `${i * 120}ms`);
        });

        const io = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              const el = entry.target;
              el.classList.remove('edu-hide');
              el.classList.add('edu-show');
              io.unobserve(el);
            }
          });
        }, { root: null, rootMargin: '0px 0px -10% 0px', threshold: 0.15 });

        eduItems.forEach((el) => io.observe(el));
      }
    }

    // Active section detection to switch themed backgrounds
    const sections = Array.from(document.querySelectorAll('main > section.section'));
    if (sections.length) {
      const bodyEl = document.body;
      let current = '';
      const visibility = new Map();
      const thresholds = Array.from({ length: 11 }, (_, i) => i / 10);
      const obs = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          const id = entry.target.id;
          visibility.set(id, entry.intersectionRatio);
        });
        // choose the most visible section
        let bestId = current;
        let bestRatio = -1;
        visibility.forEach((ratio, id) => {
          if (ratio > bestRatio) { bestRatio = ratio; bestId = id; }
        });
        if (bestId && bestId !== current) {
          current = bestId;
          bodyEl.setAttribute('data-section', bestId);
        }
      }, { root: null, rootMargin: '0px 0px -20% 0px', threshold: thresholds });

      sections.forEach((sec) => obs.observe(sec));
    }

    // Contact form submit
    const form = document.getElementById('contact-form');
    if (form) {
      const statusEl = document.getElementById('form-status');
      const submitBtn = form.querySelector('button[type="submit"]');
      const endpoint = form.getAttribute('data-endpoint')?.trim();

      function setStatus(type, msg) {
        if (!statusEl) return;
        statusEl.className = `form-status ${type}`;
        statusEl.textContent = msg;
      }

      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);
        // Honeypot
        if (fd.get('_gotcha')) {
          setStatus('success', 'Message sent.');
          form.reset();
          return;
        }

        const name = String(fd.get('name') || '').trim();
        const email = String(fd.get('email') || '').trim();
        const message = String(fd.get('message') || '').trim();
        if (!name || !email || !message) {
          setStatus('error', 'Please fill out all fields.');
          return;
        }

        submitBtn?.setAttribute('disabled', 'true');
        setStatus('info', 'Sending...');

        // Prefer Formspree endpoint if provided
        if (endpoint) {
          try {
            const res = await fetch(endpoint, {
              method: 'POST',
              headers: { 'Accept': 'application/json', 'Content-Type': 'application/json' },
              body: JSON.stringify({ name, email, message })
            });
            if (res.ok) {
              setStatus('success', 'Thanks! Your message was sent.');
              form.reset();
            } else {
              throw new Error('Request failed');
            }
          } catch (err) {
            // Fallback to mailto if fetch fails
            const subject = encodeURIComponent(`New message from ${name}`);
            const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
            window.location.href = `mailto:saireddykasam46@gmail.com?subject=${subject}&body=${body}`;
            setStatus('info', 'Opening your email client...');
          } finally {
            submitBtn?.removeAttribute('disabled');
          }
        } else {
          // No endpoint configured: use mailto directly
          const subject = encodeURIComponent(`New message from ${name}`);
          const body = encodeURIComponent(`Name: ${name}\nEmail: ${email}\n\n${message}`);
          window.location.href = `mailto:saireddykasam46@gmail.com?subject=${subject}&body=${body}`;
          setStatus('info', 'Opening your email client...');
          submitBtn?.removeAttribute('disabled');
        }
      });
    }
  });

  // Code typing effect in hero editor
  function startCodeTyping() {
    const codeEl = document.getElementById('code-typing');
    if (!codeEl) return;
    const lines = [
      "class Developer:",
      "    def __init__(self, name, skills):",
      "        self.name = name",
      "        self.skills = skills",
      "",
      "me = Developer('Sai Reddy', ['Python', 'Java', 'Web Technologies', 'SQL'])",
      "print('Hello from', me.name)",
      "print('Skills:', ', '.join(me.skills))",
    ].join("\n");

    if (prefersReduced) {
      codeEl.textContent = lines;
      return;
    }

    let i = 0;
    const speed = 18; // ms per char for snappy code typing
    (function step() {
      codeEl.textContent = lines.slice(0, i + 1);
      i++;
      if (i < lines.length) {
        setTimeout(step, speed);
      }
    })();
  }
})();
