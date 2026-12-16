/**
 * Gestor de Consentimiento de Cookies y Google Consent Mode v2 (CMP Ligero, Zero-CLS)
 */
const CONSENT_STORAGE_KEY = 'mediascraper_consent_v1';

function ensureGtag() {
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
  }
}

function applyConsentSignals(consentState, isUpdate = false) {
  ensureGtag();
  const mode = isUpdate ? 'update' : 'default';
  const grantedAds = consentState.ads ? 'granted' : 'denied';
  const grantedAnalytics = consentState.analytics ? 'granted' : 'denied';

  window.gtag('consent', mode, {
    ad_storage: grantedAds,
    ad_user_data: grantedAds,
    ad_personalization: grantedAds,
    analytics_storage: grantedAnalytics,
    functionality_storage: 'granted',
    security_storage: 'granted'
  });
}

export class ConsentComponent {
  constructor() {
    this.banner = null;
    this.init();
  }

  getSavedConsent() {
    try {
      const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      if (typeof parsed === 'object' && parsed !== null) {
        return {
          ads: Boolean(parsed.ads),
          analytics: Boolean(parsed.analytics),
          timestamp: parsed.timestamp || Date.now()
        };
      }
    } catch (e) {
      // Ignorar errores de almacenamiento restringido
    }
    return null;
  }

  saveConsent(consentState) {
    const payload = {
      ads: Boolean(consentState.ads),
      analytics: Boolean(consentState.analytics),
      timestamp: Date.now()
    };
    try {
      localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      // Modo privado sin localStorage
    }
    applyConsentSignals(payload, true);
    this.hideBanner();
  }

  init() {
    const saved = this.getSavedConsent();
    if (saved) {
      applyConsentSignals(saved, false);
    } else {
      // Por defecto conservador hasta que el usuario elija preferencia
      applyConsentSignals({ ads: false, analytics: false }, false);
    }

    this.mountBanner();
    this.bindPreferenceTriggers();

    if (!saved) {
      this.showBanner();
    }
  }

  mountBanner() {
    if (document.getElementById('cookieConsentBanner')) {
      this.banner = document.getElementById('cookieConsentBanner');
      return;
    }

    const banner = document.createElement('section');
    banner.id = 'cookieConsentBanner';
    banner.className = 'consent-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Preferencias de privacidad y cookies');
    banner.innerHTML = `
      <div class="consent-header">
        <span class="consent-title"><i class="ri-shield-check-line" aria-hidden="true"></i> Privacidad y Cookies en MediaScraper</span>
      </div>
      <p class="consent-desc">
        Utilizamos almacenamiento local esencial (tema visual e historial en tu navegador) y cookies de terceros de <strong>Google AdSense</strong> para financiar esta plataforma gratuita y sus guías técnicas. Puedes elegir anuncios personalizados o continuar solo con cookies esenciales. Consulta nuestra
        <a href="/privacidad">Política de Privacidad y Cookies</a>.
      </p>
      <div class="consent-actions">
        <button type="button" id="consentEssentialBtn" class="consent-btn-essential">Solo esenciales</button>
        <button type="button" id="consentAcceptAllBtn" class="consent-btn-accept">Aceptar todas</button>
      </div>
    `;

    document.body.appendChild(banner);
    this.banner = banner;

    const acceptBtn = banner.querySelector('#consentAcceptAllBtn');
    const essentialBtn = banner.querySelector('#consentEssentialBtn');

    if (acceptBtn) {
      acceptBtn.addEventListener('click', () => {
        this.saveConsent({ ads: true, analytics: true });
      });
    }

    if (essentialBtn) {
      essentialBtn.addEventListener('click', () => {
        this.saveConsent({ ads: false, analytics: false });
      });
    }
  }

  bindPreferenceTriggers() {
    document.querySelectorAll('[data-open-consent]').forEach((trigger) => {
      trigger.addEventListener('click', (e) => {
        e.preventDefault();
        this.showBanner();
      });
    });
  }

  showBanner() {
    if (this.banner) {
      this.banner.classList.add('active');
    }
  }

  hideBanner() {
    if (this.banner) {
      this.banner.classList.remove('active');
    }
  }
}
