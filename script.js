// Mobile menu
function toggleMenu() {
    const nav = document.getElementById('navLinks');
    const btn = document.getElementById('hamburger');
    nav.classList.toggle('active');
    btn.classList.toggle('open');
}
document.querySelectorAll('.nav-links a').forEach(link => {
    link.addEventListener('click', () => {
        document.getElementById('navLinks').classList.remove('active');
        document.getElementById('hamburger').classList.remove('open');
    });
});

// Navbar shadow on scroll
window.addEventListener('scroll', () => {
    document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 40);
});

// Smooth scroll
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
});

// Booking form handled by Tally embed


// Modals
function openModal(type) {
    const m = document.getElementById(type + 'Modal');
    if (m) { m.classList.add('active'); document.body.style.overflow = 'hidden'; }
}
function closeModal(event, type) {
    const m = document.getElementById(type + 'Modal');
    if (!m) return;
    if (event && !event.target.classList.contains('modal-overlay') && !event.target.closest('.modal-close')) return;
    m.classList.remove('active');
    document.body.style.overflow = '';
}
document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
        ['privacy','refund','terms'].forEach(t => {
            const m = document.getElementById(t + 'Modal');
            if (m && m.classList.contains('active')) { m.classList.remove('active'); document.body.style.overflow = ''; }
        });
    }
});
document.querySelectorAll('.footer-links a').forEach(link => {
    link.addEventListener('click', function(e) {
        e.preventDefault();
        const text = this.innerText.toLowerCase();
        if (text.includes('privacy')) openModal('privacy');
        else if (text.includes('refund')) openModal('refund');
        else if (text.includes('terms')) openModal('terms');
    });
});

