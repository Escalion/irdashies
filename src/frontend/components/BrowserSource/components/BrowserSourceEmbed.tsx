import { memo, useEffect, useRef } from 'react';

interface BrowserSourceEmbedProps {
  src: string;
  css: string;
  title?: string;
}

interface WebviewElement extends HTMLElement {
  insertCSS(css: string): Promise<string>;
  removeInsertedCSS(key: string): Promise<void>;
}

const isElectron =
  typeof navigator !== 'undefined' && /electron/i.test(navigator.userAgent);

const insertedCss = new WeakMap<WebviewElement, string>();

const applyCss = (webview: WebviewElement, css: string) => {
  const previousKey = insertedCss.get(webview);
  insertedCss.delete(webview);
  if (previousKey) {
    webview.removeInsertedCSS(previousKey).catch(() => undefined);
  }
  if (!css) return;
  webview
    .insertCSS(css)
    .then((key) => insertedCss.set(webview, key))
    .catch(() => undefined);
};

export const BrowserSourceEmbed = memo(
  ({ src, css, title = 'Browser Source' }: BrowserSourceEmbedProps) => {
    const hostRef = useRef<HTMLDivElement>(null);
    const webviewRef = useRef<WebviewElement | null>(null);
    const readyRef = useRef(false);
    const cssRef = useRef(css);

    useEffect(() => {
      if (!isElectron) return;
      const host = hostRef.current;
      if (!host) return;

      const webview = document.createElement('webview') as WebviewElement;
      webview.setAttribute('partition', 'persist:browsersource');
      webview.setAttribute('src', src);
      webview.setAttribute('tabindex', '-1');
      webview.setAttribute('inert', '');
      webview.setAttribute('title', title);
      Object.assign(webview.style, {
        position: 'absolute',
        inset: '0',
        width: '100%',
        height: '100%',
        border: '0',
        background: 'transparent',
        backgroundColor: 'transparent',
        pointerEvents: 'none',
      });

      const onReady = () => {
        readyRef.current = true;
        insertedCss.delete(webview);
        applyCss(webview, cssRef.current);
      };

      webview.addEventListener('dom-ready', onReady);
      webviewRef.current = webview;
      host.appendChild(webview);

      return () => {
        webview.removeEventListener('dom-ready', onReady);
        webview.remove();
        webviewRef.current = null;
        readyRef.current = false;
      };
    }, [src, title]);

    useEffect(() => {
      cssRef.current = css;
      const webview = webviewRef.current;
      if (webview && readyRef.current) applyCss(webview, css);
    }, [css]);

    return (
      <div
        ref={hostRef}
        className="pointer-events-none relative h-full w-full overflow-hidden bg-transparent"
        data-testid="browser-source-embed"
      >
        {!isElectron && (
          <iframe
            src={src}
            title={title}
            allow="autoplay"
            referrerPolicy="no-referrer"
            sandbox="allow-scripts allow-same-origin"
            tabIndex={-1}
            inert
            className="pointer-events-none absolute inset-0 block h-full w-full border-0 bg-transparent"
            style={{ colorScheme: 'normal' }}
          />
        )}
      </div>
    );
  }
);

BrowserSourceEmbed.displayName = 'BrowserSourceEmbed';
