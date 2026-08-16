/**
 * ============================================================================
 * YASHRAJ PORTFOLIO - CORE INTERACTION & ANIMATION ENGINE
 * ============================================================================
 */

document.addEventListener('DOMContentLoaded', () => {
  // Initialize Lucide icons
  if (window.lucide) {
    window.lucide.createIcons();
  }

  /* --------------------------------------------------------------------------
   * 1. AUDIO SYNTHESIZER (Web Audio API - Zero Dependencies)
   * -------------------------------------------------------------------------- */
  class SoundFX {
    constructor() {
      this.enabled = true;
      this.ctx = null;
      this.init();
    }

    init() {
      const savedState = localStorage.getItem('yashraj_sfx_enabled');
      if (savedState !== null) {
        this.enabled = savedState === 'true';
      }
      this.updateUI();
    }

    getAudioContext() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          this.ctx = new AudioCtx();
        }
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume();
      }
      return this.ctx;
    }

    toggle() {
      this.enabled = !this.enabled;
      localStorage.setItem('yashraj_sfx_enabled', this.enabled);
      this.updateUI();
      if (this.enabled) {
        this.playBeep(600, 0.08, 'sine');
      }
      return this.enabled;
    }

    updateUI() {
      const icon = document.getElementById('sfx-icon');
      const tooltip = document.querySelector('#sfx-toggle .btn-tooltip');
      if (icon) {
        icon.setAttribute('data-lucide', this.enabled ? 'volume-2' : 'volume-x');
        if (window.lucide) window.lucide.createIcons();
      }
      if (tooltip) {
        tooltip.textContent = `Sound FX: ${this.enabled ? 'ON' : 'OFF'}`;
      }
    }

    playBeep(freq = 440, duration = 0.06, type = 'sine', gainVal = 0.05) {
      if (!this.enabled) return;
      try {
        const ctx = this.getAudioContext();
        if (!ctx) return;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        osc.type = type;
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        
        gain.gain.setValueAtTime(gainVal, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + duration);
      } catch (e) {
        // Audio playback error fallback
      }
    }

    playSuccess() {
      if (!this.enabled) return;
      this.playBeep(523.25, 0.08, 'sine', 0.05); // C5
      setTimeout(() => this.playBeep(659.25, 0.08, 'sine', 0.05), 80); // E5
      setTimeout(() => this.playBeep(783.99, 0.14, 'sine', 0.06), 160); // G5
    }

    playClick() {
      this.playBeep(800, 0.03, 'sine', 0.03);
    }

    playKey() {
      this.playBeep(1200 + Math.random() * 300, 0.02, 'triangle', 0.02);
    }
  }

  const sfx = new SoundFX();
  const sfxBtn = document.getElementById('sfx-toggle');
  if (sfxBtn) {
    sfxBtn.addEventListener('click', () => {
      const state = sfx.toggle();
      showToast(`Sound Effects ${state ? 'Enabled' : 'Muted'}`);
    });
  }

  /* --------------------------------------------------------------------------
   * 2. INTERACTIVE CANVAS PARTICLE CONSTELLATION BACKGROUND
   * -------------------------------------------------------------------------- */
  const canvas = document.getElementById('bg-canvas');
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let width, height;
    let particles = [];
    let mouse = { x: null, y: null, radius: 140 };

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initParticles();
    };

    class Particle {
      constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 2 + 0.8;
        this.baseX = this.x;
        this.baseY = this.y;
        this.density = Math.random() * 20 + 5;
        this.vx = (Math.random() - 0.5) * 0.45;
        this.vy = (Math.random() - 0.5) * 0.45;
        this.color = Math.random() > 0.4 ? 'rgba(0, 210, 255, ' : 'rgba(16, 185, 129, ';
        this.alpha = Math.random() * 0.4 + 0.15;
      }

      draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color + this.alpha + ')';
        ctx.shadowBlur = 8;
        ctx.shadowColor = 'rgba(0, 210, 255, 0.5)';
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;

        // Mouse interaction
        if (mouse.x !== null && mouse.y !== null) {
          const dx = mouse.x - this.x;
          const dy = mouse.y - this.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < mouse.radius) {
            const force = (mouse.radius - dist) / mouse.radius;
            const dirX = (dx / dist) * force * this.density * 0.6;
            const dirY = (dy / dist) * force * this.density * 0.6;
            this.x -= dirX;
            this.y -= dirY;
          }
        }
      }
    }

    function initParticles() {
      particles = [];
      const count = Math.min(Math.floor((width * height) / 14000), 90);
      for (let i = 0; i < count; i++) {
        particles.push(new Particle());
      }
    }

    function connectLines() {
      const maxDist = 120;
      for (let a = 0; a < particles.length; a++) {
        for (let b = a + 1; b < particles.length; b++) {
          const dx = particles[a].x - particles[b].x;
          const dy = particles[a].y - particles[b].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDist) {
            const opacity = (1 - dist / maxDist) * 0.18;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(0, 210, 255, ${opacity})`;
            ctx.lineWidth = 0.8;
            ctx.moveTo(particles[a].x, particles[a].y);
            ctx.lineTo(particles[b].x, particles[b].y);
            ctx.stroke();
          }
        }
      }
    }

    function animateCanvas() {
      ctx.clearRect(0, 0, width, height);
      for (let i = 0; i < particles.length; i++) {
        particles[i].update();
        particles[i].draw();
      }
      connectLines();
      requestAnimationFrame(animateCanvas);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', (e) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });
    window.addEventListener('mouseleave', () => {
      mouse.x = null;
      mouse.y = null;
    });

    resize();
    animateCanvas();
  }

  /* --------------------------------------------------------------------------
   * 3. CUSTOM CURSOR
   * -------------------------------------------------------------------------- */
  const dot = document.getElementById('cursor-dot');
  const ring = document.getElementById('cursor-ring');

  if (dot && ring) {
    let mouseX = -100, mouseY = -100;
    let ringX = -100, ringY = -100;

    window.addEventListener('mousemove', (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.transform = `translate(${mouseX}px, ${mouseY}px)`;
    });

    const renderCursor = () => {
      ringX += (mouseX - ringX) * 0.15;
      ringY += (mouseY - ringY) * 0.15;
      ring.style.transform = `translate(${ringX}px, ${ringY}px)`;
      requestAnimationFrame(renderCursor);
    };
    renderCursor();

    const interactives = document.querySelectorAll('a, button, input, textarea, .glass-panel, .cmd-chip, .tag, .pill');
    interactives.forEach(el => {
      el.addEventListener('mouseenter', () => {
        ring.style.width = '55px';
        ring.style.height = '55px';
        ring.style.borderColor = 'rgba(0, 210, 255, 0.8)';
        ring.style.backgroundColor = 'rgba(0, 210, 255, 0.05)';
      });
      el.addEventListener('mouseleave', () => {
        ring.style.width = '36px';
        ring.style.height = '36px';
        ring.style.borderColor = 'rgba(0, 210, 255, 0.45)';
        ring.style.backgroundColor = 'transparent';
      });
    });
  }

  /* --------------------------------------------------------------------------
   * 4. DYNAMIC HERO TYPING ANIMATION
   * -------------------------------------------------------------------------- */
  const typingEl = document.getElementById('typing-text');
  if (typingEl) {
    const roles = [
      'Computer Science Student',
      'AI & Machine Learning Enthusiast',
      'Microsoft Azure AZ-900 Certified',
      'DSA & Algorithmic Problem Solver',
      'Passionate Software Developer'
    ];
    let roleIndex = 0;
    let charIndex = 0;
    let isDeleting = false;
    let typeSpeed = 80;

    function typeLoop() {
      const currentRole = roles[roleIndex];

      if (isDeleting) {
        typingEl.textContent = currentRole.substring(0, charIndex - 1);
        charIndex--;
        typeSpeed = 40;
      } else {
        typingEl.textContent = currentRole.substring(0, charIndex + 1);
        charIndex++;
        typeSpeed = 80;
      }

      if (!isDeleting && charIndex === currentRole.length) {
        isDeleting = true;
        typeSpeed = 1800; // Pause at end of word
      } else if (isDeleting && charIndex === 0) {
        isDeleting = false;
        roleIndex = (roleIndex + 1) % roles.length;
        typeSpeed = 400; // Pause before typing new word
      }

      setTimeout(typeLoop, typeSpeed);
    }

    typeLoop();
  }

  /* --------------------------------------------------------------------------
   * 5. 3D CARD TILT EFFECT
   * -------------------------------------------------------------------------- */
  const tiltCards = document.querySelectorAll('[data-tilt]');
  tiltCards.forEach(card => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;

      const rotateX = ((y - centerY) / centerY) * -8;
      const rotateY = ((x - centerX) / centerX) * 8;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.02, 1.02, 1.02)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)';
    });
  });

  /* --------------------------------------------------------------------------
   * 6. INTERACTIVE TERMINAL HUD (YashrajOS v2.6)
   * -------------------------------------------------------------------------- */
  const termBody = document.getElementById('terminal-body');
  const termInput = document.getElementById('terminal-input');
  const termSubmit = document.getElementById('terminal-submit-btn');
  const cmdChips = document.querySelectorAll('.cmd-chip');

  const commands = {
    help: () => `
<div class="t-response">
  <span class="t-cyan">Available YashrajOS Commands:</span><br>
  • <span class="t-yellow">about</span>       : Academic foundation & profile bio<br>
  • <span class="t-yellow">skills</span>      : Active focus areas (DSA, AI/ML, OOPs)<br>
  • <span class="t-yellow">cert</span>        : Microsoft Azure AZ-900 certification info<br>
  • <span class="t-yellow">vision</span>      : Future goals & engineering philosophy<br>
  • <span class="t-yellow">contact</span>     : Email, LinkedIn, and GitHub links<br>
  • <span class="t-yellow">matrix</span>      : Digital terminal matrix stream<br>
  • <span class="t-yellow">whoami</span>      : Current session info<br>
  • <span class="t-yellow">clear</span>       : Clear the terminal screen
</div>`,
    about: () => `
<div class="t-response">
  <strong class="t-cyan">Yashraj</strong> — 2nd Year B.Tech CSE Student<br>
  • <span class="t-dim">University:</span> GLA University, Mathura<br>
  • <span class="t-dim">Specialization:</span> Artificial Intelligence & Machine Learning<br>
  • <span class="t-dim">Focus:</span> Algorithmic problem solving, AI architectures, clean code.
</div>`,
    skills: () => `
<div class="t-response">
  <strong class="t-cyan">Active Focus Areas:</strong><br>
  [DSA] Arrays, Recursion, Searching & Sorting, Time Complexity (Practicing)<br>
  [OOPs] Class Hierarchy, Polymorphism, Interfaces, Modular Code (Learning)<br>
  [AI] Search Algorithms, AI Agents, Heuristics (Exploring)<br>
  [ML] Supervised Learning, Feature Engineering, Data Processing (Exploring)<br>
  [Logic] Analytical Thinking, Logic Optimization, Edge Cases (Practicing)
</div>`,
    cert: () => `
<div class="t-response">
  <strong class="t-cyan">Microsoft Certified: Azure Fundamentals (AZ-900)</strong><br>
  • Issued: May 21, 2026<br>
  • Verification ID: <span class="t-yellow">w9MG6-H9dR</span><br>
  • Verify at: <a href="https://verify.certiport.com" target="_blank" style="color:#00d2ff;text-decoration:underline;">verify.certiport.com</a>
</div>`,
    vision: () => `
<div class="t-response">
  <em>"I'm currently exploring different areas of technology while strengthening my foundations in programming, DSA, AI/ML and software development. My goal is to discover the area where I can create the most meaningful impact."</em>
</div>`,
    contact: () => `
<div class="t-response">
  • <span class="t-dim">Email:</span> <a href="mailto:yashraj.jakhar01@gmail.com" class="t-cyan">yashraj.jakhar01@gmail.com</a><br>
  • <span class="t-dim">LinkedIn:</span> <a href="https://www.linkedin.com/in/yashraj-jakhar" target="_blank" class="t-cyan">linkedin.com/in/yashraj-jakhar</a><br>
  • <span class="t-dim">GitHub:</span> <a href="https://github.com/Yashraj-jakhar" target="_blank" class="t-cyan">github.com/Yashraj-jakhar</a>
</div>`,
    whoami: () => `
<div class="t-response">
  guest_visitor@yashraj-terminal [Authorized Session]
</div>`,
    matrix: () => {
      let matrixLines = '';
      for (let i = 0; i < 4; i++) {
        let binaryStr = '';
        for (let j = 0; j < 32; j++) {
          binaryStr += Math.random() > 0.5 ? '1' : '0';
        }
        matrixLines += `<div style="color:#10b981;font-family:monospace;letter-spacing:2px;">${binaryStr}</div>`;
      }
      return `<div class="t-response">${matrixLines}</div>`;
    },
    clear: () => {
      termBody.innerHTML = `
        <div class="terminal-line system-msg">
          <span class="t-cyan">Terminal cleared. Type 'help' for commands.</span>
        </div>
      `;
      return null;
    }
  };

  const handleCommand = (rawCmd) => {
    const cleanCmd = rawCmd.trim().toLowerCase();
    if (!cleanCmd) return;

    sfx.playKey();

    // Echo input command
    const inputLine = document.createElement('div');
    inputLine.className = 'terminal-line';
    inputLine.innerHTML = `<span class="t-prompt">visitor@yashraj-portfolio:~$ </span><span class="t-output">${escapeHTML(rawCmd)}</span>`;
    termBody.appendChild(inputLine);

    if (commands[cleanCmd]) {
      const output = commands[cleanCmd]();
      if (output) {
        const outLine = document.createElement('div');
        outLine.className = 'terminal-line';
        outLine.innerHTML = output;
        termBody.appendChild(outLine);
      }
    } else {
      const errLine = document.createElement('div');
      errLine.className = 'terminal-line';
      errLine.innerHTML = `<div class="t-response" style="color:#f87171;">Command not recognized: '${escapeHTML(cleanCmd)}'. Type <span class="t-yellow">'help'</span> for list.</div>`;
      termBody.appendChild(errLine);
    }

    termBody.scrollTop = termBody.scrollHeight;
  };

  if (termInput) {
    termInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        handleCommand(termInput.value);
        termInput.value = '';
      }
    });
  }

  if (termSubmit && termInput) {
    termSubmit.addEventListener('click', () => {
      handleCommand(termInput.value);
      termInput.value = '';
      termInput.focus();
    });
  }

  cmdChips.forEach(chip => {
    chip.addEventListener('click', () => {
      const cmd = chip.getAttribute('data-cmd');
      if (cmd) {
        sfx.playClick();
        handleCommand(cmd);
      }
    });
  });

  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }

  /* --------------------------------------------------------------------------
   * 7. LEARNING MATRIX FILTERING
   * -------------------------------------------------------------------------- */
  const filterBtns = document.querySelectorAll('.filter-btn');
  const learningCards = document.querySelectorAll('.learning-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.playClick();
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filterVal = btn.getAttribute('data-filter');

      learningCards.forEach(card => {
        const cardCat = card.getAttribute('data-category');
        if (filterVal === 'all' || cardCat === filterVal) {
          card.style.display = 'flex';
          setTimeout(() => {
            card.style.opacity = '1';
            card.style.transform = 'scale(1)';
          }, 50);
        } else {
          card.style.opacity = '0';
          card.style.transform = 'scale(0.95)';
          setTimeout(() => {
            card.style.display = 'none';
          }, 200);
        }
      });
    });
  });

  /* --------------------------------------------------------------------------
   * 8. LIVE ALGORITHM VISUALIZER (BUBBLE SORT DEMO)
   * -------------------------------------------------------------------------- */
  const algoContainer = document.getElementById('algo-bars-container');
  const algoStatus = document.getElementById('algo-status-text');
  const btnShuffle = document.getElementById('btn-shuffle-algo');
  const btnRunAlgo = document.getElementById('btn-run-algo');

  if (algoContainer && algoStatus) {
    let array = [];
    const arraySize = 16;
    let isSorting = false;

    function resetArray() {
      if (isSorting) return;
      array = [];
      algoContainer.innerHTML = '';
      for (let i = 0; i < arraySize; i++) {
        array.push(Math.floor(Math.random() * 85) + 15);
      }
      renderBars();
      algoStatus.textContent = 'Status: Array randomized. Click "Visualize Sort" to begin sorting trace.';
    }

    function renderBars() {
      algoContainer.innerHTML = '';
      array.forEach(val => {
        const bar = document.createElement('div');
        bar.className = 'algo-bar';
        bar.style.height = `${val}%`;
        algoContainer.appendChild(bar);
      });
    }

    async function bubbleSort() {
      if (isSorting) return;
      isSorting = true;
      btnRunAlgo.disabled = true;
      btnShuffle.disabled = true;

      const bars = algoContainer.children;
      const len = array.length;

      for (let i = 0; i < len; i++) {
        for (let j = 0; j < len - i - 1; j++) {
          bars[j].classList.add('comparing');
          bars[j + 1].classList.add('comparing');

          algoStatus.textContent = `Comparing indices [${j}] and [${j + 1}] (${array[j]} vs ${array[j + 1]})...`;
          sfx.playBeep(350 + array[j] * 5, 0.04, 'triangle', 0.02);

          await new Promise(r => setTimeout(r, 90));

          if (array[j] > array[j + 1]) {
            // Swap
            let temp = array[j];
            array[j] = array[j + 1];
            array[j + 1] = temp;

            bars[j].style.height = `${array[j]}%`;
            bars[j + 1].style.height = `${array[j + 1]}%`;
          }

          bars[j].classList.remove('comparing');
          bars[j + 1].classList.remove('comparing');
        }
        bars[len - i - 1].classList.add('sorted');
      }

      // Mark all sorted
      for (let k = 0; k < len; k++) {
        bars[k].classList.add('sorted');
      }

      algoStatus.textContent = 'Status: Sort complete! Array ordered in O(n²) time complexity.';
      sfx.playSuccess();

      isSorting = false;
      btnRunAlgo.disabled = false;
      btnShuffle.disabled = false;
    }

    if (btnShuffle) {
      btnShuffle.addEventListener('click', () => {
        sfx.playClick();
        resetArray();
      });
    }

    if (btnRunAlgo) {
      btnRunAlgo.addEventListener('click', () => {
        sfx.playClick();
        bubbleSort();
      });
    }

    resetArray();
  }

  /* --------------------------------------------------------------------------
   * 9. CERTIFICATE MODAL
   * -------------------------------------------------------------------------- */
  const certModal = document.getElementById('cert-modal');
  const openCertBtns = [
    document.getElementById('btn-open-cert-modal'),
    document.getElementById('cert-preview-trigger'),
    document.getElementById('btn-view-azure')
  ];
  const closeCertBtn = document.getElementById('modal-close-btn');

  function openModal() {
    if (certModal) {
      certModal.classList.add('active');
      document.body.style.overflow = 'hidden';
      sfx.playClick();
    }
  }

  function closeModal() {
    if (certModal) {
      certModal.classList.remove('active');
      document.body.style.overflow = '';
      sfx.playClick();
    }
  }

  openCertBtns.forEach(btn => {
    if (btn) btn.addEventListener('click', (e) => {
      e.preventDefault();
      openModal();
    });
  });

  if (closeCertBtn) {
    closeCertBtn.addEventListener('click', closeModal);
  }

  if (certModal) {
    certModal.addEventListener('click', (e) => {
      if (e.target === certModal) closeModal();
    });
  }

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && certModal && certModal.classList.contains('active')) {
      closeModal();
    }
  });

  /* --------------------------------------------------------------------------
   * 10. CONTACT FORM HANDLING WITH CONFETTI & VALIDATION
   * -------------------------------------------------------------------------- */
  const contactForm = document.getElementById('portfolio-contact-form');
  const formFeedback = document.getElementById('form-feedback');
  const submitBtn = document.getElementById('submit-btn');

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const name = document.getElementById('contact-name').value.trim();
      const email = document.getElementById('contact-email').value.trim();
      const subject = document.getElementById('contact-subject').value.trim();
      const message = document.getElementById('contact-message').value.trim();

      if (!name || !email || !subject || !message) {
        formFeedback.className = 'form-feedback error';
        formFeedback.textContent = 'Please complete all required fields before sending.';
        sfx.playBeep(220, 0.15, 'sawtooth', 0.05);
        return;
      }

      // Email format regex validation
      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        formFeedback.className = 'form-feedback error';
        formFeedback.textContent = 'Please enter a valid email address.';
        sfx.playBeep(220, 0.15, 'sawtooth', 0.05);
        return;
      }

      // Submit state animation
      submitBtn.disabled = true;
      submitBtn.querySelector('.btn-text').textContent = 'Preparing Message...';

      setTimeout(() => {
        // Confetti Celebration
        if (window.confetti) {
          window.confetti({
            particleCount: 80,
            spread: 70,
            origin: { y: 0.6 },
            colors: ['#00d2ff', '#10b981', '#ffffff', '#3b82f6']
          });
        }

        sfx.playSuccess();
        formFeedback.className = 'form-feedback success';
        formFeedback.textContent = `Thank you, ${name}! Opening your email client to dispatch to yashraj.jakhar01@gmail.com...`;

        // Direct mailto dispatch fallback
        const mailtoLink = `mailto:yashraj.jakhar01@gmail.com?subject=${encodeURIComponent(`[Portfolio] ${subject}`)}&body=${encodeURIComponent(`From: ${name} (${email})\n\n${message}`)}`;
        window.location.href = mailtoLink;

        submitBtn.disabled = false;
        submitBtn.querySelector('.btn-text').textContent = 'Send Message';
        contactForm.reset();
        showToast('Message formatted and ready to send!');
      }, 700);
    });
  }

  /* --------------------------------------------------------------------------
   * 11. CLIPBOARD COPY UTILITY
   * -------------------------------------------------------------------------- */
  const copyBtns = document.querySelectorAll('.copy-btn');
  copyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const textToCopy = btn.getAttribute('data-copy');
      if (textToCopy) {
        navigator.clipboard.writeText(textToCopy).then(() => {
          sfx.playSuccess();
          showToast(`Copied ${textToCopy} to clipboard!`);
        }).catch(() => {
          showToast('Could not copy to clipboard.');
        });
      }
    });
  });

  /* --------------------------------------------------------------------------
   * 12. TOAST NOTIFICATION ENGINE
   * -------------------------------------------------------------------------- */
  function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `<i data-lucide="check-circle-2" style="width:16px;height:16px;color:#10b981;"></i> <span>${message}</span>`;
    container.appendChild(toast);

    if (window.lucide) window.lucide.createIcons();

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(10px)';
      toast.style.transition = 'all 0.3s ease';
      setTimeout(() => toast.remove(), 300);
    }, 3200);
  }

  /* --------------------------------------------------------------------------
   * 13. NAVBAR SCROLL EFFECT & ACTIVE LINK SPY
   * -------------------------------------------------------------------------- */
  const header = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  window.addEventListener('scroll', () => {
    const scrollY = window.pageYOffset;

    if (header) {
      if (scrollY > 50) {
        header.classList.add('scrolled');
      } else {
        header.classList.remove('scrolled');
      }
    }

    // Scroll spy
    sections.forEach(current => {
      const sectionHeight = current.offsetHeight;
      const sectionTop = current.offsetTop - 120;
      const sectionId = current.getAttribute('id');

      if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('data-nav') === sectionId) {
            link.classList.add('active');
          }
        });
      }
    });
  });

  /* --------------------------------------------------------------------------
   * 14. MOBILE DRAWER NAVIGATION
   * -------------------------------------------------------------------------- */
  const mobileToggle = document.getElementById('mobile-toggle-btn');
  const mobileDrawer = document.getElementById('mobile-drawer');
  const drawerClose = document.getElementById('drawer-close-btn');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const drawerLinks = document.querySelectorAll('.drawer-link');

  function openDrawer() {
    mobileDrawer.classList.add('open');
    drawerBackdrop.classList.add('active');
    document.body.style.overflow = 'hidden';
    sfx.playClick();
  }

  function closeDrawer() {
    mobileDrawer.classList.remove('open');
    drawerBackdrop.classList.remove('active');
    document.body.style.overflow = '';
  }

  if (mobileToggle) mobileToggle.addEventListener('click', openDrawer);
  if (drawerClose) drawerClose.addEventListener('click', closeDrawer);
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);

  drawerLinks.forEach(link => {
    link.addEventListener('click', () => {
      closeDrawer();
      sfx.playClick();
    });
  });
});
