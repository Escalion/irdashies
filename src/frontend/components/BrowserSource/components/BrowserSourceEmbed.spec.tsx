import { act, render } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BrowserSourceEmbed } from './BrowserSourceEmbed';

describe('BrowserSourceEmbed', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.resetModules();
  });

  it('renders a click-through, transparent frame outside Electron', () => {
    const { getByTitle, getByTestId } = render(
      <BrowserSourceEmbed src="https://example.com/" css="" title="Alerts" />
    );
    const frame = getByTitle('Alerts');
    expect(frame.tagName).toBe('IFRAME');
    expect(frame).toHaveAttribute('src', 'https://example.com/');
    expect(frame).toHaveAttribute('tabindex', '-1');
    expect(frame).toHaveAttribute('sandbox', 'allow-scripts allow-same-origin');
    expect(frame).toHaveClass('pointer-events-none', 'bg-transparent');
    expect(getByTestId('browser-source-embed')).toHaveClass(
      'pointer-events-none',
      'h-full',
      'w-full'
    );
  });

  it('mounts an isolated, click-through transparent <webview> and injects CSS in Electron', async () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(
      'Mozilla/5.0 Chrome/134.0 Electron/35.1.0'
    );
    const { BrowserSourceEmbed: ElectronEmbed } =
      await import('./BrowserSourceEmbed');

    const insertCSS = vi.fn().mockResolvedValue('css-key-1');
    const removeInsertedCSS = vi.fn().mockResolvedValue(undefined);
    const originalCreateElement = document.createElement.bind(document);
    vi.spyOn(document, 'createElement').mockImplementation(((
      tagName: string,
      options?: ElementCreationOptions
    ) => {
      const el = originalCreateElement(tagName, options);
      if (tagName === 'webview') {
        Object.assign(el, { insertCSS, removeInsertedCSS });
      }
      return el;
    }) as typeof document.createElement);

    const { getByTestId, rerender, unmount } = render(
      <ElectronEmbed
        src="https://example.com/overlay"
        css="html,body{background:transparent!important;}"
        title="Alerts"
      />
    );

    const host = getByTestId('browser-source-embed');
    const webview = host.querySelector('webview') as HTMLElement;
    expect(webview).not.toBeNull();
    expect(webview).toHaveAttribute('partition', 'persist:browsersource');
    expect(webview).toHaveAttribute('src', 'https://example.com/overlay');
    expect(webview).toHaveAttribute('tabindex', '-1');
    expect(webview).toHaveAttribute('inert');
    expect(webview.style.pointerEvents).toBe('none');
    expect(webview.style.backgroundColor).toBe('transparent');
    expect(webview.style.width).toBe('100%');
    expect(webview.style.height).toBe('100%');

    await act(async () => {
      webview.dispatchEvent(new Event('dom-ready'));
    });
    expect(insertCSS).toHaveBeenCalledWith(
      'html,body{background:transparent!important;}'
    );

    insertCSS.mockResolvedValueOnce('css-key-2');
    await act(async () => {
      rerender(
        <ElectronEmbed
          src="https://example.com/overlay"
          css=".banner{display:none}"
          title="Alerts"
        />
      );
    });
    expect(removeInsertedCSS).toHaveBeenCalledWith('css-key-1');
    expect(insertCSS).toHaveBeenCalledWith('.banner{display:none}');

    unmount();
    expect(host.querySelector('webview')).toBeNull();
  });
});
