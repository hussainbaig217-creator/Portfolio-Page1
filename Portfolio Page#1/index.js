// ============================================
//   MUHAMMAD'S PORTFOLIO — script.js
//   Futuristic AI Portfolio Interactions
// ============================================

// ===== CURSOR GLOW =====
const cursorGlow = document.getElementById('cursorGlow');
document.addEventListener('mousemove', (e) => {
  cursorGlow.style.left = e.clientX + 'px';
  cursorGlow.style.top  = e.clientY + 'px';
});

// ===== CANVAS BACKGROUND (Particle Grid) =====
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');

let W, H, particles = [];

function resizeCanvas() {
  W = canvas.width  = window.innerWidth;
  H = canvas.height = window.innerHeight;
}
resizeCanvas();
window.addEventListener('resize', () => { resizeCanvas(); initParticles(); });

class Particle {
  constructor() { this.reset(); }
  reset() {
    this.x  = Math.random() * W;
    this.y  = Math.random() * H;
    this.vx = (Math.random() - 0.5) * 0.25;
    this.vy = (Math.random() - 0.5) * 0.25;
    this.r  = Math.random() * 1.5 + 0.3;
    this.a  = Math.random() * 0.5 + 0.15;
  }
  update() {
    this.x += this.vx;
    this.y += this.vy;
    if (this.x < 0 || this.x > W) this.vx *= -1;
    if (this.y < 0 || this.y > H) this.vy *= -1;
  }
  draw() {
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(0, 180, 255, ${this.a})`;
    ctx.fill();
  }
}

function initParticles() {
  const count = Math.floor((W * H) / 18000);
  particles = Array.from({ length: count }, () => new Particle());
}

function connectParticles() {
  const maxDist = 120;
  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < maxDist) {
        const alpha = (1 - dist / maxDist) * 0.12;
        ctx.beginPath();
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.strokeStyle = `rgba(0, 180, 255, ${alpha})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }
  }
}

function animateBg() {
  ctx.clearRect(0, 0, W, H);
  particles.forEach(p => { p.update(); p.draw(); });
  connectParticles();
  requestAnimationFrame(animateBg);
}

initParticles();
animateBg();

// ===== NAV SCROLL EFFECT =====
const nav = document.getElementById('nav');
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 50);
});

// ===== SCROLL REVEAL =====
const revealEls = document.querySelectorAll('.card-reveal');
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      // Animate skill bars when they come into view
      const fills = entry.target.querySelectorAll('.skill-fill');
      fills.forEach(fill => {
        const bar = fill.closest('.skill-bar');
        const width = bar.getAttribute('data-width');
        setTimeout(() => { fill.style.width = width + '%'; }, 100);
      });
    }
  });
}, { threshold: 0.12 });

revealEls.forEach(el => observer.observe(el));

// ===== ANIMATED COUNTERS (HUD Stats) =====
function animateCount(el, target, suffix = '') {
  let start = 0;
  const duration = 1800;
  const step = (timestamp) => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.floor(eased * target) + suffix;
    if (progress < 1) requestAnimationFrame(step);
    else el.textContent = target + suffix;
  };
  requestAnimationFrame(step);
}

const hudObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      const vals = entry.target.querySelectorAll('.hud-val');
      vals.forEach(v => {
        const target = parseInt(v.getAttribute('data-count'));
        animateCount(v, target);
      });
      hudObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

const hudStats = document.querySelector('.hud-stats');
if (hudStats) hudObserver.observe(hudStats);

// ===== SKILL BARS (also trigger from IntersectionObserver above) =====
// Standalone trigger for skills section
const skillsSection = document.getElementById('skills');
const skillObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      document.querySelectorAll('.skill-bar').forEach(bar => {
        const fill = bar.querySelector('.skill-fill');
        const width = bar.getAttribute('data-width');
        setTimeout(() => { fill.style.width = width + '%'; }, 200);
      });
    }
  });
}, { threshold: 0.2 });

if (skillsSection) skillObserver.observe(skillsSection);

