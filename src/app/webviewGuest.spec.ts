import { describe, expect, it, vi } from 'vitest';
import type { WebPreferences } from 'electron';
import {
  containGuest,
  hardenGuestWebPreferences,
  isAllowedGuestUrl,
} from './webviewGuest';

describe('isAllowedGuestUrl', () => {
  it.each([
    'https://app.hyperate.io/KiY',
    'https://example.com/overlay?x=1',
    'http://localhost:8888/overlay',
    'http://127.0.0.1:3000',
  ])('allows %s', (url) => {
    expect(isAllowedGuestUrl(url)).toBe(true);
  });

  it.each([
    undefined,
    '',
    'not a url',
    'file:///C:/Windows/System32',
    'javascript:alert(1)',
    'data:text/html,<script></script>',
    'blob:https://example.com/abc',
    'chrome://settings',
    'devtools://devtools',
  ])('rejects %s', (url) => {
    expect(isAllowedGuestUrl(url)).toBe(false);
  });
});

describe('hardenGuestWebPreferences', () => {
  it('strips the preload and forces sandboxed, isolated, transparent guests', () => {
    const prefs = {
      preload: '/app/preload.js',
      nodeIntegration: true,
      nodeIntegrationInSubFrames: true,
      contextIsolation: false,
      sandbox: false,
      webSecurity: false,
    } as WebPreferences;

    hardenGuestWebPreferences(prefs);

    expect(prefs).not.toHaveProperty('preload');
    expect(prefs).toMatchObject({
      nodeIntegration: false,
      nodeIntegrationInSubFrames: false,
      contextIsolation: true,
      sandbox: true,
      webSecurity: true,
      transparent: true,
    });
  });
});

describe('containGuest', () => {
  type Handler = (event: { preventDefault: () => void }, url: string) => void;

  const createGuest = () => {
    const handlers = new Map<string, Handler>();
    const guest = {
      setWindowOpenHandler: vi.fn(),
      on: vi.fn((name: string, handler: Handler) => {
        handlers.set(name, handler);
        return guest;
      }),
    };
    return { guest, handlers };
  };

  const fire = (handler: Handler | undefined, url: string) => {
    const event = { preventDefault: vi.fn() };
    handler?.(event, url);
    return event.preventDefault;
  };

  it('denies popups', () => {
    const { guest } = createGuest();
    containGuest(guest as unknown as Parameters<typeof containGuest>[0]);

    const openHandler = guest.setWindowOpenHandler.mock.calls[0][0];
    expect(openHandler()).toEqual({ action: 'deny' });
  });

  it.each(['will-navigate', 'will-redirect'])(
    'blocks %s to non-http(s) schemes',
    (eventName) => {
      const { guest, handlers } = createGuest();
      containGuest(guest as unknown as Parameters<typeof containGuest>[0]);
      const handler = handlers.get(eventName);

      expect(fire(handler, 'https://example.com/next')).not.toHaveBeenCalled();
      expect(fire(handler, 'http://localhost:1234')).not.toHaveBeenCalled();
      expect(fire(handler, 'file:///etc/passwd')).toHaveBeenCalled();
      expect(fire(handler, 'javascript:alert(1)')).toHaveBeenCalled();
    }
  );
});
