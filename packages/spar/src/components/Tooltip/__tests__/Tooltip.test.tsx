import React from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent } from '../index';

// Mock timer functions
vi.useFakeTimers();

// Cleanup after each test to prevent act() warnings from pending timers
afterEach(() => {
  act(() => {
    vi.runOnlyPendingTimers();
  });
});

// Mock window.matchMedia for JSDOM environment
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation(query => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(), // deprecated
    removeListener: vi.fn(), // deprecated
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});

interface BasicTooltipProps {
  children?: React.ReactNode;
  defaultOpen?: boolean;
  id?: string;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  [key: string]: unknown;
}

const BasicTooltip = ({ children = 'Tooltip content', defaultOpen = false, ...props }: BasicTooltipProps) => (
  <TooltipProvider>
    <Tooltip defaultOpen={defaultOpen} {...props}>
      <TooltipTrigger>Trigger</TooltipTrigger>
      <TooltipContent>{children}</TooltipContent>
    </Tooltip>
  </TooltipProvider>
);

describe('TooltipProvider', () => {
  it('renders children with provider context', () => {
    render(
      <TooltipProvider>
        <div>Provider content</div>
      </TooltipProvider>,
    );

    expect(screen.getByText('Provider content')).toBeInTheDocument();
  });

  it('sets default props correctly', () => {
    render(
      <TooltipProvider>
        <div>Content</div>
      </TooltipProvider>,
    );

    // Provider renders children without wrapper elements
    expect(screen.getByText('Content')).toBeInTheDocument();
  });

  it('accepts custom delay duration props', () => {
    render(
      <TooltipProvider delayDuration={500} skipDelayDuration={200} disableHoverableContent>
        <div>Content</div>
      </TooltipProvider>,
    );

    // Provider should render successfully with custom props
    expect(screen.getByText('Content')).toBeInTheDocument();
  });
});

