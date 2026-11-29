import { useId } from 'react';
import { useNavigate } from 'react-router-dom';
import { CornersOutIcon, PlusIcon } from '@phosphor-icons/react';
import { useDashboard } from '@irdashies/context';
import {
  deepMergeConfig,
  getWidgetDefaultConfig,
  getWidgetManifest,
} from '@irdashies/types';
import type {
  BrowserSourceConfig,
  BrowserSourceWidgetSettings,
  DashboardWidget,
  WidgetLayout,
} from '@irdashies/types';
import { useStoredTab } from '../hooks/useStoredTab';
import { BaseSettingsSection } from '../components/BaseSettingsSection';
import { SessionVisibility } from '../components/SessionVisibility';
import { SettingsTabBar } from '../components/SettingsTabBar';
import { TabButton } from '../components/TabButton';
import { SettingsSection } from '../components/SettingSection';
import { SettingDivider } from '../components/SettingDivider';
import { SettingNumberRow } from '../components/SettingNumberRow';
import { SettingProps, settingPropFor } from '../components/SettingProp';
import { normalizeBrowserSourceUrl } from '@irdashies/domain/browserSource/url';

const WIDGET_TYPE = 'browsersource';
const SettingProp = settingPropFor(WIDGET_TYPE);
const TABS = ['source', 'layout', 'visibility'] as const;

const defaultConfig = getWidgetDefaultConfig(WIDGET_TYPE);
const defaultLayout = getWidgetManifest(WIDGET_TYPE)?.layout ?? {
  x: 100,
  y: 100,
  width: 640,
  height: 360,
};

const generateId = () => Math.random().toString(36).substring(2, 9);

const resolveConfig = (config: unknown): BrowserSourceConfig =>
  deepMergeConfig(
    defaultConfig as unknown as Record<string, unknown>,
    (config ?? {}) as Record<string, unknown>
  ) as unknown as BrowserSourceConfig;

const widgetLabel = (widget: Pick<DashboardWidget, 'id' | 'config'>) => {
  const name = (widget.config as Partial<BrowserSourceConfig> | undefined)
    ?.name;
  return typeof name === 'string' && name.trim() ? name.trim() : widget.id;
};

interface ScreenWithOrigin extends Screen {
  left?: number;
  top?: number;
}

const getCurrentScreenBounds = (): WidgetLayout => {
  const screen = window.screen as ScreenWithOrigin;
  return {
    x: screen.left ?? 0,
    y: screen.top ?? 0,
    width: screen.width || 1920,
    height: screen.height || 1080,
  };
};

export const BrowserSourceSettings = ({ widgetId }: { widgetId?: string }) => {
  const id = widgetId ?? WIDGET_TYPE;
  return <SingleBrowserSourceSettings key={id} widgetId={id} />;
};

