import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { DashboardLayout } from '@irdashies/types';
import { BrowserSourceSettings } from './BrowserSourceSettings';

const mocks = vi.hoisted(() => ({
  dashboard: undefined as DashboardLayout | undefined,
  onDashboardUpdated: vi.fn(),
  navigate: vi.fn(),
}));

vi.mock('react-router-dom', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router-dom')>()),
  useNavigate: () => mocks.navigate,
}));

vi.mock('@irdashies/context', async () => {
  const { DEFAULT_SIM_WIDGET_SUPPORT } = await import('@irdashies/types');
  return {
    useDashboard: () => ({
      currentDashboard: mocks.dashboard,
      onDashboardUpdated: mocks.onDashboardUpdated,
    }),
    useActiveSimulator: () => null,
    useSimWidgetSupport: () => DEFAULT_SIM_WIDGET_SUPPORT,
  };
});

const widget = (id: string, config: Record<string, unknown> = {}) => ({
  id,
  ...(id === 'browsersource' ? {} : { type: 'browsersource' }),
  enabled: true,
  alwaysEnabled: true,
  layout: { x: 10, y: 20, width: 300, height: 200 },
  config: { url: '', ...config },
});

const applyLastUpdate = () => {
  const update = mocks.onDashboardUpdated.mock.lastCall?.[0];
  return typeof update === 'function' ? update(mocks.dashboard) : update;
};

const renderSettings = (widgetId?: string) =>
  render(
    <MemoryRouter>
      <BrowserSourceSettings widgetId={widgetId} />
    </MemoryRouter>
  );

beforeEach(() => {
  mocks.onDashboardUpdated.mockReset();
  mocks.navigate.mockReset();
  mocks.dashboard = {
    widgets: [
      widget('browsersource', { url: 'https://example.com' }),
      widget('browsersource-abc', { name: 'Alerts' }),
    ],
  } as unknown as DashboardLayout;
});

describe('BrowserSourceSettings', () => {
  it('lists every instance by name and adds a new click-through instance', () => {
    renderSettings();
    expect(screen.getByRole('option', { name: 'Alerts' })).toBeInTheDocument();
    expect(
      screen.getByRole('option', { name: 'browsersource' })
    ).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /New Browser Source/ }));
    const next = applyLastUpdate() as DashboardLayout;
    const added = next.widgets.at(-1);
    expect(added).toMatchObject({
      type: 'browsersource',
      enabled: true,
      alwaysEnabled: true,
    });
    expect(added?.id).toMatch(/^browsersource-/);
    expect(mocks.navigate).toHaveBeenCalledWith(`/settings/${added?.id}`);
  });

  it('only deletes secondary instances', () => {
    renderSettings();
    expect(
      screen.getByRole('button', { name: 'Default (Locked)' })
    ).toBeDisabled();
  });

  it('deletes a secondary instance and returns to the default one', () => {
    renderSettings('browsersource-abc');
    fireEvent.click(screen.getByRole('button', { name: 'Delete Source' }));
    const next = applyLastUpdate() as DashboardLayout;
    expect(next.widgets.map((w) => w.id)).toEqual(['browsersource']);
    expect(mocks.navigate).toHaveBeenCalledWith('/settings/browsersource');
  });

  it('flags URLs that cannot be loaded', () => {
    mocks.dashboard = {
      widgets: [widget('browsersource', { url: 'javascript:alert(1)' })],
    } as unknown as DashboardLayout;
    renderSettings();
    expect(
      screen.getByText('Enter an http:// or https:// address.')
    ).toBeInTheDocument();
  });

  it('fills the current screen from the Size tab', () => {
    vi.spyOn(window.screen, 'width', 'get').mockReturnValue(2560);
    vi.spyOn(window.screen, 'height', 'get').mockReturnValue(1440);
    renderSettings('browsersource-abc');
    fireEvent.click(screen.getByRole('button', { name: 'Size' }));
    fireEvent.click(screen.getByRole('button', { name: /Fill Screen/ }));
    const next = applyLastUpdate() as DashboardLayout;
    expect(
      next.widgets.find((w) => w.id === 'browsersource-abc')?.layout
    ).toEqual({
      x: 0,
      y: 0,
      width: 2560,
      height: 1440,
    });
  });
});
