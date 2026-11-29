import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BrowserSource } from './BrowserSource';
import { BrowserSourceEmbed } from './components/BrowserSourceEmbed';
import { TRANSPARENT_PAGE_CSS } from '@irdashies/domain/browserSource/url';

const state = vi.hoisted(() => ({
  isDemoMode: false,
  isDriving: true,
  sessionVisible: true,
  dashboardConfig: undefined as Record<string, unknown> | undefined,
}));

vi.mock('@irdashies/context', () => ({
  useDashboard: () => ({
    isDemoMode: state.isDemoMode,
    currentDashboard: {
      widgets: state.dashboardConfig
        ? [{ id: 'browsersource', config: state.dashboardConfig }]
        : [],
    },
  }),
  useDrivingState: () => ({ isDriving: state.isDriving }),
  useSessionVisibility: () => state.sessionVisible,
}));

vi.mock('./components/BrowserSourceEmbed', () => ({
  BrowserSourceEmbed: vi.fn(({ src }: { src: string }) => (
    <div data-testid="embed">{src}</div>
  )),
}));

const embedProps = () => vi.mocked(BrowserSourceEmbed).mock.lastCall?.[0];

beforeEach(() => {
  state.isDemoMode = false;
  state.isDriving = true;
  state.sessionVisible = true;
  state.dashboardConfig = undefined;
  vi.mocked(BrowserSourceEmbed).mockClear();
});

describe('BrowserSource', () => {
  it('renders each instance from its own props', () => {
    render(
      <>
        <BrowserSource url="https://one.example/overlay" />
        <BrowserSource url="localhost:8888/two" />
      </>
    );
    const embeds = screen.getAllByTestId('embed');
    expect(embeds.map((e) => e.textContent)).toEqual([
      'https://one.example/overlay',
      'http://localhost:8888/two',
    ]);
  });

  it('injects transparent background and custom CSS by default', () => {
    render(
      <BrowserSource url="https://example.com" customCss=".ad{display:none}" />
    );
    expect(embedProps()?.css).toBe(
      `${TRANSPARENT_PAGE_CSS}\n.ad{display:none}`
    );
  });

  it('can leave the page background alone', () => {
    render(
      <BrowserSource url="https://example.com" transparentBackground={false} />
    );
    expect(embedProps()?.css).toBe('');
  });

  it('falls back to the saved dashboard config when rendered without props', () => {
    state.dashboardConfig = { url: 'https://saved.example/' };
    render(<BrowserSource />);
    expect(screen.getByTestId('embed')).toHaveTextContent(
      'https://saved.example/'
    );
  });

  it.each(['', 'javascript:alert(1)', 'file:///C:/x'])(
    'renders nothing for unusable url %j',
    (url) => {
      const { container } = render(<BrowserSource url={url} />);
      expect(container).toBeEmptyDOMElement();
    }
  );

  it('respects session visibility and the on-track setting', () => {
    state.sessionVisible = false;
    const { container, rerender } = render(
      <BrowserSource url="https://example.com" />
    );
    expect(container).toBeEmptyDOMElement();

    state.sessionVisible = true;
    state.isDriving = false;
    rerender(
      <BrowserSource url="https://example.com" showOnlyWhenOnTrack={true} />
    );
    expect(container).toBeEmptyDOMElement();

    rerender(
      <BrowserSource url="https://example.com" showOnlyWhenOnTrack={false} />
    );
    expect(screen.getByTestId('embed')).toBeInTheDocument();
  });

  it('shows an offline preview instead of loading the page in demo mode', () => {
    state.isDemoMode = true;
    render(<BrowserSource name="Alerts" url="https://example.com/alerts" />);
    expect(screen.getByText('Alerts')).toBeInTheDocument();
    expect(screen.getByText('https://example.com/alerts')).toBeInTheDocument();
    expect(BrowserSourceEmbed).not.toHaveBeenCalled();
  });
});
