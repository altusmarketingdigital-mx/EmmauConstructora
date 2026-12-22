/* Main JavaScript */

document.addEventListener('DOMContentLoaded', () => {
    console.log('EMMAU Script Loaded');

    /* --- Initialize AOS (Animate On Scroll) --- */
    if (typeof AOS !== 'undefined') {
        AOS.init({
            once: true, // Whether animation should happen only once - while scrolling down
            offset: 100, // Offset (in px) from the original trigger point
            duration: 800, // Values from 0 to 3000, with step 50ms
            easing: 'ease-out-cubic',
        });
    }

    /* --- Swiper Slider Init --- */
    if (typeof Swiper !== 'undefined') {
        const swiper = new Swiper('.projects-slider', {
            loop: true,
            slidesPerView: 1,
            spaceBetween: 30,
            autoplay: {
                delay: 4000,
                disableOnInteraction: false,
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            },
            navigation: {
                nextEl: '.swiper-button-next',
                prevEl: '.swiper-button-prev',
            },
            breakpoints: {
                640: {
                    slidesPerView: 1,
                },
                768: {
                    slidesPerView: 2,
                },
                1024: {
                    slidesPerView: 3,
                },
            },
        });
    }

    /* --- Mobile Menu Toggle --- */
    const navMenu = document.getElementById('nav-menu');
    const navToggle = document.getElementById('nav-toggle');
    const navClose = document.getElementById('nav-close');
    const navLinks = document.querySelectorAll('.nav-link');

    if (navToggle) {
        navToggle.addEventListener('click', () => {
            navMenu.classList.add('show-menu');
        });
    }

    if (navClose) {
        navClose.addEventListener('click', () => {
            navMenu.classList.remove('show-menu');
        });
    }

    // Close menu when clicking a link
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('show-menu');
        });
    });

    /* --- Header Scroll Effect (Transparent to Solid) --- */
    const header = document.getElementById('header');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
    });

    /* --- Number Counter Animation (Reuse Logic) --- */
    const metricsSection = document.querySelector('.metrics-strip');
    const counters = document.querySelectorAll('.metric-num');
    let hasAnimated = false;

    if (metricsSection && counters.length > 0) {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !hasAnimated) {
                    counters.forEach(counter => {
                        const targetText = counter.innerText;
                        const target = parseInt(targetText.replace(/\D/g, '')); // Strip non-digits
                        if (isNaN(target)) return;

                        const duration = 2000;
                        const increment = target / (duration / 20);

                        let current = 0;
                        const updateCounter = () => {
                            current += increment;
                            if (current < target) {
                                counter.innerText = Math.ceil(current) + (targetText.includes('+') ? '+' : '') + (targetText.includes('%') ? '%' : '');
                                setTimeout(updateCounter, 20);
                            } else {
                                counter.innerText = targetText;
                            }
                        };
                        updateCounter();
                    });
                    hasAnimated = true;
                }
            });
        }, { threshold: 0.5 });

        observer.observe(metricsSection);
    }

    /* --- Portfolio Filtering Logic --- */
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectItems = document.querySelectorAll('.showcase-item');

    if (filterBtns.length > 0 && projectItems.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Remove active class from all
                filterBtns.forEach(b => b.classList.remove('active'));
                // Add active to current
                btn.classList.add('active');

                const filterValue = btn.textContent.trim();

                projectItems.forEach(item => {
                    const category = item.querySelector('.cat').textContent.trim();

                    if (filterValue === 'Todo') {
                        item.style.display = item.classList.contains('featured') ? 'block' : 'none';
                    } else if (category === filterValue) {
                        item.style.display = 'block';
                    } else {
                        item.style.display = 'none';
                    }

                    if (item.style.display === 'block') {
                        // Re-trigger AOS slightly to animate appearance if needed
                        item.classList.remove('aos-animate');
                        setTimeout(() => item.classList.add('aos-animate'), 50);
                    }
                });

                // Refresh AOS layout if items shift
                setTimeout(() => AOS.refresh(), 100);
            });
        });

        // Trigger click on active button to set initial state
        const activeBtn = document.querySelector('.filter-btn.active');
        if (activeBtn) {
            activeBtn.click();
        }
    }
    /* --- Contact Form Handling --- */
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            const submitBtn = contactForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerText;
            
            // Get values
            const name = contactForm.querySelector('[name="name"]').value;
            const phone = contactForm.querySelector('[name="phone"]').value;
            const email = contactForm.querySelector('[name="email"]').value;
            const message = contactForm.querySelector('[name="message"]').value;

            if (!name || !email || !message) {
                alert('Por favor complete los campos obligatorios.');
                return;
            }

            // Show loading state
            submitBtn.disabled = true;
            submitBtn.innerText = 'Enviando...';

            try {
                const response = await fetch('send_contact.php', {
                    method: 'POST',
                    headers: {
                        'Accept': 'application/json',
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        name: name,
                        phone: phone,
                        email: email,
                        message: message
                    })
                });

                let data;
                const contentType = response.headers.get("content-type");
                if (contentType && contentType.indexOf("application/json") !== -1) {
                    data = await response.json();
                }

                if (response.ok && data) {
                    // Success
                    contactForm.reset();
                    alert('¡Mensaje enviado con éxito! Nos pondremos en contacto contigo pronto.');
                } else {
                    // Error from PHP or Server
                    const errorMsg = (data && data.message) ? data.message : 'El servidor no pudo procesar el envío (Error ' + response.status + '). Por favor, asegúrate de estar usando un entorno con soporte para PHP.';
                    alert(errorMsg);
                }
            } catch (error) {
                // Network error or unexpected crash
                console.error('Submission error:', error);
                alert('Error de conexión o configuración del servidor. Si estás probando localmente, asegúrate de tener PHP habilitado.');
            } finally {
                // Restore button
                submitBtn.disabled = false;
                submitBtn.innerText = originalBtnText;
            }
        });
    }
    /* --- Video Modal Logic --- */
    const videoModal = document.getElementById('video-modal');
    const modalIframe = document.getElementById('modal-iframe');
    const closeModal = document.querySelector('.close-modal');
    const videoItems = document.querySelectorAll('.video-item');

    if (videoModal && videoItems.length > 0) {

        // Open Modal
        videoItems.forEach(item => {
            item.addEventListener('click', () => {
                const iframe = item.querySelector('iframe');
                if (iframe) {
                    let src = iframe.src;
                    // Add autoplay if not present
                    if (!src.includes('autoplay=1')) {
                        src += (src.includes('?') ? '&' : '?') + 'autoplay=1';
                    }
                    modalIframe.src = src;
                    videoModal.style.display = 'flex'; // Use flex for centering
                    document.body.style.overflow = 'hidden'; // Prevent scrolling
                }
            });
        });

        // Close Modal Function
        const closeModalFunc = () => {
            videoModal.style.display = 'none';
            modalIframe.src = ''; // Stop video
            document.body.style.overflow = ''; // Restore scrolling
        };

        // Close on X
        if (closeModal) {
            closeModal.addEventListener('click', closeModalFunc);
        }

        // Close on Outside Click
        window.addEventListener('click', (e) => {
            if (e.target === videoModal) {
                closeModalFunc();
            }
        });

        // Close on Escape Key
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && videoModal.style.display === 'block') {
                closeModalFunc();
            }
        });
    }

});
