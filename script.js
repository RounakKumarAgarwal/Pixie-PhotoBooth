
        // Mobile menu toggle
        function toggleMenu() {
            document.getElementById('navLinks').classList.toggle('active');
        }
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', () => {
                document.getElementById('navLinks').classList.remove('active');
            });
        });

        // Smooth scroll for anchor links
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });

        // Scroll animations
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) entry.target.classList.add('visible');
            });
        }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });
        document.querySelectorAll('.fade-in').forEach(el => observer.observe(el));

        // Review submission
        let reviews = [];
        function submitReview() {
            const reviewText = document.getElementById('reviewText').value.trim();
            if (reviewText) {
                reviews.push({ text: reviewText, date: new Date().toLocaleDateString() });
                displayReviews();
                document.getElementById('reviewText').value = '';
            } else alert('Please write a review before submitting!');
        }
        function displayReviews() {
            const container = document.getElementById('reviewsContainer');
            if (reviews.length === 0) {
                container.innerHTML = 'No reviews yet. Be the first to leave one!';
                container.className = 'no-reviews';
            } else {
                container.className = '';
                container.innerHTML = reviews.map(r => `<div class="review-item"><p style="color: var(--text); margin-bottom: 0.5rem;">${r.text}</p><small style="color: var(--text-light);">${r.date}</small></div>`).join('');
            }
        }

        // Modal functions
        function openModal(type) {
            const modal = document.getElementById(type + 'Modal');
            if (modal) {
                modal.classList.add('active');
                document.body.style.overflow = 'hidden';
            }
        }
        function closeModal(event, type) {
            const modal = document.getElementById(type + 'Modal');
            if (!modal) return;
            if (event && event.target !== modal && event.target !== modal.querySelector('.modal-close') && !event.target.closest('.modal-close')) {
                // only close if clicked on overlay or close button
                if (!event.target.classList.contains('modal-overlay') && !event.target.closest('.modal-close')) return;
            }
            modal.classList.remove('active');
            document.body.style.overflow = '';
        }
        // Close modals with Escape key
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                ['privacyModal', 'refundModal', 'termsModal'].forEach(id => {
                    const modal = document.getElementById(id);
                    if (modal && modal.classList.contains('active')) {
                        modal.classList.remove('active');
                        document.body.style.overflow = '';
                    }
                });
            }
        });

        // Ensure all policy links call openModal and prevent default
        document.querySelectorAll('.footer-links a').forEach(link => {
            link.addEventListener('click', function (e) {
                e.preventDefault();
                const text = this.innerText.toLowerCase();
                if (text.includes('privacy')) openModal('privacy');
                else if (text.includes('refund')) openModal('refund');
                else if (text.includes('terms')) openModal('terms');
            });
        });
        const API_URL = "http://localhost:5000";

        // Load Reviews
        async function loadReviews() {
            const response = await fetch(`${API_URL}/reviews`);
            const reviews = await response.json();

            const container = document.getElementById("reviewsContainer");
            container.innerHTML = "";

            reviews.forEach(r => {
                const div = document.createElement("div");
                div.classList.add("review-item");

                div.innerHTML = `
            <p style="color: var(--text); margin-bottom: 0.5rem;">
                ${r.review}
            </p>
            <small style="color: var(--text-light);">
                ${new Date(r.date).toLocaleDateString()}
            </small>
        `;

                container.appendChild(div);
            });
        }

        // Submit Review
        document.getElementById("reviewForm").addEventListener("submit", async function (e) {
            e.preventDefault();

            const reviewText = document.getElementById("reviewText").value;

            await fetch(`${API_URL}/add-review`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ review: reviewText })
            });

            document.getElementById("reviewText").value = "";
            loadReviews();
        });

        loadReviews();


   