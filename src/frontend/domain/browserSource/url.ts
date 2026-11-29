const SCHEME_RE = /^[a-z][a-z0-9+.-]*:\/\//i;
const UNSAFE_SCHEME_RE = /^(javascript|data|file|blob|about|chrome|vbscript):/i;
const LOCAL_HOST_RE = /^(localhost|127\.\d+\.\d+\.\d+|\[::1\])(:\d+)?(\/|$)/i;

export const normalizeBrowserSourceUrl = (
  input: string | undefined
): string | null => {
  const trimmed = input?.trim();
  if (!trimmed || UNSAFE_SCHEME_RE.test(trimmed)) return null;

  const withScheme = SCHEME_RE.test(trimmed)
    ? trimmed
    : `${LOCAL_HOST_RE.test(trimmed) ? 'http' : 'https'}://${trimmed}`;

  try {
    const url = new URL(withScheme);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    if (!url.hostname) return null;
    return url.toString();
  } catch {
    return null;
  }
};

export const TRANSPARENT_PAGE_CSS =
  'html,body{background:transparent!important;background-color:transparent!important;}' +
  'html,body{overflow:hidden!important;}' +
  '::-webkit-scrollbar{display:none!important;width:0!important;height:0!important;}';

export const buildInjectedCss = (
  transparentBackground: boolean,
  customCss: string
): string =>
  [transparentBackground ? TRANSPARENT_PAGE_CSS : '', customCss.trim()]
    .filter(Boolean)
    .join('\n');
