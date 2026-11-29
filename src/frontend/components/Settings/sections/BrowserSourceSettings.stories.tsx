import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { DashboardProvider } from '@irdashies/context';
import { mockDashboardBridge } from '@irdashies/storybook';
import { BrowserSourceSettings } from './BrowserSourceSettings';

const meta = {
  title: 'components/Settings/BrowserSourceSettings',
  component: BrowserSourceSettings,
  decorators: [
    (Story) => (
      <MemoryRouter>
        <DashboardProvider bridge={mockDashboardBridge}>
          <div className="h-[760px] w-[880px] bg-slate-900 p-6 text-white">
            <Story />
          </div>
        </DashboardProvider>
      </MemoryRouter>
    ),
  ],
  parameters: { layout: 'centered' },
} satisfies Meta<typeof BrowserSourceSettings>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Source: Story = {
  decorators: [
    (Story) => {
      localStorage.setItem('browserSourceTab', 'source');
      return <Story />;
    },
  ],
};

export const Size: Story = {
  decorators: [
    (Story) => {
      localStorage.setItem('browserSourceTab', 'layout');
      return <Story />;
    },
  ],
};

export const Visibility: Story = {
  decorators: [
    (Story) => {
      localStorage.setItem('browserSourceTab', 'visibility');
      return <Story />;
    },
  ],
};
