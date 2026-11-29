import { describe, expect, it } from 'vitest';
import {
  TRANSPARENT_PAGE_CSS,
  buildInjectedCss,
  normalizeBrowserSourceUrl,
} from './url';

describe('normalizeBrowserSourceUrl', () => {
  it.each([
    ['https://example.com/overlay', 'https://example.com/overlay'],
    ['  http://example.com  ', 'http://example.com/'],
    ['example.com/alerts?id=1', 'https://example.com/alerts?id=1'],
    ['localhost:8888/overlay', 'http://localhost:8888/overlay'],
    ['127.0.0.1:3000', 'http://127.0.0.1:3000/'],
  ])('normalizes %s', (input, expected) => {
    expect(normalizeBrowserSourceUrl(input)).toBe(expected);
  });

  it.each([
    undefined,
    '',
    '   ',
    'javascript:alert(1)',
    'JAVASCRIPT:alert(1)',
    'data:text/html,<h1>x</h1>',
    'file:///C:/secret.txt',
    'blob:https://example.com/id',
    'about:blank',
    'ftp://example.com',
    'chrome://settings',
  ])('rejects %s', (input) => {
    expect(normalizeBrowserSourceUrl(input)).toBeNull();
  });
});

describe('buildInjectedCss', () => {
  it('combines the transparent background with custom CSS', () => {
    expect(buildInjectedCss(true, ' .ad { display: none } ')).toBe(
      `${TRANSPARENT_PAGE_CSS}\n.ad { display: none }`
    );
  });

  it('omits the transparent background when disabled', () => {
    expect(buildInjectedCss(false, '')).toBe('');
    expect(buildInjectedCss(false, 'body{color:red}')).toBe('body{color:red}');
  });
});
