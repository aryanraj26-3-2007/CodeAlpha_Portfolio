/**
 * Aryan Raj — Personal Portfolio Interactions
 * Pure Vanilla JavaScript (ES6+)
 */

document.addEventListener('DOMContentLoaded', () => {
  /* =========================================================================
     1. Project Case Study Data (Used by the Project Detail Modal)
     ========================================================================= */
  const PROJECT_DETAILS = {
    habitly: {
      title: 'Habitly',
      tags: 'HTML5 · CSS3 · JavaScript · LocalStorage',
      image: './assets/images/project_habitly_preview_1796695159297.jpg',
      alt: 'Habitly dark-mode habit tracker web interface displayed on a laptop',
      description:
        'Habitly is a daily habit and consistency tracking web application designed to help students and developers build repeatable routines without account friction or visual clutter.',
      highlights: [
        'Clean dark-surface UI structured around daily check-ins and multi-week streak visibility.',
        'Zero-dependency client-side persistence powered by Web Storage (LocalStorage).',
        'Keyboard-accessible habit creation, completion toggles, and instant progress calculations.',
      ],
      githubUrl: 'https://github.com/aryanraj26-3-2007/Habitly',
      githubLabel: 'Open Habitly on GitHub',
    },
    algoviz: {
      title: 'AlgoViz Studio',
      tags: 'JavaScript · HTML5 Canvas · CSS3 · Algorithms',
      image: './assets/images/project_algoviz_preview_1796695158623.jpg',
      alt: 'AlgoViz Studio sorting and pathfinding algorithm visualization on a monitor',
      description:
        'An educational visualization workbench built for Computer Science undergraduates to inspect how classic sorting and graph traversal algorithms behave step by step.',
      highlights: [
        'Canvas-rendered grid and bar animations running smoothly on requestAnimationFrame.',
        'Supports interactive wall placement, start/target node dragging, and execution speed controls.',
        'Bridges B.Tech Data Structures coursework with visual, self-paced debugging.',
      ],
      githubUrl: 'https://github.com/aryanraj26-3-2007',
      githubLabel: 'View GitHub Profile',
    },
    campussync: {
      title: 'CampusSync RCCIIT',
      tags: 'React · JavaScript · CSS3 · Responsive UI',
      image: './assets/images/project_campussync_preview_1796695159376.jpg',
      alt: 'CampusSync RCCIIT student academic portal across laptop and tablet devices',
      description:
        'A responsive semester companion prototype built for B.Tech CSE students to organize weekly lecture timetables, lab submissions, and subject reference links in one unified view.',
      highlights: [
        'Modular React component architecture separating timetable state from display cards.',
        'Adaptive multi-column grid transitioning cleanly from desktop monitors to mobile screens.',
        'High-contrast dark navy palette optimized for late-night study sessions.',
      ],
      githubUrl: 'https://github.com/aryanraj26-3-2007',
      githubLabel: 'View GitHub Profile',
    },
    leximark: {
      title: 'LexiMark Workspace',
      tags: 'HTML5 · CSS3 · Vanilla JS · Markdown Parser',
      image: './assets/images/project_leximark_preview_1796695159957.jpg',
      alt: 'LexiMark split-pane markdown editor and live preview workspace',
      description:
        'A lightweight, distraction-free split-pane Markdown writing environment featuring real-time preview rendering, safe HTML escaping, and quick local file export.',
      highlights: [
        'Custom regex-based Markdown tokenizer supporting headings, lists, code blocks, and links.',
        'Synchronized split layout with collapsible preview pane for focused drafting.',
        'Instant export to standalone HTML or Markdown files directly from the browser.',
      ],
      githubUrl: 'https://github.com/aryanraj26-3-2007',
      githubLabel: 'View GitHub Profile',
    },
  };

  /* =========================================================================
     2. Mobile Navigation Drawer Toggle
     ========================================================================= */
  const menuToggle = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link, .mobile-menu-cta');

  const setMobileMenuOpen = (isOpen) => {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuToggle.setAttribute(
      'aria-label',
      isOpen ? 'Close navigation menu' : 'Open navigation menu'
    );
    mobileMenu.hidden = !isOpen;
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => {
      const currentlyExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenuOpen(!currentlyExpanded);
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setMobileMenuOpen(false));
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960) {
        setMobileMenuOpen(false);
      }
    });
  }

  /* =========================================================================
     3. Scroll Reveal & Skill Bar Animation (IntersectionObserver)
     ========================================================================= */
  const revealElements = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-revealed'));
  } else {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const target = entry.target;
          const delay = Number(target.getAttribute('data-delay') || 0);
          if (delay > 0) {
            window.setTimeout(() => target.classList.add('is-revealed'), delay);
          } else {
            target.classList.add('is-revealed');
          }
          observer.unobserve(target);
        });
      },
      {
        threshold: 0.14,
        rootMargin: '0px 0px -36px 0px',
      }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* =========================================================================
     4. Active Section Highlighting in Primary Navigation
     ========================================================================= */
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.primary-nav .nav-link');

  if ('IntersectionObserver' in window && sections.length > 0 && navLinks.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const activeId = entry.target.getAttribute('id');
          navLinks.forEach((link) => {
            const matches = link.getAttribute('href') === `#${activeId}`;
            link.classList.toggle('is-active', matches);
          });
        });
      },
      {
        rootMargin: '-35% 0px -55% 0px',
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  /* =========================================================================
     5. Interactive Category Filters (Skills & Projects)
     ========================================================================= */
  const setupFilterGroup = (buttonSelector, cardSelector, filterAttr, categoryAttr) => {
    const buttons = document.querySelectorAll(buttonSelector);
    const cards = document.querySelectorAll(cardSelector);

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const selected = button.getAttribute(filterAttr) || 'all';

        buttons.forEach((btn) => {
          const isActive = btn === button;
          btn.classList.toggle('is-active', isActive);
          btn.setAttribute('aria-pressed', String(isActive));
        });

        cards.forEach((card) => {
          const cardCategory = card.getAttribute(categoryAttr);
          const shouldShow = selected === 'all' || cardCategory === selected;
          card.classList.toggle('is-hidden', !shouldShow);
          if (shouldShow) {
            card.classList.add('is-revealed');
          }
        });
      });
    });
  };

  setupFilterGroup(
    '[data-skill-filter]',
    '.skill-card',
    'data-skill-filter',
    'data-skill-category'
  );
  setupFilterGroup(
    '[data-project-filter]',
    '.project-card',
    'data-project-filter',
    'data-project-category'
  );

  /* =========================================================================
     6. Accessible Modal Controller (Project Case Study & Resume Preview)
     ========================================================================= */
  let lastFocusedTrigger = null;

  const openModal = (modalEl, triggerEl) => {
    if (!modalEl) return;
    lastFocusedTrigger = triggerEl || document.activeElement;
    modalEl.hidden = false;
    document.body.style.overflow = 'hidden';
    const closeBtn = modalEl.querySelector('.modal-close');
    if (closeBtn) closeBtn.focus();
  };

  const closeModal = (modalEl) => {
    if (!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    document.body.style.overflow = '';
    if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
      lastFocusedTrigger.focus();
    }
  };

  // Project Detail Modal
  const projectModal = document.getElementById('project-modal');
  const projectModalClose = document.getElementById('project-modal-close');
  const modalTitle = document.getElementById('modal-project-title');
  const modalTags = document.getElementById('modal-project-tags');
  const modalImg = document.getElementById('modal-project-img');
  const modalDesc = document.getElementById('modal-project-desc');
  const modalHighlights = document.getElementById('modal-project-highlights');
  const modalLink = document.getElementById('modal-project-link');

  document.querySelectorAll('[data-open-project]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-open-project');
      const project = id ? PROJECT_DETAILS[id] : null;
      if (!project || !projectModal) return;

      if (modalTitle) modalTitle.textContent = project.title;
      if (modalTags) modalTags.textContent = project.tags;
      if (modalImg) {
        modalImg.src = project.image;
        modalImg.alt = project.alt;
      }
      if (modalDesc) modalDesc.textContent = project.description;
      if (modalHighlights) {
        modalHighlights.innerHTML = '';
        project.highlights.forEach((point) => {
          const li = document.createElement('li');
          li.textContent = point;
          modalHighlights.appendChild(li);
        });
      }
      if (modalLink) {
        modalLink.href = project.githubUrl;
        modalLink.textContent = project.githubLabel;
      }

      openModal(projectModal, btn);
    });
  });

  if (projectModalClose && projectModal) {
    projectModalClose.addEventListener('click', () => closeModal(projectModal));
    projectModal.addEventListener('click', (event) => {
      if (event.target === projectModal) closeModal(projectModal);
    });
  }

  // Resume Preview Modal
  const resumeModal = document.getElementById('resume-modal');
  const previewResumeBtn = document.getElementById('preview-resume-btn');
  const resumeModalClose = document.getElementById('resume-modal-close');
  const printResumeBtn = document.getElementById('print-resume-btn');

  if (previewResumeBtn && resumeModal) {
    previewResumeBtn.addEventListener('click', () => openModal(resumeModal, previewResumeBtn));
  }

  if (resumeModalClose && resumeModal) {
    resumeModalClose.addEventListener('click', () => closeModal(resumeModal));
    resumeModal.addEventListener('click', (event) => {
      if (event.target === resumeModal) closeModal(resumeModal);
    });
  }

  if (printResumeBtn) {
    printResumeBtn.addEventListener('click', () => {
      window.print();
    });
  }

  // Global Escape Key Handler for Modals & Mobile Menu
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (projectModal && !projectModal.hidden) closeModal(projectModal);
    if (resumeModal && !resumeModal.hidden) closeModal(resumeModal);
    if (menuToggle && menuToggle.getAttribute('aria-expanded') === 'true') {
      setMobileMenuOpen(false);
      menuToggle.focus();
    }
  });

  /* =========================================================================
     7. Copy Email to Clipboard
     ========================================================================= */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.getAttribute('data-copy-text') || 'cse2026b04@rcciit.org.in';
      const defaultLabel = 'Copy Email';

      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(email);
        } else {
          const tempInput = document.createElement('input');
          tempInput.value = email;
          document.body.appendChild(tempInput);
          tempInput.select();
          document.execCommand('copy');
          document.body.removeChild(tempInput);
        }
        copyEmailBtn.textContent = 'Copied';
        window.setTimeout(() => {
          copyEmailBtn.textContent = defaultLabel;
        }, 2000);
      } catch {
        copyEmailBtn.textContent = email;
      }
    });
  }

  /* =========================================================================
     8. Client-Side Validated Contact Form (Opens Pre-filled Mailto Draft)
     ========================================================================= */
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');

  const setFieldError = (inputId, errorId, message) => {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (input) input.setAttribute('aria-invalid', message ? 'true' : 'false');
    if (errorEl) errorEl.textContent = message;
  };

  if (contactForm) {
    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const nameInput = document.getElementById('contact-name');
      const emailInput = document.getElementById('contact-email');
      const subjectInput = document.getElementById('contact-subject');
      const messageInput = document.getElementById('contact-message');

      const name = nameInput ? nameInput.value.trim() : '';
      const email = emailInput ? emailInput.value.trim() : '';
      const subject = subjectInput ? subjectInput.value.trim() : '';
      const message = messageInput ? messageInput.value.trim() : '';

      let hasError = false;

      if (name.length < 2) {
        setFieldError('contact-name', 'error-name', 'Please enter your name (at least 2 characters).');
        hasError = true;
      } else {
        setFieldError('contact-name', 'error-name', '');
      }

      const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailPattern.test(email)) {
        setFieldError('contact-email', 'error-email', 'Please enter a valid email address.');
        hasError = true;
      } else {
        setFieldError('contact-email', 'error-email', '');
      }

      if (subject.length < 3) {
        setFieldError('contact-subject', 'error-subject', 'Please include a short subject.');
        hasError = true;
      } else {
        setFieldError('contact-subject', 'error-subject', '');
      }

      if (message.length < 10) {
        setFieldError(
          'contact-message',
          'error-message',
          'Please write a message of at least 10 characters.'
        );
        hasError = true;
      } else {
        setFieldError('contact-message', 'error-message', '');
      }

      if (hasError) {
        if (formStatus) {
          formStatus.textContent = 'Please resolve the highlighted fields above.';
          formStatus.classList.add('is-error');
        }
        return;
      }

      const mailtoSubject = encodeURIComponent(`[Portfolio] ${subject}`);
      const mailtoBody = encodeURIComponent(
        `Name: ${name}\nEmail: ${email}\n\n${message}`
      );
      const mailtoLink = `mailto:cse2026b04@rcciit.org.in?subject=${mailtoSubject}&body=${mailtoBody}`;

      if (formStatus) {
        formStatus.classList.remove('is-error');
        formStatus.textContent = 'Opening your email client with your prepared message.';
      }

      window.location.href = mailtoLink;
      contactForm.reset();
    });
  }

  /* =========================================================================
     9. Footer Year Sync
     ========================================================================= */
  const yearEl = document.getElementById('current-year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
