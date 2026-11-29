import type { WebContents, WebPreferences } from 'electron';

const ALLOWED_GUEST_PROTOCOLS = new Set(['http:', 'https:']);

export const isAllowedGuestUrl = (urlStr: string | undefined): boolean => {
  if (!urlStr) return false;
  try {
    return ALLOWED_GUEST_PROTOCOLS.has(new URL(urlStr).protocol);
  } catch {
    return false;
  }
};

export const hardenGuestWebPreferences = (
  webPreferences: WebPreferences
): void => {
  delete webPreferences.preload;
  webPreferences.nodeIntegration = false;
  webPreferences.nodeIntegrationInSubFrames = false;
  webPreferences.contextIsolation = true;
  webPreferences.sandbox = true;
  webPreferences.webSecurity = true;
  webPreferences.transparent = true;
};

type GuestContents = Pick<WebContents, 'setWindowOpenHandler' | 'on'>;

export const containGuest = (guest: GuestContents): void => {
  guest.setWindowOpenHandler(() => ({ action: 'deny' }));
  guest.on('will-navigate', (e, url) => {
    if (!isAllowedGuestUrl(url)) e.preventDefault();
  });
  guest.on('will-redirect', (e, url) => {
    if (!isAllowedGuestUrl(url)) e.preventDefault();
  });
};
