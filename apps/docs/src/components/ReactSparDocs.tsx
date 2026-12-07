import { useColorMode } from '@docusaurus/theme-common';
import { type PropsWithChildren } from 'react';
import { TakeoffSparProvider } from '@takeoff-ui/react-spar';

// Re-export Spar components straight from the package with the aggregate
// `export … from` form. The previous "import the bindings, then `export { … }`"
// pattern hid these names from webpack's static export analysis, so every MDX
// that imported a component through `@site/src/components/ReactSparDocs` logged
// an `export '…' was not found` warning at build time.
export {
  Accordion,
  Alert,
  Anchor,
  AppShell,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  Calendar,
  Card,
  Carousel,
  Chat,
  Checkbox,
  Chip,
  ColorPicker,
  ContextMenu,
  CurrencyInput,
  Description,
  Dialog,
  Divider,
  Drawer,
  Dropdown,
  EmptyState,
  Field,
  FlightLoader,
  GlobeSpinner,
  Header,
  Input,
  Label,
  Listbox,
  MegaMenu,
  MeterGroup,
  Onboarding,
  OtpInput,
  PhoneInput,
  Pagination,
  Popconfirm,
  Popover,
  Progress,
  Radio,
  Rating,
  Select,
  Sidebar,
  Sign,
  Skeleton,
  Slider,
  Spinner,
  SplitButton,
  Splitter,
  Stepper,
  Switch,
  Table,
  Tabs,
  TakeoffSparProvider,
  Timeline,
  TimePicker,
  Toast,
  Toaster,
  ToggleButtonGroup,
  Tooltip,
  TreeView,
  Upload,
  createDateMask,
  createNumberMask,
  createTimeMask,
  createToaster,
  useDatePicker,
} from '@takeoff-ui/react-spar';

export function ReactSparDemoRoot({ children }: PropsWithChildren) {
  const { colorMode } = useColorMode();

  return <TakeoffSparProvider colorMode={colorMode === 'dark' ? 'dark' : 'light'}>{children}</TakeoffSparProvider>;
}
