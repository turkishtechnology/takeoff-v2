---
name: takeoff-toast
description:
  "Transient notification/toast system (queue, timers, pause-on-idle, promise
  toasts) — the Toaster + createToaster controller from @takeoff-ui/react-spar
  (Takeoff UI / Spar React). Use WHENEVER building, adding, importing, styling,
  or fixing a toast, toaster, snackbar, notification, flash message, 'show
  success/error message', undo toast, or async/promise feedback in a React app
  that uses @takeoff-ui/react-spar / Takeoff / Spar."
---

# Toast — @takeoff-ui/react-spar

`Toast` shows transient feedback without interrupting the workflow; a
`createToaster` controller owns the queue, timers, pause/resume, hotkey focus,
and live-region semantics, while `<Toaster>` renders each item with Takeoff
Alert anatomy by default.

**When to use:** Any ephemeral, auto-dismissing notification fired imperatively
(success/error/info/warning/loading, promise results, undo actions). Not for
persistent inline status banners on the page — for those use an Alert component
instead.

## Setup

Requires the Takeoff provider + token CSS mounted once at the app root (see the
`takeoff-ui` skill or the installation docs). Then import:

```tsx
import { createToaster, Toaster, Toast } from '@takeoff-ui/react-spar';
```

Create one controller (module scope or a ref) and mount its `<Toaster>` once;
call its methods from anywhere. There is no built-in `toast` singleton and no
`useToast` hook: the exported controller is the global API.

## Basic usage

```tsx
import { createToaster, Toaster } from '@takeoff-ui/react-spar';

const toaster = createToaster({ placement: 'bottom-end' });

function App() {
  return (
    <>
      <button
        type="button"
        onClick={() =>
          toaster.success({
            title: 'Booking saved',
            description: 'Passenger details were updated successfully.',
          })
        }
      >
        Save
      </button>
      <Toaster toaster={toaster} />
    </>
  );
}
```

Controller methods:

| Method                                              | Returns          | Notes                                                                   |
| --------------------------------------------------- | ---------------- | ----------------------------------------------------------------------- |
| `create` / `success` / `error` / `warning` / `info` | `string` (id)    | `create` is `default` unless `type` is passed.                          |
| `loading(opts)`                                     | `string` (id)    | `duration: null` by default; update or dismiss it yourself.             |
| `promise(promise, { loading, success, error })`     | `Promise<TData>` | Returns the same result and rethrows on error.                          |
| `update(id, opts)`                                  | `void`           | Restarts the timer; no-op for an unknown id.                            |
| `dismiss(id?)`                                      | `void`           | One toast, or all without an id; exit motion still runs.                |
| `pause(id?)` / `resume(id?)`                        | `void`           | One visible toast, or all without an id.                                |
| `clear()`                                           | `void`           | Removes everything immediately, no exit motion.                         |
| `destroy()`                                         | `void`           | Clears toasts, timers, listeners; for a controller that is thrown away. |
| `subscribe(listener)` / `getSnapshot()`             | –                | Store API used by `<Toaster>`; rarely needed directly.                  |

## Examples

### Global toaster (call from outside React)

`createToaster` is not a hook and reads no context. Export one controller from a
module, mount its `<Toaster>` once at the app root, and import the controller
anywhere, including non-React code (API clients, interceptors, stores).

```ts
// src/lib/toaster.ts
import { createToaster } from '@takeoff-ui/react-spar';

export const toaster = createToaster({ placement: 'top-end' });
```

```tsx
// src/App.tsx — root, once
import { Toaster } from '@takeoff-ui/react-spar';
import { toaster } from './lib/toaster';

<Toaster toaster={toaster} />;
```

```ts
// src/lib/api.ts — no React here
import { toaster } from './toaster';

export async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, init);
  if (!response.ok) {
    toaster.error({
      id: 'request-failed', // stable id: repeats replace, not stack
      title: 'Request failed',
      description: `The server responded with ${response.status}.`,
    });
    throw new Error(`Request failed with ${response.status}`);
  }
  return response.json();
}
```

