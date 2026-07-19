/* =========================================================
   ALTURA DO CABEÇALHO
   Usada pelo CSS (scroll-padding-top / scroll-margin-top) para
   que o cabeçalho fixo nunca sobreponha o topo das seções.
========================================================= */
const header = document.querySelector('.header');

function setHeaderHeightVar() {
  document.documentElement.style.setProperty('--header-height', `${header.offsetHeight}px`);
}

setHeaderHeightVar();
window.addEventListener('load', setHeaderHeightVar);

// No celular, rolar a tela para uma nova seção faz a barra de endereço do
// navegador esconder/aparecer, o que dispara "resize" só por causa da
// mudança de ALTURA da tela (não da largura). Recalcular o header nesses
// casos causava reflow no meio do scroll e dava a sensação de travada.
// Por isso só recalculamos quando a LARGURA muda de verdade.
let lastWindowWidth = window.innerWidth;
function handleWindowResize() {
  if (window.innerWidth === lastWindowWidth) return;
  lastWindowWidth = window.innerWidth;
  setHeaderHeightVar();
}
window.addEventListener('resize', handleWindowResize);

/* =========================================================
   TEXTO ANIMADO (efeito de digitação)
   Feito em JS para funcionar de forma confiável em qualquer
   navegador (a versão só em CSS podia "sobrepor" palavras
   em alguns navegadores mobile).
========================================================= */
const typedSpan = document.getElementById('typed-span');

if (typedSpan) {
  const phrases = [
    'Acadêmico de Odontologia',
    'Evoluindo sempre',
    'Construindo experiência',
    'Postura profissional'
  ];

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    typedSpan.textContent = phrases[0];
  } else {
    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;

    function typeLoop() {
      const current = phrases[phraseIndex];

      if (!deleting) {
        charIndex++;
        typedSpan.textContent = current.slice(0, charIndex);

        if (charIndex === current.length) {
          deleting = true;
          setTimeout(typeLoop, 1600); // pausa lendo a frase completa
          return;
        }
      } else {
        charIndex--;
        typedSpan.textContent = current.slice(0, charIndex);

        if (charIndex === 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
        }
      }

      setTimeout(typeLoop, deleting ? 35 : 75);
    }

    typeLoop();
  }
}

/* =========================================================
   MENU MOBILE
========================================================= */
const menuIcon = document.querySelector('#menu-icon');
const menuIconUse = menuIcon.querySelector('use');
const navMenu = document.querySelector('#nav-menu');

function openMenu() {
  navMenu.classList.add('active');
  menuIcon.setAttribute('aria-expanded', 'true');
  menuIcon.setAttribute('aria-label', 'Fechar menu');
  menuIconUse.setAttribute('href', '#icon-close');
}

function closeMenu() {
  navMenu.classList.remove('active');
  menuIcon.setAttribute('aria-expanded', 'false');
  menuIcon.setAttribute('aria-label', 'Abrir menu');
  menuIconUse.setAttribute('href', '#icon-menu');
}

menuIcon.addEventListener('click', () => {
  navMenu.classList.contains('active') ? closeMenu() : openMenu();
});

// fecha o menu ao clicar fora dele
document.addEventListener('click', (e) => {
  const clickedOutside = !navMenu.contains(e.target) && !menuIcon.contains(e.target);
  if (navMenu.classList.contains('active') && clickedOutside) closeMenu();
});

// fecha o menu com a tecla Esc (acessibilidade via teclado)
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && navMenu.classList.contains('active')) closeMenu();
});

/* =========================================================
   NAVEGAÇÃO ATIVA CONFORME A ROLAGEM (scroll-spy)
   A rolagem suave em si é feita pelo CSS (scroll-behavior),
   aqui só destacamos o link correspondente à seção visível.
========================================================= */
const navLinks = document.querySelectorAll('.nav-link');
const sections = document.querySelectorAll('main section[id]');

navLinks.forEach(link => {
  link.addEventListener('click', closeMenu);
});

const spyObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;

    const id = entry.target.getAttribute('id');
    navLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
    });
  });
}, { rootMargin: '-45% 0px -50% 0px' });

sections.forEach(section => spyObserver.observe(section));

/* =========================================================
   REVELAÇÃO SUAVE DO CONTEÚDO AO ROLAR
   A classe "reveal" só é adicionada aqui: assim, se o JS não
   carregar por algum motivo, o conteúdo continua visível.
========================================================= */
const revealTargets = document.querySelectorAll(
  '.services-container, .resume-container, .portfolio-container, .contact-container'
);

const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

revealTargets.forEach(target => {
  target.classList.add('reveal');
  revealObserver.observe(target);
});

/* =========================================================
   ABAS DO CURRÍCULO
========================================================= */
const resumeBtns = document.querySelectorAll('.resume-btn');
const resumeDetails = document.querySelectorAll('.resume-detail');

resumeBtns.forEach((btn, idx) => {
  btn.addEventListener('click', () => {
    resumeBtns.forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    resumeDetails.forEach(detail => detail.classList.remove('active'));

    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    resumeDetails[idx].classList.add('active');
  });
});

/* =========================================================
   CARROSSEL DO PORTFÓLIO
   Calculado a partir da quantidade real de slides (não fixo
   em 4), então funciona mesmo se novos projetos forem
   adicionados no futuro.
========================================================= */
const imgSlide = document.querySelector('.img-slide');
const imgItems = document.querySelectorAll('.portfolio-carousel .img-item');
const portfolioDetails = document.querySelectorAll('.portfolio-detail');
const arrowLeft = document.querySelector('.arrow-left');
const arrowRight = document.querySelector('.arrow-right');

let slideIndex = 0;
const lastSlideIndex = imgItems.length - 1;

function updateCarousel() {
  imgSlide.style.transform = `translateX(-${slideIndex * 100}%)`;

  portfolioDetails.forEach((detail, i) => {
    detail.classList.toggle('active', i === slideIndex);
  });

  arrowLeft.disabled = slideIndex === 0;
  arrowRight.disabled = slideIndex === lastSlideIndex;
}

arrowRight.addEventListener('click', () => {
  if (slideIndex < lastSlideIndex) {
    slideIndex++;
    updateCarousel();
  }
});

arrowLeft.addEventListener('click', () => {
  if (slideIndex > 0) {
    slideIndex--;
    updateCarousel();
  }
});

updateCarousel(); // garante que o estado inicial (slide, setas) esteja sempre correto

/* =========================================================
   ANO AUTOMÁTICO NO RODAPÉ
========================================================= */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* =========================================================
   FORMULÁRIO DE CONTATO (AJAX via FormSubmit)
========================================================= */
const contactForm = document.querySelector('#contactForm');
const formStatus = document.querySelector('#formStatus');

if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault(); // não recarregar a página (site é uma página só)

    const submitBtn = contactForm.querySelector('button[type="submit"]');
    submitBtn.disabled = true;

    if (formStatus) {
      formStatus.textContent = 'Enviando...';
      formStatus.classList.remove('success', 'error');
    }

    try {
      const formData = new FormData(contactForm);

      const response = await fetch(contactForm.action, {
        method: 'POST',
        body: formData,
        headers: { Accept: 'application/json' }
      });

      const result = await response.json().catch(() => null);
      const succeeded = response.ok && (!result || result.success !== 'false');

      if (succeeded) {
        if (formStatus) {
          formStatus.textContent = 'Mensagem enviada! Vou te responder em breve. ✅';
          formStatus.classList.add('success');
        }
        contactForm.reset();
      } else {
        if (formStatus) {
          formStatus.textContent = 'Não consegui enviar agora. Tenta de novo em alguns segundos. ⚠️';
          formStatus.classList.add('error');
        }
      }
    } catch (err) {
      if (formStatus) {
        formStatus.textContent = 'Falha de conexão. Verifica tua internet e tenta de novo. ⚠️';
        formStatus.classList.add('error');
      }
    } finally {
      submitBtn.disabled = false;
    }
  });
}
