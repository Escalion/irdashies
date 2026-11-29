import { defineWidgetManifest } from './types';

export default defineWidgetManifest({
  id: 'browsersource',
  simulators: ['iracing', 'lmu'],
  name: 'Browser Source',
  category: 'Streaming',
  alwaysEnabled: true,
  enabled: false,
  layout: {
    x: 100,
    y: 100,
    width: 640,
    height: 360,
  },
  config: {
    name: '',
    url: '',
    transparentBackground: true,
    customCss: '',
    showOnlyWhenOnTrack: false,
    sessionVisibility: {
      race: true,
      loneQualify: true,
      openQualify: true,
      practice: true,
      offlineTesting: true,
    },
  },
  properties: {
    transparentBackground: {
      type: 'boolean',
      label: 'Transparent background',
      description:
        "Clear the page's own background so only its content is drawn over the sim",
    },
    showOnlyWhenOnTrack: {
      type: 'boolean',
      label: 'Show only when on track',
      description: 'If enabled, the page will only be shown when driving',
    },
  },
});
