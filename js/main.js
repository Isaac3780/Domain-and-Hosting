/**
 * CJS Lines — Design 1: Dark Tech / SaaS Premium
 * Main JavaScript file
 * Handles: mobile menu, smooth scroll, scroll animations, counters, form handling, particles
 */

(function () {
  'use strict';

  // ===============================
  // DOM element references
  // ===============================
  const header = document.getElementById('header');
  const nav = document.getElementById('nav');
  const navToggle = document.getElementById('nav-toggle');
  const navLinks = document.querySelectorAll('.nav__link');
  const backToTop = document.getElementById('back-to-top');
  const yearSpan = document.getElementById('year');
  const reveals = document.querySelectorAll('.reveal');
  const counters = document.querySelectorAll('[data-target]');
  const accordion = document.getElementById('accordion');
  const contactForm = document.getElementById('contact-form');
  const formSuccess = document.getElementById('form-success');
  const canvas = document.getElementById('particle-canvas');

  // ===============================
  // Mobile navigation
  // ===============================
  function toggleNav() {
    const isOpen = nav.classList.toggle('nav--open');
    navToggle.setAttribute('aria-expanded', String(isOpen));
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  function closeNav() {
    nav.classList.remove('nav--open');
    navToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', toggleNav);
  }

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      closeNav();
    });
  });

  // Close mobile menu on outside click
  document.addEventListener('click', (event) => {
    if (nav && nav.classList.contains('nav--open')) {
      const isClickInside = nav.contains(event.target) || navToggle.contains(event.target);
      if (!isClickInside) {
        closeNav();
      }
    }
  });

  // ===============================
  // Sticky header + back-to-top
  // ===============================
  function handleScroll() {
    const scrollY = window.scrollY;

    if (header) {
      header.classList.toggle('header--scrolled', scrollY > 20);
    }

    if (backToTop) {
      backToTop.classList.toggle('back-to-top--visible', scrollY > 400);
    }
  }

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  // ===============================
  // Active nav link on scroll
  // ===============================
  const sections = document.querySelectorAll('section[id]');

  function setActiveNavLink() {
    const scrollPos = window.scrollY + 120;

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach((link) => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', setActiveNavLink, { passive: true });
  setActiveNavLink();

  // ===============================
  // Scroll reveal animations
  // ===============================
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('reveal--visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  reveals.forEach((el) => revealObserver.observe(el));

  // ===============================
  // Animated counters
  // ===============================
  const countObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const el = entry.target;
          const target = parseInt(el.getAttribute('data-target'), 10);
          const isPrice = el.classList.contains('pricing-card__amount');
          animateCounter(el, target, isPrice ? 1500 : 1800);
          countObserver.unobserve(el);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach((el) => countObserver.observe(el));

  function animateCounter(el, target, duration) {
    const startTime = performance.now();
    const startValue = 0;

    function update(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const ease = 1 - Math.pow(1 - progress, 3); // easeOutCubic
      const current = Math.floor(startValue + (target - startValue) * ease);

      el.textContent = current.toLocaleString();

      if (progress < 1) {
        requestAnimationFrame(update);
      } else {
        el.textContent = target.toLocaleString();
      }
    }

    requestAnimationFrame(update);
  }

  // ===============================
  // FAQ Accordion
  // ===============================
  if (accordion) {
    accordion.addEventListener('click', (event) => {
      const trigger = event.target.closest('.accordion__trigger');
      if (!trigger) return;

      const panel = document.getElementById(trigger.getAttribute('aria-controls'));
      const isExpanded = trigger.getAttribute('aria-expanded') === 'true';

      // Close all other items
      accordion.querySelectorAll('.accordion__trigger').forEach((btn) => {
        if (btn !== trigger) {
          btn.setAttribute('aria-expanded', 'false');
          const otherPanel = document.getElementById(btn.getAttribute('aria-controls'));
          if (otherPanel) otherPanel.hidden = true;
        }
      });

      // Toggle current item
      trigger.setAttribute('aria-expanded', String(!isExpanded));
      if (panel) panel.hidden = isExpanded;
    });
  }

  // ===============================
  // Contact form handling
  // ===============================
  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const name = contactForm.querySelector('#name');
      const email = contactForm.querySelector('#email');

      // Basic validation
      let isValid = true;
      [name, email].forEach((field) => {
        if (!field.checkValidity()) {
          isValid = false;
          field.style.borderColor = '#ef4444';
        } else {
          field.style.borderColor = '';
        }
      });

      if (!isValid) return;

      // Simulate form submission success
      contactForm.reset();
      if (formSuccess) {
        formSuccess.hidden = false;
        formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        // Hide success message after 6 seconds
        setTimeout(() => {
          formSuccess.hidden = true;
        }, 6000);
      }
    });

    // Clear validation styles on input
    contactForm.querySelectorAll('input, select, textarea').forEach((field) => {
      field.addEventListener('input', () => {
        field.style.borderColor = '';
      });
    });
  }

  // ===============================
  // Dynamic year in footer
  // ===============================
  if (yearSpan) {
    yearSpan.textContent = new Date().getFullYear();
  }

  // ===============================
  // Particle background (canvas)
  // ===============================
  if (canvas) {
    const ctx = canvas.getContext('2d');
    let particles = [];
    let animationId = null;
    let dpr = window.devicePixelRatio || 1;

    function resizeCanvas() {
      dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.scale(dpr, dpr);
      initParticles();
    }

    function initParticles() {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const area = width * height;
      const density = 0.000055; // particles per pixel
      const count = Math.min(Math.floor(area * density), 90);

      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          radius: Math.random() * 1.8 + 0.7,
          alpha: Math.random() * 0.4 + 0.2,
        });
      }
    }

    function drawParticles() {
      const width = window.innerWidth;
      const height = window.innerHeight;

      ctx.clearRect(0, 0, width, height);

      // Draw particles
      particles.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(34, 211, 238, ${p.alpha})`;
        ctx.fill();
      });

      // Draw connecting lines between nearby particles
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.12)';
      ctx.lineWidth = 0.8;

      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 130) {
            const alpha = 1 - distance / 130;
            ctx.strokeStyle = `rgba(34, 211, 238, ${alpha * 0.18})`;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }
    }

    function updateParticles() {
      const width = window.innerWidth;
      const height = window.innerHeight;

      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;

        // Wrap around edges
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;
      });
    }

    function animate() {
      updateParticles();
      drawParticles();
      animationId = requestAnimationFrame(animate);
    }

    // Initialize canvas
    resizeCanvas();
    animate();

    window.addEventListener('resize', () => {
      cancelAnimationFrame(animationId);
      resizeCanvas();
      animate();
    });

    // Pause animation when tab is hidden to save resources
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        cancelAnimationFrame(animationId);
      } else {
        animate();
      }
    });
  }
})();
