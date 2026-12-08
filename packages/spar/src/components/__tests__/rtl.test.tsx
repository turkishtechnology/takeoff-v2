import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { isRtl, toLtrArrowKey } from '@/utils';
import { Accordion, AccordionContent, AccordionHeader, AccordionItem, AccordionTrigger } from '../Accordion';
import { MegaMenu, MegaMenuContent, MegaMenuItem, MegaMenuLink, MegaMenuList, MegaMenuTrigger } from '../MegaMenu';
import { OtpInput, OtpInputSlot } from '../OtpInput';
import { Popover, PopoverContent, PopoverTrigger } from '../Popover';
import { Radio, RadioItem } from '../Radio';
import { Slider, useSliderContext } from '../Slider';
import { valueFromPointer } from '../Slider/utils';
import { Stepper } from '../Stepper';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../Tabs';
import { ToggleGroup, ToggleGroupItem } from '../ToggleGroup';
import { Tour, TourContent, TourStep, TourTitle } from '../Tour';
import { Tree, TreeGroup, TreeItem, TreeItemContent } from '../Tree';

// Direction comes from the page, never from a prop: every component reads the
// computed `direction` of its own element, so a `dir` ancestor is all it takes.
const Rtl = ({ children }: { children: ReactNode }) => <div dir="rtl">{children}</div>;
const Ltr = ({ children }: { children: ReactNode }) => <div dir="ltr">{children}</div>;

// jsdom has no PointerEvent; a MouseEvent carrying a pointerId is enough here.
class TestPointerEvent extends MouseEvent {
  pointerId: number;
  constructor(type: string, init: PointerEventInit = {}) {
    super(type, init);
    this.pointerId = init.pointerId ?? 0;
  }
}

beforeAll(() => {
  if (!('PointerEvent' in window)) {
    Object.defineProperty(window, 'PointerEvent', { value: TestPointerEvent, configurable: true });
  }
});

describe('direction utils', () => {
  it('reads the direction from an ancestor', () => {
    const { container } = render(
      <Rtl>
        <span data-testid="inside" />
      </Rtl>,
    );
    expect(isRtl(screen.getByTestId('inside'))).toBe(true);
    expect(isRtl(container)).toBe(false);
    expect(isRtl(null)).toBe(false);
  });

  it('swaps only the horizontal arrows, and only in RTL', () => {
    render(
      <>
        <Rtl>
          <span data-testid="rtl" />
        </Rtl>
        <span data-testid="ltr" />
      </>,
    );
    const rtl = screen.getByTestId('rtl');
    const ltr = screen.getByTestId('ltr');
    expect(toLtrArrowKey('ArrowLeft', rtl)).toBe('ArrowRight');
    expect(toLtrArrowKey('ArrowRight', rtl)).toBe('ArrowLeft');
    expect(toLtrArrowKey('ArrowUp', rtl)).toBe('ArrowUp');
    expect(toLtrArrowKey('Home', rtl)).toBe('Home');
    expect(toLtrArrowKey('ArrowLeft', ltr)).toBe('ArrowLeft');
    expect(toLtrArrowKey('ArrowRight', ltr)).toBe('ArrowRight');
    expect(toLtrArrowKey('ArrowLeft', null)).toBe('ArrowLeft');
  });
});