const SingleBrowserSourceSettings = ({ widgetId }: { widgetId: string }) => {
  const fieldId = useId();
  const navigate = useNavigate();
  const { currentDashboard, onDashboardUpdated } = useDashboard();
  const [activeTab, setActiveTab] = useStoredTab('browserSourceTab', TABS);

  if (!currentDashboard) {
    return <>Loading...</>;
  }

  const instances = currentDashboard.widgets.filter(
    (w) => (w.type || w.id) === WIDGET_TYPE
  );
  const saved = currentDashboard.widgets.find((w) => w.id === widgetId);
  const settings: BrowserSourceWidgetSettings = {
    enabled: saved?.enabled ?? false,
    config: resolveConfig(saved?.config),
  };
  const layout = saved?.layout ?? defaultLayout;
  const isDefaultWidget = widgetId === WIDGET_TYPE;
  const normalizedUrl = normalizeBrowserSourceUrl(settings.config.url);
  const hasUrl = settings.config.url.trim().length > 0;

  const openWidget = (nextId: string) => navigate(`/settings/${nextId}`);

  const handleAddWidget = () => {
    const newId = `${WIDGET_TYPE}-${generateId()}`;
    onDashboardUpdated?.((dashboard) => ({
      ...dashboard,
      widgets: [
        ...dashboard.widgets,
        {
          id: newId,
          type: WIDGET_TYPE,
          enabled: true,
          alwaysEnabled: true,
          layout: { ...defaultLayout },
          config: defaultConfig as unknown as Record<string, unknown>,
        },
      ],
    }));
    openWidget(newId);
  };

  const handleDeleteWidget = () => {
    if (isDefaultWidget) return;
    onDashboardUpdated?.((dashboard) => ({
      ...dashboard,
      widgets: dashboard.widgets.filter((w) => w.id !== widgetId),
    }));
    openWidget(WIDGET_TYPE);
  };

  const updateLayout = (change: Partial<WidgetLayout>) => {
    onDashboardUpdated?.((dashboard) => {
      const existing = dashboard.widgets.find((w) => w.id === widgetId);
      if (!existing) {
        return {
          ...dashboard,
          widgets: [
            ...dashboard.widgets,
            {
              id: widgetId,
              enabled: settings.enabled,
              alwaysEnabled: true,
              layout: { ...layout, ...change },
              config: settings.config as unknown as Record<string, unknown>,
            },
          ],
        };
      }
      return {
        ...dashboard,
        widgets: dashboard.widgets.map((w) =>
          w.id === widgetId ? { ...w, layout: { ...w.layout, ...change } } : w
        ),
      };
    });
  };

  const title = isDefaultWidget
    ? 'Browser Source'
    : `Browser Source - ${widgetLabel({ id: widgetId, config: saved?.config ?? {} })}`;

  return (
    <BaseSettingsSection
      title={title}
      description="Show any web page with a transparent background on the overlay, like an OBS browser source. The page is click-through, so it never blocks the sim."
      settings={settings}
      widgetId={widgetId}
    >
      {(handleConfigChange) => (
        <SettingProps
          widget={WIDGET_TYPE}
          config={settings.config}
          onChange={handleConfigChange}
        >
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-slate-700 bg-slate-800 p-3">
              <div className="flex items-center gap-3">
                <label
                  htmlFor={`${fieldId}-instance`}
                  className="text-sm font-bold text-slate-200"
                >
                  Editing Source:
                </label>
                <select
                  id={`${fieldId}-instance`}
                  value={widgetId}
                  onChange={(e) => openWidget(e.target.value)}
                  className="settings-field"
                >
                  {instances.map((w) => (
                    <option key={w.id} value={w.id}>
                      {widgetLabel(w)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleDeleteWidget}
                  disabled={isDefaultWidget}
                  title={
                    isDefaultWidget
                      ? 'Default browser source cannot be deleted. Disable it instead.'
                      : 'Delete this browser source'
                  }
                  className={
                    isDefaultWidget
                      ? 'settings-button cursor-not-allowed opacity-50'
                      : 'settings-button-danger'
                  }
                >
                  {isDefaultWidget ? 'Default (Locked)' : 'Delete Source'}
                </button>
                <button
                  type="button"
                  onClick={handleAddWidget}
                  className="settings-button-primary"
                >
                  <PlusIcon /> New Browser Source
                </button>
              </div>
            </div>

            <SettingsTabBar>
              <TabButton
                id="source"
                activeTab={activeTab}
                setActiveTab={setActiveTab}
              >
                Source
              </TabButton>
              <TabButton
                id="layout"
                activeTab={activeTab}
                setActiveTab={setActiveTab}
              >
                Size
              </TabButton>
              <TabButton
                id="visibility"
                activeTab={activeTab}
                setActiveTab={setActiveTab}
              >
                Visibility
              </TabButton>
            </SettingsTabBar>

            {activeTab === 'source' && (
              <SettingsSection title="Web Page">
                <div className="space-y-2">
                  <label
                    htmlFor={`${fieldId}-name`}
                    className="text-sm text-slate-300"
                  >
                    Name <span className="text-slate-500">(optional)</span>
                  </label>
                  <input
                    type="text"
                    id={`${fieldId}-name`}
                    value={settings.config.name}
                    placeholder="e.g. Stream alerts"
                    onChange={(e) =>
                      handleConfigChange({ name: e.target.value })
                    }
                    className="settings-field w-full"
                  />
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor={`${fieldId}-url`}
                    className="text-sm text-slate-300"
                  >
                    URL
                  </label>
                  <input
                    type="url"
                    id={`${fieldId}-url`}
                    aria-describedby={`${fieldId}-url-help`}
                    aria-invalid={hasUrl && !normalizedUrl}
                    value={settings.config.url}
                    placeholder="https://example.com/overlay"
                    onChange={(e) =>
                      handleConfigChange({ url: e.target.value })
                    }
                    className="settings-field w-full"
                  />
                  <p
                    id={`${fieldId}-url-help`}
                    className={`text-sm ${hasUrl && !normalizedUrl ? 'text-red-300' : 'text-slate-400'}`}
                  >
                    {hasUrl && !normalizedUrl
                      ? 'Enter an http:// or https:// address.'
                      : 'Any web page or local overlay server, e.g. a StreamElements, SimHub or chat overlay link.'}
                  </p>
                </div>

                <SettingDivider />

                <SettingProp path="transparentBackground" />

                <div className="space-y-2">
                  <label
                    htmlFor={`${fieldId}-css`}
                    className="text-sm text-slate-300"
                  >
                    Custom CSS{' '}
                    <span className="text-slate-500">(optional)</span>
                  </label>
                  <textarea
                    id={`${fieldId}-css`}
                    aria-describedby={`${fieldId}-css-help`}
                    value={settings.config.customCss}
                    rows={5}
                    spellCheck={false}
                    placeholder=".header { display: none; }"
                    onChange={(e) =>
                      handleConfigChange({ customCss: e.target.value })
                    }
                    className="settings-field w-full font-mono"
                  />
                  <p
                    id={`${fieldId}-css-help`}
                    className="text-sm text-slate-400"
                  >
                    Injected into the page on the overlay, for example to hide
                    parts of it.
                  </p>
                </div>
              </SettingsSection>
            )}

            {activeTab === 'layout' && (
              <SettingsSection title="Size & Position">
                <div className="flex min-h-9 flex-wrap items-center justify-between gap-4">
                  <div className="min-w-0 flex-1 basis-40">
                    <h4 className="text-md font-medium text-slate-300">
                      Fill screen
                    </h4>
                    <p className="mt-1 text-sm text-slate-400">
                      Cover the whole monitor this settings window is on. You
                      can also drag the edges in Edit Mode.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => updateLayout(getCurrentScreenBounds())}
                    className="settings-button"
                  >
                    <CornersOutIcon /> Fill Screen
                  </button>
                </div>

                <SettingDivider />

                <SettingNumberRow
                  title="Width"
                  value={layout.width}
                  min={100}
                  units="px"
                  onChange={(width) => updateLayout({ width })}
                />
                <SettingNumberRow
                  title="Height"
                  value={layout.height}
                  min={50}
                  units="px"
                  onChange={(height) => updateLayout({ height })}
                />
                <SettingNumberRow
                  title="X"
                  value={layout.x}
                  units="px"
                  onChange={(x) => updateLayout({ x })}
                />
                <SettingNumberRow
                  title="Y"
                  value={layout.y}
                  units="px"
                  onChange={(y) => updateLayout({ y })}
                />
              </SettingsSection>
            )}

            {activeTab === 'visibility' && (
              <SettingsSection title="Session Visibility">
                <SessionVisibility
                  sessionVisibility={settings.config.sessionVisibility}
                  handleConfigChange={handleConfigChange}
                />
                <SettingDivider />
                <SettingProp path="showOnlyWhenOnTrack" />
              </SettingsSection>
            )}
          </div>
        </SettingProps>
      )}
    </BaseSettingsSection>
  );
};
