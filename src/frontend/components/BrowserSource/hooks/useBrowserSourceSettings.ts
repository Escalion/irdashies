import { useDashboard } from '@irdashies/context';
import { deepMergeConfig, getWidgetDefaultConfig } from '@irdashies/types';
import type { BrowserSourceConfig } from '@irdashies/types';

const defaultConfig = getWidgetDefaultConfig('browsersource');

export const resolveBrowserSourceConfig = (
  config: Partial<BrowserSourceConfig> | undefined
): BrowserSourceConfig =>
  deepMergeConfig(
    defaultConfig as unknown as Record<string, unknown>,
    (config ?? {}) as Record<string, unknown>
  ) as unknown as BrowserSourceConfig;

export const isBrowserSourceConfig = (
  value: unknown
): value is Partial<BrowserSourceConfig> & { url: string } =>
  !!value &&
  typeof value === 'object' &&
  typeof (value as { url?: unknown }).url === 'string';

export const useBrowserSourceSettings = (): BrowserSourceConfig => {
  const { currentDashboard } = useDashboard();
  const saved = currentDashboard?.widgets.find(
    (widget) => widget.id === 'browsersource'
  )?.config;
  return resolveBrowserSourceConfig(
    isBrowserSourceConfig(saved) ? saved : undefined
  );
};