describe('right-to-left keyboard navigation', () => {
  const tabs = (
    <Tabs defaultValue="one">
      <TabsList>
        <TabsTrigger value="one">One</TabsTrigger>
        <TabsTrigger value="two">Two</TabsTrigger>
        <TabsTrigger value="three">Three</TabsTrigger>
      </TabsList>
      <TabsContent value="one">1</TabsContent>
      <TabsContent value="two">2</TabsContent>
      <TabsContent value="three">3</TabsContent>
    </Tabs>
  );

  it('Tabs: ArrowLeft moves to the next tab, ArrowRight to the previous one', async () => {
    const user = userEvent.setup();
    render(<Rtl>{tabs}</Rtl>);
    screen.getByRole('tab', { name: 'One' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Two' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'One' })).toHaveFocus();
  });

  it('Tabs: an explicit dir="ltr" keeps the left-to-right keys', async () => {
    const user = userEvent.setup();
    render(<Ltr>{tabs}</Ltr>);
    screen.getByRole('tab', { name: 'One' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Two' })).toHaveFocus();
  });

  it('Tabs: vertical tabs are unaffected', async () => {
    const user = userEvent.setup();
    render(
      <Rtl>
        <Tabs defaultValue="one" orientation="vertical">
          <TabsList>
            <TabsTrigger value="one">One</TabsTrigger>
            <TabsTrigger value="two">Two</TabsTrigger>
          </TabsList>
        </Tabs>
      </Rtl>,
    );
    screen.getByRole('tab', { name: 'One' }).focus();
    await user.keyboard('{ArrowDown}');
    expect(screen.getByRole('tab', { name: 'Two' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Two' })).toHaveFocus();
  });

  it('Radio: ArrowLeft selects the next option, as native radios do', async () => {
    const user = userEvent.setup();
    render(
      <Rtl>
        <Radio defaultValue="a" aria-label="Choice">
          <RadioItem value="a">A</RadioItem>
          <RadioItem value="b">B</RadioItem>
          <RadioItem value="c">C</RadioItem>
        </Radio>
      </Rtl>,
    );
    const radio = (name: string) => screen.getAllByRole('radio', { name }).find(element => element.tagName !== 'INPUT') as HTMLElement;
    radio('A').focus();
    await user.keyboard('{ArrowLeft}');
    expect(radio('B')).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{ArrowRight}');
    expect(radio('A')).toHaveAttribute('aria-checked', 'true');
    await user.keyboard('{ArrowDown}');
    expect(radio('B')).toHaveAttribute('aria-checked', 'true');
  });

  it('ToggleGroup: ArrowLeft moves focus to the next item', async () => {
    const user = userEvent.setup();
    render(
      <Rtl>
        <ToggleGroup aria-label="Alignment">
          <ToggleGroupItem value="one">One</ToggleGroupItem>
          <ToggleGroupItem value="two">Two</ToggleGroupItem>
        </ToggleGroup>
      </Rtl>,
    );
    screen.getByRole('button', { name: 'One' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: 'Two' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'One' })).toHaveFocus();
  });

  it('Stepper: ArrowLeft moves forward along a horizontal stepper', async () => {
    const user = userEvent.setup();
    render(
      <Rtl>
        <Stepper aria-label="Checkout">
          {['Cart', 'Address', 'Payment'].map(label => (
            <Stepper.Item key={label}>
              <Stepper.Trigger>{label}</Stepper.Trigger>
            </Stepper.Item>
          ))}
        </Stepper>
      </Rtl>,
    );
    screen.getByRole('button', { name: 'Cart' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: 'Address' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Cart' })).toHaveFocus();
  });

  it('Tree: ArrowLeft expands and enters a branch, ArrowRight collapses it', async () => {
    const user = userEvent.setup();
    render(
      <Rtl>
        <Tree aria-label="Files">
          <TreeItem value="docs">
            <TreeItemContent>Documents</TreeItemContent>
            <TreeGroup>
              <TreeItem value="cv">
                <TreeItemContent>CV</TreeItemContent>
              </TreeItem>
            </TreeGroup>
          </TreeItem>
        </Tree>
      </Rtl>,
    );
    const docs = screen.getByRole('treeitem', { name: /^Documents/ });
    docs.focus();
    await user.keyboard('{ArrowRight}');
    expect(docs).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard('{ArrowLeft}');
    expect(docs).toHaveAttribute('aria-expanded', 'true');
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('treeitem', { name: 'CV' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(docs).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(docs).toHaveAttribute('aria-expanded', 'false');
  });

  it('Accordion: ArrowLeft moves to the next header of a horizontal accordion', async () => {
    const user = userEvent.setup();
    render(
      <Rtl>
        <Accordion orientation="horizontal">
          {['One', 'Two'].map(label => (
            <AccordionItem key={label} value={label}>
              <AccordionHeader>
                <AccordionTrigger>{label}</AccordionTrigger>
              </AccordionHeader>
              <AccordionContent>{label}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </Rtl>,
    );
    screen.getByRole('button', { name: 'One' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: 'Two' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'One' })).toHaveFocus();
  });

  it('OtpInput: the arrows follow the visual order of the boxes', async () => {
    const user = userEvent.setup();
    render(
      <Rtl>
        <OtpInput aria-label="Code" length={3} defaultValue="123">
          <OtpInputSlot index={0} />
          <OtpInputSlot index={1} />
          <OtpInputSlot index={2} />
        </OtpInput>
      </Rtl>,
    );
    const boxes = screen.getAllByRole('textbox');
    boxes[0]!.focus();
    await user.keyboard('{ArrowLeft}');
    expect(boxes[1]).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(boxes[0]).toHaveFocus();
  });

  const menu = (orientation: 'horizontal' | 'vertical') => (
    <MegaMenu aria-label="Main" orientation={orientation}>
      <MegaMenuList>
        <MegaMenuItem value="products">
          <MegaMenuTrigger>Products</MegaMenuTrigger>
          <MegaMenuContent>
            <MegaMenuLink href="/flights">Flights</MegaMenuLink>
          </MegaMenuContent>
        </MegaMenuItem>
        <MegaMenuItem value="company">
          <MegaMenuTrigger>Company</MegaMenuTrigger>
          <MegaMenuContent>
            <MegaMenuLink href="/about">About</MegaMenuLink>
          </MegaMenuContent>
        </MegaMenuItem>
      </MegaMenuList>
    </MegaMenu>
  );

  it('MegaMenu: ArrowLeft moves to the next trigger of a horizontal menu', async () => {
    const user = userEvent.setup();
    render(<Rtl>{menu('horizontal')}</Rtl>);
    screen.getByRole('button', { name: 'Products' }).focus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('button', { name: 'Company' })).toHaveFocus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('button', { name: 'Products' })).toHaveFocus();
  });

  it('MegaMenu: ArrowLeft opens the panel of a vertical menu, ArrowRight does not', async () => {
    const user = userEvent.setup();
    render(<Rtl>{menu('vertical')}</Rtl>);
    const trigger = screen.getByRole('button', { name: 'Products' });
    trigger.focus();
    await user.keyboard('{ArrowRight}');
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard('{ArrowLeft}');
    expect(trigger).toHaveAttribute('aria-expanded', 'true');
  });
});

describe('right-to-left Tour', () => {
  // The content is portalled to <body>, so it takes the document's direction.
  beforeEach(() => {
    document.documentElement.dir = 'rtl';
  });
  afterEach(() => {
    document.documentElement.removeAttribute('dir');
  });

  it('ArrowLeft goes to the next step, ArrowRight back', async () => {
    const user = userEvent.setup();
    render(
      <Tour defaultOpen>
        <TourStep>
          <TourContent>
            <TourTitle>One</TourTitle>
          </TourContent>
        </TourStep>
        <TourStep>
          <TourContent>
            <TourTitle>Two</TourTitle>
          </TourContent>
        </TourStep>
      </Tour>,
    );
    expect(screen.getByRole('dialog', { name: 'One' })).toHaveFocus();
    await user.keyboard('{ArrowLeft}');
    expect(screen.getByRole('dialog', { name: 'Two' })).toBeInTheDocument();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('dialog', { name: 'One' })).toBeInTheDocument();
  });
});

describe('right-to-left Slider', () => {
  const Thumbs = () => {
    const { values } = useSliderContext();
    return (
      <>
        {values.map((_, index) => (
          <Slider.Thumb key={index} index={index} />
        ))}
      </>
    );
  };
  const slider = (props: Partial<Parameters<typeof Slider>[0]> = {}) => (
    <Slider aria-label="Volume" defaultValue={50} {...props}>
      <Slider.Track data-testid="track">
        <Thumbs />
      </Slider.Track>
    </Slider>
  );
  const rect = { left: 100, width: 200, top: 0, height: 200, bottom: 200, right: 300, x: 100, y: 0, toJSON() {} } as DOMRect;

  it('measures a horizontal rail from its right edge', () => {
    const bounds = { min: 0, max: 100, step: 1 };
    expect(valueFromPointer(rect, 150, bounds, 'horizontal')).toBe(25);
    expect(valueFromPointer(rect, 150, bounds, 'horizontal', true)).toBe(75);
    expect(valueFromPointer(rect, 300, bounds, 'horizontal', true)).toBe(0);
    expect(valueFromPointer(rect, 0, bounds, 'horizontal', true)).toBe(100);
    // A vertical rail has no reading direction.
    expect(valueFromPointer(rect, 50, bounds, 'vertical', true)).toBe(75);
  });

  it('a track press lands on the value under the pointer', () => {
    render(<Rtl>{slider()}</Rtl>);
    screen.getByTestId('track').getBoundingClientRect = () => rect;
    fireEvent.pointerDown(screen.getByTestId('track'), { button: 0, clientX: 150, pointerId: 1 });
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '75');
    fireEvent.pointerMove(document, { clientX: 250, buttons: 1, pointerId: 1 });
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '25');
    fireEvent.pointerUp(document, { pointerId: 1 });
  });

  it('the same press in LTR is unchanged', () => {
    render(slider());
    screen.getByTestId('track').getBoundingClientRect = () => rect;
    fireEvent.pointerDown(screen.getByTestId('track'), { button: 0, clientX: 150, pointerId: 1 });
    expect(screen.getByRole('slider')).toHaveAttribute('aria-valuenow', '25');
    fireEvent.pointerUp(document, { pointerId: 1 });
  });

  it('ArrowLeft increases and ArrowRight decreases; the vertical keys keep their meaning', async () => {
    const user = userEvent.setup();
    render(<Rtl>{slider()}</Rtl>);
    const thumb = screen.getByRole('slider');
    thumb.focus();
    await user.keyboard('{ArrowLeft}');
    expect(thumb).toHaveAttribute('aria-valuenow', '51');
    await user.keyboard('{ArrowRight}{ArrowRight}');
    expect(thumb).toHaveAttribute('aria-valuenow', '49');
    await user.keyboard('{ArrowUp}');
    expect(thumb).toHaveAttribute('aria-valuenow', '50');
    await user.keyboard('{End}');
    expect(thumb).toHaveAttribute('aria-valuenow', '100');
  });

  it('a vertical slider keeps the physical horizontal keys', async () => {
    const user = userEvent.setup();
    render(<Rtl>{slider({ orientation: 'vertical' })}</Rtl>);
    const thumb = screen.getByRole('slider');
    thumb.focus();
    await user.keyboard('{ArrowRight}');
    expect(thumb).toHaveAttribute('aria-valuenow', '51');
  });
});

describe('portalled content direction', () => {
  const popover = (contentProps: { dir?: 'ltr' | 'rtl' } = {}) => (
    <Popover defaultOpen>
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent data-testid="content" {...contentProps}>
        Body
      </PopoverContent>
    </Popover>
  );

  it('carries a local dir from the trigger over to the portalled content', () => {
    render(<Rtl>{popover()}</Rtl>);
    const content = screen.getByTestId('content');
    expect(content.closest('[dir="rtl"]')).toBe(content);
    expect(isRtl(content)).toBe(true);
  });

  it('writes nothing in a left-to-right page', () => {
    render(popover());
    expect(screen.getByTestId('content')).not.toHaveAttribute('dir');
  });

  it('writes nothing when the whole document is right-to-left', () => {
    document.documentElement.dir = 'rtl';
    try {
      render(popover());
      expect(screen.getByTestId('content')).not.toHaveAttribute('dir');
      expect(isRtl(screen.getByTestId('content'))).toBe(true);
    } finally {
      document.documentElement.removeAttribute('dir');
    }
  });

  it("leaves the content's own dir alone", () => {
    render(<Rtl>{popover({ dir: 'ltr' })}</Rtl>);
    expect(screen.getByTestId('content')).toHaveAttribute('dir', 'ltr');
  });
});
