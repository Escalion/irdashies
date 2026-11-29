import { lazyWidget } from '@irdashies/domain/lazyWidget';
import type { WidgetModule } from '@irdashies/domain';

export default {
  id: 'browsersource',
  component: lazyWidget(() =>
    import('./BrowserSource').then((module) => ({
      default: module.BrowserSource,
    }))
  ),
} satisfies WidgetModule;
