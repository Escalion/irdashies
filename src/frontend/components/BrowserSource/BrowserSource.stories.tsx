import type { Meta, StoryObj } from '@storybook/react-vite';
import { TelemetryDecorator } from '@irdashies/storybook';
import { BrowserSourceEmbed } from './components/BrowserSourceEmbed';
import { BrowserSourcePreview } from './BrowserSourcePreview';
import { TRANSPARENT_PAGE_CSS } from '@irdashies/domain/browserSource/url';

const meta: Meta<typeof BrowserSourceEmbed> = {
  component: BrowserSourceEmbed,
  title: 'widgets/BrowserSource',
  decorators: [
    TelemetryDecorator(),
    (Story) => (
      <div className="h-[360px] w-[640px] bg-[repeating-conic-gradient(#334155_0%_25%,#1e293b_0%_50%)] bg-size-[24px_24px]">
        <Story />
      </div>
    ),
  ],
  args: {
    src: 'https://example.com/',
    css: TRANSPARENT_PAGE_CSS,
    title: 'Browser Source',
  },
};

export default meta;

type Story = StoryObj<typeof BrowserSourceEmbed>;

export const LivePage: Story = {};

export const Preview: StoryObj<typeof BrowserSourcePreview> = {
  render: (args) => <BrowserSourcePreview {...args} />,
  args: {
    name: 'Stream alerts',
    url: 'https://example.com/alerts',
  },
};

export const PreviewWithoutUrl: StoryObj<typeof BrowserSourcePreview> = {
  render: (args) => <BrowserSourcePreview {...args} />,
  args: { url: null },
};
