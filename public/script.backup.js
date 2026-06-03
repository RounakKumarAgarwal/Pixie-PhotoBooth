// ── Mobile menu ──────────────────────────────────────────────────────────────
function toggleMenu() {
    const nav = document.getElementById('navLinks');
    const btn = document.getElementById('menuBtn');
    nav.classList.toggle('active');
    btn.classList.toggle('open');
}
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        document.getElementById('navLinks').classList.remove('active');
        document.getElementById('menuBtn').classList.remove('open');
    });
});

// ── Navbar scroll effect ─────────────────────────────────────────────────────
window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 50);
});

// ── Smooth scroll ────────────────────────────────────────────────────────────
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        if (href === '#careers') return; // handled by showCareers()
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});

// ── Scroll animations ────────────────────────────────────────────────────────
const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
    });
}, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

// ── Careers ──────────────────────────────────────────────────────────────────
function showCareers(e) {
    if (e) e.preventDefault();
    const section = document.getElementById('careers');
    section.classList.add('active');
    setTimeout(() => {
        section.scrollIntoView({ behavior: 'smooth', block: 'start' });
        section.querySelectorAll('.fade-in').forEach(el => observer.observe(el));
    }, 50);
}

function fillPosition(position) {
    document.getElementById('careerPosition').value = position;
    document.getElementById('careerPositionLabel').textContent = position;
    const wrap = document.getElementById('careerFormWrap');
    wrap.classList.add('active');
    setTimeout(() => wrap.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
}

document.getElementById('careerForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    const statusEl = document.getElementById('careerStatus');
    const btn = this.querySelector('button[type=submit]');
    btn.textContent = 'Submitting…';
    btn.disabled = true;

    const data = Object.fromEntries(new FormData(this));

    try {
        const res = await fetch('/api/bookings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error();
        statusEl.textContent = '✅ Application submitted! We\'ll be in touch soon.';
        statusEl.style.color = '#2e7d32';
        this.reset();
        document.getElementById('careerFormWrap').classList.remove('active');
    } catch {
        statusEl.textContent = '❌ Something went wrong. Please email us directly.';
        statusEl.style.color = '#CC0000';
    } finally {
        btn.textContent = 'Submit Application';
        btn.disabled = false;
    }
    setTimeout(() => { statusEl.textContent = ''; }, 6000);
});

// ── Booking Form ─────────────────────────────────────────────────────────────
document.getElementById('bookingForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    const statusEl = document.getElementById('bookingStatus');
    const btn = this.querySelector('button[type=submit]');
    btn.textContent = 'Sending…';
    btn.disabled = true;

    const data = Object.fromEntries(new FormData(this));

    try {
        const res = await fetch('/api/bookings', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error();
        statusEl.textContent = '✅ Thank you! We\'ll get back to you within 24 hours.';
        statusEl.style.color = '#2e7d32';
        this.reset();
    } catch {
        statusEl.textContent = '❌ Something went wrong. Please reach us on WhatsApp.';
        statusEl.style.color = '#CC0000';
    } finally {
        btn.textContent = 'Send Enquiry ✨';
        btn.disabled = false;
    }
    setTimeout(() => { statusEl.textContent = ''; }, 6000);
});

// ── Modals ───────────────────────────────────────────────────────────────────
function openModal(type) {
    const modal = document.getElementById(type + 'Modal');
    if (modal) { modal.classList.add('active'); document.body.style.overflow = 'hidden'; }
}
function closeModal(event, type) {
    const modal = document.getElementById(type + 'Modal');
    if (!modal) return;
    if (event && !event.target.classList.contains('modal-overlay') && !event.target.closest('.modal-close')) return;
    modal.classList.remove('active');
    document.body.style.overflow = '';
}
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        ['privacy', 'refund', 'terms'].forEach(type => {
            const modal = document.getElementById(type + 'Modal');
            if (modal?.classList.contains('active')) { modal.classList.remove('active'); document.body.style.overflow = ''; }
        });
    }
});
document.querySelectorAll('.footer-links a').forEach(link => {
    link.addEventListener('click', function (e) {
        e.preventDefault();
        const text = this.innerText.toLowerCase();
        if (text.includes('privacy')) openModal('privacy');
        else if (text.includes('refund')) openModal('refund');
        else if (text.includes('terms')) openModal('terms');
    });
});