Rules:

- One `<Toaster>` per controller; a second one renders every toast twice.
- Timers start at creation, so a toast fired before `<Toaster>` mounts can
  expire unseen.
- With SSR (Next.js etc.) the module-scope controller is shared by all requests
  on the server: fire toasts only from browser code (handlers, effects).
- Do not call `createToaster` in a component body on every render. Use module
  scope, or `useMemo`/a ref plus `toaster.destroy()` on unmount.

### Stable id (no duplicate toasts)

Creating a toast with an `id` that is already on screen replaces it and restarts
its timer.

```tsx
toaster.error({ id: 'connection-lost', title: 'Connection lost' });
toaster.error({ id: 'connection-lost', title: 'Still offline' }); // replaces
```

### Action button

`onClick` receives the toast; the toast is dismissed after the click.

```tsx
toaster.success({
  title: 'Booking removed',
  action: {
    label: 'Undo',
    altText: 'Undo booking removal',
    onClick: () => restoreBooking(),
  },
});
```

### Pause and resume from code

```tsx
toaster.pause(); // all visible toasts; pass an id for one
toaster.resume();
```

### Semantic types

`type` sets the intent; React Spar maps it to the matching Alert variant (no
separate `variant` prop). Use the shortcut methods or `create({ type })`.

```tsx
toaster.success({ title: 'Saved' });
toaster.error({ title: 'Failed', description: 'Please try again.' });
toaster.warning({ title: 'Heads up' });
toaster.info({ title: 'FYI' });
toaster.create({ type: 'default', title: 'Neutral' }); // default | success | info | warning | error | loading
```

### Appearance

`appearance` on `<Toaster>` styles the default renderer:
`'filled' | 'filledLight' | 'outlined' | 'gradient'`.

```tsx
const toaster = createToaster({ placement: 'top-end' });
// ...
<Toaster toaster={toaster} appearance="outlined" />;
```

### Persistent toast + external dismiss

Pass `duration: null` to keep a toast open until dismissed; capture the returned
id to close it later.

```tsx
import { useState } from 'react';
const toaster = createToaster({ placement: 'top-end' });

function PersistentDemo() {
  const [toastId, setToastId] = useState(null);

  const show = () =>
    setToastId(
      toaster.info({ title: 'Manual review required', duration: null }),
    );

  return (
    <div>
      <button type="button" onClick={show}>
        Show toast
      </button>
      <button
        type="button"
        disabled={!toastId}
        onClick={() => {
          toaster.dismiss(toastId);
          setToastId(null);
        }}
      >
        Close from outside
      </button>
      <button type="button" onClick={() => toaster.dismiss()}>
        Dismiss all
      </button>
      <Toaster toaster={toaster} />
    </div>
  );
}
```

### Promise toasts

`toaster.promise` swaps a loading toast for success/error automatically;
`success`/`error` accept either an options object or a `(data) => options`
function.

```tsx
toaster.promise(saveBooking(), {
  loading: {
    title: 'Saving booking',
    description: 'Passenger details are being updated.',
  },
  success: booking => ({
    title: 'Booking saved',
    description: `PNR ${booking.pnr} is ready.`,
  }),
  error: {
    title: 'Booking could not be saved',
    description: 'Please try again.',
  },
});
```

### Update an existing toast

```tsx
const id = toaster.loading({
  title: 'Draft created',
  description: 'Waiting for the next update.',
});
toaster.update(id, { title: 'Draft saved', type: 'success', duration: 3000 }); // later
```

### Custom rendering

Pass a render function as `<Toaster>` children and render `<Toast>` yourself;
read arbitrary payload from `toast.data`.

