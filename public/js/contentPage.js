import { ThemeComponent } from './components/theme.component.js';
import { ConsentComponent } from './components/consent.component.js';

/**
 * Inicializador ligero para páginas editoriales, guías técnicas, legales y contacto
 */
document.addEventListener('DOMContentLoaded', () => {
  new ThemeComponent('themeToggleBtn', 'themeIcon');
  new ConsentComponent();

  // Navegación móvil accesible
  const mobileNavBtn = document.getElementById('mobileNavToggleBtn');
  const mobileNavPanel = document.getElementById('mobileNavPanel');
  if (mobileNavBtn && mobileNavPanel) {
    mobileNavBtn.addEventListener('click', () => {
      const isOpen = mobileNavPanel.classList.toggle('active');
      mobileNavBtn.setAttribute('aria-expanded', String(isOpen));
    });
  }

  // Formulario de contacto / DMCA en /contacto
  const contactForm = document.getElementById('contactForm');
  const contactFeedback = document.getElementById('contactFeedback');
  if (contactForm && contactFeedback) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = (document.getElementById('contactName')?.value || '').trim();
      const email = (document.getElementById('contactEmail')?.value || '').trim();
      const topic = (document.getElementById('contactTopic')?.value || 'Consulta General').trim();
      const message = (document.getElementById('contactMessage')?.value || '').trim();

      if (!name || !email || !message) {
        return;
      }

      const subject = encodeURIComponent(`[MediaScraper] ${topic} — ${name}`);
      const body = encodeURIComponent(
        `Nombre: ${name}\nCorreo: ${email}\nMotivo: ${topic}\n\nMensaje:\n${message}`
      );
      const mailtoHref = `mailto:andresksa123@gmail.com?subject=${subject}&body=${body}`;

      contactFeedback.className = 'form-feedback success';
      contactFeedback.textContent = '';

      const msgText = document.createTextNode(
        'Hemos preparado tu mensaje para enviarlo a nuestro equipo (andresksa123@gmail.com). Si tu cliente de correo no se abrió automáticamente, usa este enlace directo: '
      );
      const directLink = document.createElement('a');
      directLink.href = mailtoHref;
      directLink.textContent = 'Abrir cliente de correo';
      directLink.style.color = 'inherit';
      directLink.style.textDecoration = 'underline';

      contactFeedback.appendChild(msgText);
      contactFeedback.appendChild(directLink);

      window.location.href = mailtoHref;
      contactForm.reset();
    });
  }
});
