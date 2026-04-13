document.addEventListener('DOMContentLoaded', () => {
    // 1. Iniciar Feather Icons (Ícones)
    feather.replace();

    // 2. Mobile Menu Toggle
    const mobileToggle = document.querySelector('.mobile-toggle');
    const navLinks = document.querySelector('.nav-links');

    if (mobileToggle && navLinks) {
        mobileToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
            // Animação do ícone do botão
            const icon = mobileToggle.querySelector('svg');
            if (navLinks.classList.contains('active')) {
                icon.setAttribute('data-feather', 'x');
            } else {
                icon.setAttribute('data-feather', 'menu');
            }
            feather.replace();
        });
    }

    // 3. Scroll Reveal Animation usando Intersection Observer
    const revealElements = document.querySelectorAll('.fade-up, .fade-left');

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                // Opcional: parar de observar após a animação rodar uma vez
                observer.unobserve(entry.target);
            }
        });
    }, {
        root: null,
        rootMargin: '0px',
        threshold: 0.15 // Dispara quando 15% do elemento estiver visível
    });

    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // 4. Smooth Scrolling for Anchor Links (Opcional, caso o CSS scroll-behavior falhe em brawsers antigos)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;

            const targetElem = document.querySelector(targetId);
            if (targetElem) {
                // Fecha nav no mobile
                if (navLinks.classList.contains('active')) {
                    navLinks.classList.remove('active');
                    mobileToggle.querySelector('svg').setAttribute('data-feather', 'menu');
                    feather.replace();
                }

                const navHeight = document.querySelector('.navbar').offsetHeight;
                const elementPosition = targetElem.getBoundingClientRect().top;
                const offsetPosition = elementPosition + window.pageYOffset - navHeight;

                window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    // 5. Navbar Shrink on Scroll (Opicional: mudar a cor da nav ou blur)
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(5, 5, 5, 0.95)';
            navbar.style.boxShadow = '0 4px 30px rgba(0,0,0,0.5)';
        } else {
            navbar.style.background = 'rgba(5, 5, 5, 0.8)';
            navbar.style.boxShadow = 'none';
        }
    });

    // 6. Interactive Chart Animation
    const animatedChart = document.getElementById('animated-chart');
    const chartLine = document.getElementById('chart-line');
    const chartNodes = document.querySelectorAll('.chart-node');

    if (animatedChart && chartLine) {
        // Obter tamanho matemático exato da linha do SVG
        const pathLength = chartLine.getTotalLength();
        chartLine.style.strokeDasharray = pathLength;
        chartLine.style.strokeDashoffset = pathLength;

        // Limiares de progresso (X pos/total length aproximado)
        const nodeThresholds = [0.0, 0.25, 0.5, 0.75, 1.0];

        window.addEventListener('scroll', () => {
            const rect = animatedChart.getBoundingClientRect();
            const windowHeight = window.innerHeight;

            // Inicia quando aparece na base da tela, termina quando chega na metade
            const startPos = windowHeight - 50;
            const endPos = windowHeight * 0.45;

            let progress = (startPos - rect.top) / (startPos - endPos);

            if (progress < 0) progress = 0;
            if (progress > 1) progress = 1;

            // Animando o traçado:
            chartLine.style.strokeDashoffset = pathLength - (progress * pathLength);

            // Animando os pontos (nós):
            chartNodes.forEach((node, index) => {
                // Pequena folga (-0.05) para acender um pouco antes da linha bater nele
                if (progress >= nodeThresholds[index] - 0.05) {
                    node.classList.add('active');
                    if (index === chartNodes.length - 1 && progress === 1) {
                        node.classList.add('impact');
                    } else {
                        node.classList.remove('impact');
                    }
                } else {
                    node.classList.remove('active');
                    node.classList.remove('impact');
                }
            });
        });

        window.dispatchEvent(new Event('scroll'));
    }

    // 7. Interactive Custom Cursor & Particles
    const canvas = document.createElement('canvas');
    canvas.id = 'cursor-particles';
    Object.assign(canvas.style, {
        position: 'fixed',
        top: '0',
        left: '0',
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: '9999'
    });
    document.body.appendChild(canvas);

    const ctx = canvas.getContext('2d');
    let width = canvas.width = window.innerWidth;
    let height = canvas.height = window.innerHeight;

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    });

    const particles = [];
    let mouse = { x: -1000, y: -1000 };

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    function animateParticles() {
        ctx.clearRect(0, 0, width, height);

        // Spawn de partículas de forma contínua nos arredores do mouse
        // Ajustamos para (+8, +12) para que nasçam "ao redor" do corpo da seta SVG, e não na ponta aguda
        if (Math.random() > 0.4 && mouse.x > -1000) {
            particles.push({
                x: mouse.x + 8 + (Math.random() - 0.5) * 24, // Área de spawn mais ampla
                y: mouse.y + 12 + (Math.random() - 0.5) * 24,
                size: Math.random() * 1.5 + 0.5, // Partículas muito menores e refinadas
                speedX: (Math.random() - 0.5) * 0.3, // Velocidade bruscamente reduzida (calma fluida)
                speedY: (Math.random() - 0.5) * 0.3,
                life: 1
            });
        }

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];

            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(59, 130, 246, ${p.life})`;
            ctx.fill();

            // Órbita/Acompanhamento puxando para o centro de massa da seta, de forma muito suave (0.005)
            const targetX = mouse.x + 8;
            const targetY = mouse.y + 12;

            p.x += (targetX - p.x) * 0.005 + p.speedX;
            p.y += (targetY - p.y) * 0.005 + p.speedY;
            p.life -= 0.012; // Diminui o fade-out para que durem mais na órbita, parecendo "poeira" persistente

            if (p.life <= 0) {
                particles.splice(i, 1);
                i--;
            }
        }

        requestAnimationFrame(animateParticles);
    }

    animateParticles();

    // 8. Image Lightbox
    const modal = document.getElementById("lightbox-modal");
    const imgObj = document.getElementById("lightbox-img");
    const closeBtn = document.querySelector(".lightbox-close");
    const clickableAvatar = document.querySelector(".clickable-avatar");

    if (modal && clickableAvatar && imgObj && closeBtn) {
        clickableAvatar.addEventListener("click", function () {
            modal.style.display = "block";
            // Set slight delay for transition
            setTimeout(() => modal.classList.add("show"), 10);
            imgObj.src = this.src;
            document.body.style.overflow = "hidden"; // Prevent scrolling behind modal
        });

        const closeModal = () => {
            modal.classList.remove("show");
            setTimeout(() => {
                modal.style.display = "none";
                document.body.style.overflow = "auto";
            }, 300);
        };

        closeBtn.addEventListener("click", closeModal);
        modal.addEventListener("click", (e) => {
            if (e.target === modal) closeModal();
        });
    }

});
