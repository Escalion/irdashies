import {
  useDashboard,
  useDrivingState,
  useSessionVisibility,
} from '@irdashies/context';
import type { BrowserSourceConfig } from '@irdashies/types';
import {
  isBrowserSourceConfig,
  resolveBrowserSourceConfig,
  useBrowserSourceSettings,
} from './hooks/useBrowserSourceSettings';
import { BrowserSourceEmbed } from './components/BrowserSourceEmbed';
import { BrowserSourcePreview } from './BrowserSourcePreview';
import {
  buildInjectedCss,
  normalizeBrowserSourceUrl,
} from '@irdashies/domain/browserSource/url';

type BrowserSourceProps = Partial<BrowserSourceConfig>;

export const BrowserSource = (props: BrowserSourceProps) => {
  const { isDemoMode } = useDashboard();
  const dashboardSettings = useBrowserSourceSettings();
  const instanceConfig = isBrowserSourceConfig(props) ? props : undefined;
  const settings = instanceConfig
    ? resolveBrowserSourceConfig(instanceConfig)
    : dashboardSettings;
  const { isDriving } = useDrivingState();
  const sessionVisible = useSessionVisibility(settings.sessionVisibility);

  const src = normalizeBrowserSourceUrl(settings.url);
  const css = buildInjectedCss(
    settings.transparentBackground,
    settings.customCss
  );

  if (isDemoMode) {
    return <BrowserSourcePreview name={settings.name} url={src} />;
  }
  if (!src || !sessionVisible || (settings.showOnlyWhenOnTrack && !isDriving))
    return null;

  return (
    <BrowserSourceEmbed
      src={src}
      css={css}
      title={settings.name.trim() || 'Browser Source'}
    />
  );
};