describe('Tooltip', () => {
  it('keeps id suffix contract and ARIA relationship with custom id', () => {
    render(<BasicTooltip defaultOpen id="help" />);

    const trigger = screen.getByRole('button', { name: 'Trigger' });
    const tooltip = screen.getByRole('tooltip');

    expect(trigger).toHaveAttribute('id', 'help-trigger');
    expect(tooltip).toHaveAttribute('id', 'help-content');
    expect(trigger).toHaveAttribute('aria-describedby', 'help-content');
  });

  it('opens on hover after delay', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<BasicTooltip />);

    const trigger = screen.getByRole('button', { name: 'Trigger' });
    await user.hover(trigger);

    act(() => {
      vi.advanceTimersByTime(700);
    });

    expect(screen.getByRole('tooltip')).toBeInTheDocument();
    expect(trigger).toHaveAttribute('aria-describedby');
  });

  it('uses provider delay when local delay is not provided', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    render(
      <TooltipProvider delayDuration={200}>
        <Tooltip>
          <TooltipTrigger>Trigger</TooltipTrigger>
          <TooltipContent>Tooltip content</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    const trigger = screen.getByRole('button', { name: 'Trigger' });
    await user.hover(trigger);

    act(() => {
      vi.advanceTimersByTime(199);
    });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });

  it('overrides provider delay with local delay prop', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    render(
      <TooltipProvider delayDuration={500}>
        <Tooltip delay={50}>
          <TooltipTrigger>Trigger</TooltipTrigger>
          <TooltipContent>Tooltip content</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    const trigger = screen.getByRole('button', { name: 'Trigger' });
    await user.hover(trigger);

    act(() => {
      vi.advanceTimersByTime(49);
    });
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });

  it('opens on focus after configured delay and closes on blur', async () => {
    render(<BasicTooltip delay={120} />);

    const trigger = screen.getByRole('button', { name: 'Trigger' });

    act(() => {
      trigger.focus();
    });

    act(() => {
      vi.advanceTimersByTime(119);
    });

    expect(trigger).toHaveFocus();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1);
    });

    expect(screen.getByRole('tooltip')).toBeInTheDocument();

    act(() => {
      trigger.blur();
      vi.advanceTimersByTime(0);
    });

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('closes with Escape and keeps focus on trigger', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    render(<BasicTooltip defaultOpen />);

    const trigger = screen.getByRole('button', { name: 'Trigger' });
    act(() => {
      trigger.focus();
    });
    expect(trigger).toHaveAttribute('aria-describedby');

    await user.keyboard('{Escape}');
    act(() => {
      vi.advanceTimersByTime(0);
    });

    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('cancels pending hide timer when trigger is hovered again', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

    render(
      <TooltipProvider>
        <Tooltip hideDelay={100}>
          <TooltipTrigger>Trigger</TooltipTrigger>
          <TooltipContent>Tooltip content</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    const trigger = screen.getByRole('button', { name: 'Trigger' });

    await user.hover(trigger);
    act(() => {
      vi.advanceTimersByTime(700);
    });
    expect(screen.getByRole('tooltip')).toBeInTheDocument();

    await user.unhover(trigger);
    act(() => {
      vi.advanceTimersByTime(50);
    });

    await user.hover(trigger);
    act(() => {
      vi.advanceTimersByTime(100);
    });

    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });

  it('supports controlled mode and waits for parent rerender to open visually', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onOpenChange = vi.fn();

    const Controlled = ({ open }: { open: boolean }) => <BasicTooltip open={open} onOpenChange={onOpenChange} />;

    const { rerender } = render(<Controlled open={false} />);

    const trigger = screen.getByRole('button', { name: 'Trigger' });
    await user.hover(trigger);
    act(() => {
      vi.advanceTimersByTime(700);
    });

    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();

    rerender(<Controlled open={true} />);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });

  it('does not open and does not emit changes when disabled', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onOpenChange = vi.fn();

    render(<BasicTooltip disabled onOpenChange={onOpenChange} />);

    const trigger = screen.getByRole('button', { name: 'Trigger' });
    expect(trigger).toBeDisabled();

    await user.hover(trigger);
    act(() => {
      vi.advanceTimersByTime(700);
    });

    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('does not emit unknown-prop warnings when rendering content', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      render(<BasicTooltip defaultOpen />);
      expect(screen.getByRole('tooltip')).toBeInTheDocument();
      expect(consoleError).not.toHaveBeenCalled();
    } finally {
      consoleError.mockRestore();
    }
  });

  it('calls onEscapeKeyDown and closes when Escape is pressed on the focused trigger', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onEscapeKeyDown = vi.fn();
    const onOpenChange = vi.fn();
    render(
      <TooltipProvider>
        <Tooltip defaultOpen onOpenChange={onOpenChange}>
          <TooltipTrigger>Trigger</TooltipTrigger>
          <TooltipContent onEscapeKeyDown={onEscapeKeyDown}>Tooltip content</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    const trigger = screen.getByRole('button', { name: 'Trigger' });
    act(() => {
      trigger.focus();
    });
    expect(screen.getByRole('tooltip')).toBeInTheDocument();

    await user.keyboard('{Escape}');

    expect(onEscapeKeyDown).toHaveBeenCalledTimes(1);
    expect(onEscapeKeyDown.mock.calls[0][0]).toBeInstanceOf(KeyboardEvent);
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('keeps the tooltip open when onEscapeKeyDown calls preventDefault on the trigger', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onEscapeKeyDown = vi.fn((event: KeyboardEvent) => event.preventDefault());
    const onOpenChange = vi.fn();
    render(
      <TooltipProvider>
        <Tooltip defaultOpen onOpenChange={onOpenChange}>
          <TooltipTrigger>Trigger</TooltipTrigger>
          <TooltipContent onEscapeKeyDown={onEscapeKeyDown}>Tooltip content</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    act(() => {
      screen.getByRole('button', { name: 'Trigger' }).focus();
    });

    await user.keyboard('{Escape}');
    act(() => {
      vi.advanceTimersByTime(0);
    });

    expect(onEscapeKeyDown).toHaveBeenCalledTimes(1);
    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.getByRole('tooltip')).toBeInTheDocument();
  });

  it('honours the onEscapeKeyDown veto when Escape is pressed inside focusable content', async () => {
    const user = userEvent.setup({ advanceTimers: vi.advanceTimersByTime });
    const onEscapeKeyDown = vi.fn((event: KeyboardEvent) => event.preventDefault());
    render(
      <TooltipProvider>
        <Tooltip defaultOpen>
          <TooltipTrigger>Trigger</TooltipTrigger>
          <TooltipContent tabIndex={-1} onEscapeKeyDown={onEscapeKeyDown}>
            Tooltip content
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    const content = screen.getByRole('tooltip');
    act(() => {
      content.focus();
    });
    expect(content).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(onEscapeKeyDown).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('tooltip')).toBeInTheDocument();

    // Without the veto, Escape inside the content closes and refocuses the trigger
    onEscapeKeyDown.mockImplementation(() => {});
    await user.keyboard('{Escape}');
    expect(onEscapeKeyDown).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Trigger' })).toHaveFocus();
  });

  it('does not change state when render-props show is invoked while disabled', () => {
    const onOpenChange = vi.fn();
    let showTooltip: (() => void) | null = null;

    render(
      <TooltipProvider>
        <Tooltip disabled onOpenChange={onOpenChange}>
          <TooltipTrigger>
            {({ show }) => {
              showTooltip = show;
              return <span>Trigger</span>;
            }}
          </TooltipTrigger>
          <TooltipContent>Tooltip content</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    act(() => {
      showTooltip?.();
      vi.advanceTimersByTime(0);
    });

    expect(onOpenChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('tooltip')).not.toBeInTheDocument();
  });

  it('supports render props and exposes open state', () => {
    render(
      <TooltipProvider>
        <Tooltip defaultOpen>
          <TooltipTrigger>{({ isOpen }) => <span>{isOpen ? 'Open' : 'Closed'}</span>}</TooltipTrigger>
          <TooltipContent>Content</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );

    expect(screen.getByText('Open')).toBeInTheDocument();
  });
});