```tsx
// Fire with a payload: toaster.info({ title: 'TK 1845', duration: null, data: { gate: 'A12' } });
<Toaster toaster={toaster}>
  {toast => (
    <Toast
      toast={toast}
      toaster={toaster}
      className="w-full max-w-sm rounded-lg border p-4"
    >
      <strong>{toast.title}</strong>
      <p>{toast.description}</p>
      <span>Gate {toast.data?.gate}</span>
      <button type="button" onClick={() => toaster.dismiss(toast.id)}>
        Dismiss
      </button>
    </Toast>
  )}
</Toaster>
```

## Key props

`<Toaster>` props:

| Prop         | Type                                                    | Default                  | Notes                                          |
| ------------ | ------------------------------------------------------- | ------------------------ | ---------------------------------------------- |
| `toaster`    | `ToasterController`                                     | –                        | Controller from `createToaster` (required).    |
| `appearance` | `'filled' \| 'filledLight' \| 'outlined' \| 'gradient'` | `'filled'`               | Default toast visual style.                    |
| `overlap`    | `boolean`                                               | `false`                  | Stacks visible toasts; expands on hover/focus. |
| `closeLabel` | `string`                                                | `'Dismiss notification'` | Accessible label for the close control.        |
| `label`      | `string`                                                | `'Notifications (F8)'`   | Accessible label for the viewport region.      |
| `hotkey`     | `string[]`                                              | `['F8']`                 | Keys that focus the toast viewport.            |
| `children`   | render fn `(toast) => ReactNode`                        | –                        | Optional custom per-toast renderer.            |

`<Toast>` props (custom rendering only): `toast` (required, the item the render
function receives), `toaster` (lets the close and action controls dismiss),
`appearance`, `closeLabel`.

`createToaster(options)` and per-toast options:

| Option                                                                      | Type                           | Default        | Notes                                                        |
| --------------------------------------------------------------------------- | ------------------------------ | -------------- | ------------------------------------------------------------ |
| `placement`                                                                 | `ToastPlacement`               | `'bottom-end'` | `top`/`bottom` + optional `-start`/`-end`.                   |
| `duration`                                                                  | `number \| null`               | `5000`         | Auto-dismiss ms; `null` = persistent. Settable per toast.    |
| `maxVisibleToasts`                                                          | `number`                       | `24`           | Max visible at once; extras stay queued.                     |
| `pauseOnPageIdle`                                                           | `boolean`                      | `false`        | Pause timers while the tab is hidden.                        |
| `title` / `description`                                                     | `ReactNode`                    | –              | Toast content (per call).                                    |
| `type`                                                                      | `ToastType`                    | –              | `default \| success \| info \| warning \| error \| loading`. |
| `id`                                                                        | `string`                       | generated      | Per toast. Reusing an existing id replaces that toast.       |
| `action`                                                                    | `{ label, altText, onClick? }` | –              | Action button; the toast is dismissed after the click.       |
| `dismissible`                                                               | `boolean`                      | `true`         | Per toast. `false` hides the close control.                  |
| `announcement`                                                              | `'polite' \| 'assertive'`      | by type        | Errors and warnings default to `assertive`.                  |
| `removeDelay`                                                               | `number`                       | `200`          | Controller. Time a dismissing toast stays mounted.           |
| `onCreate` / `onUpdate` / `onDismiss` / `onRemove` / `onPause` / `onResume` | `(toast) => void`              | –              | Controller lifecycle callbacks.                              |
| `data`                                                                      | `unknown`                      | –              | Arbitrary payload for custom rendering.                      |

Full props, events, data attributes & type definitions: see
`references/full-docs.md`.

## Accessibility

- The viewport is an `aria-live` region; toasts are announced without stealing
  focus.
- Press the `hotkey` (default `F8`) to move focus into the toast viewport;
  `label` names that region.
- Each toast's default close control is labelled by `closeLabel`.
- Timers pause on hover/focus (and on page idle when `pauseOnPageIdle` is
  enabled), giving users time to read and act.

## Reference

- Full component docs (Copy page): `references/full-docs.md`
- Live docs: https://v2.takeoffui.com/docs/components/toast
- Source: `packages/react-spar/src/components/toast/`