// ===== GLITCH EFFECT on nav logo =====
const logoText = document.querySelector('.logo-text');
function glitch() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%';
  const original = 'DEVBOY';
  let iter = 0;
  const interval = setInterval(() => {
    logoText.textContent = original.split('').map((c, i) => {
      if (i < iter) return original[i];
      return chars[Math.floor(Math.random() * chars.length)];
    }).join('');
    if (iter >= original.length) clearInterval(interval);
    iter += 0.4;
  }, 40);
}
if (logoText) {
  logoText.addEventListener('mouseenter', glitch);
  // Run once on load
  setTimeout(glitch, 1500);
}

// ===== CONTACT FORM =====
function handleForm(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type="submit"]');
  btn.innerHTML = '<span>SENDING...</span>';
  btn.style.opacity = '0.7';
  setTimeout(() => {
    btn.innerHTML = '<span>SENT ✓</span>';
    btn.style.background = '#00ff88';
    btn.style.color = '#000';
    document.getElementById('formSuccess').style.display = 'block';
    e.target.reset();
    setTimeout(() => {
      btn.innerHTML = '<span>SEND MESSAGE</span><div class="btn-glow"></div>';
      btn.style.background = '';
      btn.style.color = '';
      btn.style.opacity = '1';
    }, 3000);
  }, 1200);
}

// ===== TYPED TEXT effect for hero tag =====
const heroTag = document.querySelector('.hero-tag');
if (heroTag) {
  const text = '// INITIALIZING SYSTEM...';
  heroTag.textContent = '';
  let i = 0;
  const typeTimer = setInterval(() => {
    heroTag.textContent += text[i];
    i++;
    if (i >= text.length) clearInterval(typeTimer);
  }, 55);
}

// ===== SMOOTH active nav link =====
const sections = document.querySelectorAll('section[id]');
const navLinks = document.querySelectorAll('.nav-link');

const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      navLinks.forEach(link => {
        link.style.color = '';
        if (link.getAttribute('href') === '#' + entry.target.id) {
          link.style.color = 'var(--accent)';
        }
      });
    }
  });
}, { threshold: 0.4 });

sections.forEach(s => sectionObserver.observe(s));

// ===== PARALLAX on hero orb =====
const orb = document.querySelector('.hero-orb');
if (orb) {
  document.addEventListener('mousemove', (e) => {
    const x = (e.clientX / window.innerWidth - 0.5) * 18;
    const y = (e.clientY / window.innerHeight - 0.5) * 18;
    orb.style.transform = `translateY(-50%) translate(${x}px, ${y}px)`;
  });
}

// ===== RIPPLE on buttons =====
document.querySelectorAll('.btn').forEach(btn => {
  btn.addEventListener('click', function(e) {
    const circle = document.createElement('span');
    circle.style.cssText = `
      position: absolute;
      border-radius: 50%;
      background: rgba(255,255,255,0.25);
      transform: scale(0);
      animation: ripple 0.5s linear;
      width: 80px; height: 80px;
      left: ${e.offsetX - 40}px;
      top: ${e.offsetY - 40}px;
      pointer-events: none;
    `;
    this.appendChild(circle);
    setTimeout(() => circle.remove(), 500);
  });
});

// Add ripple animation to head
const style = document.createElement('style');
style.textContent = `@keyframes ripple { to { transform: scale(3); opacity: 0; } }`;
document.head.appendChild(style);

// ===== Console easter egg =====
console.log(`
%c ██████╗ ███████╗██╗   ██╗██████╗  ██████╗ ██╗   ██╗
%c ██╔══██╗██╔════╝██║   ██║██╔══██╗██╔═══██╗╚██╗ ██╔╝
%c ██║  ██║█████╗  ██║   ██║██████╔╝██║   ██║ ╚████╔╝ 
%c ██║  ██║██╔══╝  ╚██╗ ██╔╝██╔══██╗██║   ██║  ╚██╔╝  
%c ██████╔╝███████╗ ╚████╔╝ ██████╔╝╚██████╔╝   ██║   
%c ╚═════╝ ╚══════╝  ╚═══╝  ╚═════╝  ╚═════╝    ╚═╝   
%c
%c Hussain — 15 years old, Lahore, Pakistan 🇵🇰
%c Future AI Engineer & Web Developer
%c "JARVIS is not a dream. It's a plan." 
`,
'color:#00d4ff','color:#00d4ff','color:#00d4ff','color:#00d4ff','color:#00d4ff','color:#00d4ff',
'color:#fff',
'color:#00d4ff; font-size:14px; font-weight:bold',
'color:#888',
'color:#7b2fff; font-style:italic'
);