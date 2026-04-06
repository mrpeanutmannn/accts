(function () {
  'use strict';

  // Production GA4 measurement ID from analytics.google.com.
  // Can still be overridden by setting window.ACCTS_GA4_MEASUREMENT_ID before this file loads.
  const GA4_MEASUREMENT_ID = (window.ACCTS_GA4_MEASUREMENT_ID || 'G-M45KY5YT0M').trim();

  const CONSENT_KEY = 'cookie-consent';
  const CONSENT_ACCEPTED = 'accepted';
  const CONSENT_DECLINED = 'declined';

  const banner = document.getElementById('cookie-banner');
  const acceptBtn = document.getElementById('cookie-accept');
  const declineBtn = document.getElementById('cookie-decline');

  function getConsent() {
    return localStorage.getItem(CONSENT_KEY);
  }

  function setConsent(value) {
    localStorage.setItem(CONSENT_KEY, value);
    localStorage.setItem('cookie-consent-updated-at', new Date().toISOString());
  }

  function hideBanner() {
    if (banner) banner.style.display = 'none';
  }

  function showBanner() {
    if (banner) banner.style.display = 'flex';
  }

  function setCookie(name, value, maxAgeSeconds) {
    const cookie = `${name}=${value};path=/;SameSite=Lax${location.protocol === 'https:' ? ';Secure' : ''}` +
      (typeof maxAgeSeconds === 'number' ? `;max-age=${maxAgeSeconds}` : '');
    document.cookie = cookie;
  }

  function clearCookie(name) {
    document.cookie = `${name}=;path=/;expires=Thu, 01 Jan 1970 00:00:01 GMT;SameSite=Lax${location.protocol === 'https:' ? ';Secure' : ''}`;
    document.cookie = `${name}=;domain=${location.hostname};path=/;expires=Thu, 01 Jan 1970 00:00:01 GMT;SameSite=Lax${location.protocol === 'https:' ? ';Secure' : ''}`;
    document.cookie = `${name}=;domain=.${location.hostname};path=/;expires=Thu, 01 Jan 1970 00:00:01 GMT;SameSite=Lax${location.protocol === 'https:' ? ';Secure' : ''}`;
  }

  function clearKnownCookies() {
    // Google Analytics cookies
    clearCookie('_ga');
    clearCookie('_ga_' + GA4_MEASUREMENT_ID.replace('G-', ''));
    clearCookie('_gid');
    clearCookie('_gat');
  }

  function disableGa() {
    if (!GA4_MEASUREMENT_ID) return;
    window['ga-disable-' + GA4_MEASUREMENT_ID] = true;

    if (typeof window.gtag === 'function') {
      window.gtag('consent', 'update', {
        analytics_storage: 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
    }
  }

  function enableGa() {
    if (!GA4_MEASUREMENT_ID) return;

    window['ga-disable-' + GA4_MEASUREMENT_ID] = false;
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = window.gtag || gtag;

    window.gtag('js', new Date());
    window.gtag('consent', 'default', {
      analytics_storage: 'granted',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied'
    });
    window.gtag('config', GA4_MEASUREMENT_ID, {
      anonymize_ip: true,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });

    // Inject gtag only once
    if (!document.getElementById('ga4-gtag-script')) {
      const script = document.createElement('script');
      script.id = 'ga4-gtag-script';
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA4_MEASUREMENT_ID)}`;
      document.head.appendChild(script);
    }
  }

  function applyConsent() {
    const consent = getConsent();

    if (consent === CONSENT_ACCEPTED) {
      hideBanner();
      enableGa();
      return;
    }

    if (consent === CONSENT_DECLINED) {
      hideBanner();
      disableGa();
      clearKnownCookies();
      return;
    }

    // No choice yet
    disableGa();
    showBanner();
  }

  if (acceptBtn) {
    acceptBtn.addEventListener('click', function () {
      setConsent(CONSENT_ACCEPTED);
      hideBanner();
      enableGa();
    });
  }

  if (declineBtn) {
    declineBtn.addEventListener('click', function () {
      setConsent(CONSENT_DECLINED);
      hideBanner();
      disableGa();
      clearKnownCookies();
    });
  }

  applyConsent();
})();
