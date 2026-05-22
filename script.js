// Smooth scrolling for navigation
document.querySelectorAll('.menu .link[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (!target) return;

        const headerOffset = 90;
        const offsetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerOffset;
        const startPosition = window.pageYOffset;
        const distance = offsetPosition - startPosition;
        const duration = 800;
        let start = null;

        function easeInOutCubic(t) {
            return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        }

        function animation(currentTime) {
            if (start === null) start = currentTime;
            const timeElapsed = currentTime - start;
            const progress = Math.min(timeElapsed / duration, 1);
            window.scrollTo(0, startPosition + distance * easeInOutCubic(progress));
            if (timeElapsed < duration) requestAnimationFrame(animation);
        }

        requestAnimationFrame(animation);
    });
});

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Page loader
window.addEventListener('load', () => {
    const loader = document.querySelector('.page-loader');
    if (loader) {
        setTimeout(() => loader.classList.add('done'), prefersReducedMotion ? 0 : 650);
    }
});

// Section dots nav
const sectionDots = document.querySelector('.section-dots');
const sections = [...document.querySelectorAll('section[id]')];
const dotLabels = {
    home: 'Home',
    learned: 'Learned',
    portfolio: 'Work',
    grades: 'Grades',
    cores: 'COREs',
    goals: 'Goals',
    'ninth-grade': '9th',
    career: 'Future',
    'next-year': 'Next'
};

if (sectionDots) {
    sections.forEach(section => {
        const a = document.createElement('a');
        a.href = `#${section.id}`;
        a.setAttribute('data-label', dotLabels[section.id] || section.id);
        a.addEventListener('click', e => {
            e.preventDefault();
            section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
        sectionDots.appendChild(a);
    });
}

// Scroll reveal + section in-view
const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            if (entry.target.classList.contains('section')) {
                entry.target.classList.add('in-view');
            }
        }
    });
}, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

document.querySelectorAll('.animate-slide-up').forEach(el => revealObserver.observe(el));
sections.forEach(s => revealObserver.observe(s));

// Active section spy
const spyObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        document.querySelectorAll('.section-dots a').forEach(dot => {
            dot.classList.toggle('active', dot.getAttribute('href') === `#${id}`);
        });
        document.querySelectorAll('.menu .link').forEach(link => {
            link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
        });
    });
}, { threshold: 0.35, rootMargin: '-30% 0px -55% 0px' });

sections.forEach(s => spyObserver.observe(s));

// Unified scroll effects
const header = document.querySelector('.header');
const scrollProgress = document.querySelector('.scroll-progress');
const backToTop = document.querySelector('.back-to-top');
const heroBackground = document.querySelector('.hero-background');
let lastScroll = 0;
let ticking = false;

window.addEventListener('scroll', () => {
    if (!ticking) {
        window.requestAnimationFrame(() => {
            const currentScroll = window.pageYOffset;
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;

            if (scrollProgress && docHeight > 0) {
                scrollProgress.style.width = `${(currentScroll / docHeight) * 100}%`;
            }

            if (header) {
                if (currentScroll <= 0) header.classList.remove('hidden');
                else if (currentScroll < lastScroll) header.classList.remove('hidden');
                else if (currentScroll > lastScroll) header.classList.add('hidden');
            }

            if (backToTop) {
                backToTop.classList.toggle('show', currentScroll > window.innerHeight * 0.6);
                backToTop.hidden = currentScroll <= window.innerHeight * 0.6;
            }

            if (heroBackground && !prefersReducedMotion) {
                heroBackground.style.transform = `translateY(${currentScroll * 0.35}px)`;
            }

            lastScroll = currentScroll;
            ticking = false;
        });
        ticking = true;
    }
}, { passive: true });

if (backToTop) {
    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

// Cursor glow (desktop only)
const cursorGlow = document.querySelector('.cursor-glow');
if (cursorGlow && !prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
    let glowX = 0;
    let glowY = 0;
    document.addEventListener('mousemove', e => {
        glowX = e.clientX;
        glowY = e.clientY;
        cursorGlow.style.left = `${glowX}px`;
        cursorGlow.style.top = `${glowY}px`;
        document.body.classList.add('cursor-active');
    });
    document.addEventListener('mouseleave', () => {
        document.body.classList.remove('cursor-active');
    });
}

// 3D tilt on cards
if (!prefersReducedMotion) {
    document.querySelectorAll('.tilt-card').forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = (e.clientX - rect.left) / rect.width - 0.5;
            const y = (e.clientY - rect.top) / rect.height - 0.5;
            card.style.transform = `perspective(800px) rotateX(${y * -5}deg) rotateY(${x * 5}deg) translateY(-4px)`;
            card.classList.add('tilt-active');
        });
        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
            card.classList.remove('tilt-active');
        });
    });
}

// Hamburger → first section
const labelCheck = document.getElementById('label-check');
const hamburgerContainer = document.querySelector('.hamburger-container');

function scrollToFirstSection() {
    const hero = document.querySelector('.hero');
    const learned = document.querySelector('#learned');
    if (!hero || !learned) return;

    const headerOffset = 88;
    const targetTop = learned.getBoundingClientRect().top + window.pageYOffset - headerOffset;
    const heroBottom = hero.offsetTop + hero.offsetHeight;
    const scrollTarget = Math.min(targetTop, heroBottom - 40);

    window.scrollTo({ top: Math.max(0, scrollTarget), behavior: 'smooth' });

    if (labelCheck) {
        setTimeout(() => {
            labelCheck.checked = false;
        }, 600);
    }
}

if (labelCheck && hamburgerContainer) {
    labelCheck.addEventListener('change', function () {
        if (this.checked) {
            scrollToFirstSection();
        }
    });
}

const imageModal = document.getElementById('imageModal');
const modalImage = document.getElementById('modalImage');
const modalClose = document.querySelector('.modal-close');

function closeModal() {
    imageModal.classList.remove('show');
    document.body.style.overflow = '';
}

if (modalClose) modalClose.addEventListener('click', closeModal);
imageModal.addEventListener('click', (e) => { if (e.target === imageModal) closeModal(); });
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && imageModal.classList.contains('show')) closeModal();
});

// Media slots: show image only when file exists (Semester 2 files)
document.querySelectorAll('.media-slot').forEach(slot => {
    const img = slot.querySelector('.media-slot-img');
    if (!img || !img.getAttribute('src')) return;

    const src = img.getAttribute('src');
    const probe = new Image();

    probe.onload = () => {
        slot.classList.add('has-image');
        img.hidden = false;
        if (!img.getAttribute('data-image')) img.setAttribute('data-image', src);
        img.addEventListener('click', () => {
            modalImage.setAttribute('src', src);
            imageModal.classList.add('show');
            document.body.style.overflow = 'hidden';
        });
    };

    probe.onerror = () => {
        img.removeAttribute('src');
        img.hidden = true;
    };

    probe.src = src;
});

