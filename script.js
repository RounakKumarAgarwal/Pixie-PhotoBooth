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

// Booking form
document.getElementById('bookingForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    const statusEl = document.getElementById('bookingStatus');
    const btn = this.querySelector('.booking-btn');
    btn.textContent = 'Sending…';
    btn.disabled = true;
    try {
        const res = await fetch('/add-booking', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(Object.fromEntries(new FormData(this)))
        });
        statusEl.textContent = '✅ Thank you! We\'ll get back to you within 24 hours.';
        this.reset();
    } catch {
        statusEl.textContent = '❌ Something went wrong. Please reach us on WhatsApp.';
    } finally {
        btn.textContent = 'Send Enquiry ✨';
        btn.disabled = false;
    }
    setTimeout(() => { statusEl.textContent = ''; }, 6000);
});

// Reviews — load from server
async function loadReviews() {
    try {
        const res = await fetch('/reviews');
        const data = await res.json();
        const container = document.getElementById('reviewsContainer');
        if (!Array.isArray(data) || data.length === 0) {
            container.innerHTML = '<p class="no-reviews-msg">No reviews yet. Be the first to leave one!</p>';
            return;
        }
        container.innerHTML = data.map(r => `
            <div class="review-item">
                <p>${r.review}</p>
                <small>${new Date(r.date).toLocaleDateString('en-IN', { year:'numeric', month:'long', day:'numeric' })}</small>
            </div>
        `).join('');
    } catch (e) {
        console.error('Could not load reviews:', e);
    }
}

// Reviews — submit
document.getElementById('reviewForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    const text = document.getElementById('reviewText').value.trim();
    if (!text) return;
    try {
        await fetch('/add-review', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ review: text })
        });
        document.getElementById('reviewText').value = '';
        loadReviews();
    } catch (err) {
        console.error('Submit error:', err);
    }
});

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

// Init
loadReviews();
