import type { WidgetRuntimeDefinition } from '../../widgetRuntime';

export default {
  id: 'browsersource',
  sessionData: true,
  channels: ['track-state.snapshot'],
  ratePreset: 'informational',
} satisfies WidgetRuntimeDefinition;
