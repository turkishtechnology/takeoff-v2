# Chat contract

General rules:
[Component Authoring Contract](../component-authoring-contract.md).
Data-attribute rules:
[Data Attribute Vocabulary](../../packages/react-spar/docs/data-attribute-vocabulary.md).

## Contract

This contract covers `Chat`, a messaging surface between people (FAMS request:
message contacts, edit/delete within a time window, read receipts).

| Decision area             | Contract                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Behavior owner            | **react-enhancement.** Spar has no chat or log primitive (Upload/Table precedent). The wrapper owns UI state only: the message being edited, the edit/delete windows (a timer re-renders when one closes), deletes waiting out the undo window (flushed on unmount), the row menu's long-press / right-click open state, the open conversation (`useControllableState`), the stick-to-bottom log, and read detection (`IntersectionObserver` + `visibilitychange`). Server traffic, ids, delivery state and the authoritative window check stay with the consumer.                            |
| Public API                | Controlled root: `messages`, `currentUserId`, `participants`, `onSend(text, attachments, { replyTo })`, `allowReplies` / `allowCopy` (both default on), `pinnedIds` / `onPinChange`, `onEdit`, `onDelete`, `onRetry`, `onRead`, `editWindow` / `deleteWindow` / `undoWindow` (ms), `typing`, `hasOlder` / `isLoadingOlder` / `onLoadOlder`, `conversationId` / `defaultConversationId` / `onConversationChange`, `disabled`, `readOnly`, `locale`, `labels`. Messages are plain `ChatMessage` objects with a consumer-driven `status` (`sending` / `sent` / `delivered` / `read` / `failed`). |
| Public parts              | `Chat.Header`, `Chat.Title` (names the region), `Chat.Pinned` (pinned-messages bar), `Chat.Messages` (`role="log"`, function children per row), `Chat.Message` (children replace the bubble content), `Chat.MessageActions` (own menu state; consumers add `Dropdown.Item`s), `Chat.Empty`, `Chat.Composer` (draft `value` / `defaultValue` / `onValueChange`), `Chat.ConversationList` + `Chat.Conversation` (focusable items), `Chat.Thread` (criterion 1: the split layout needs the consumer to name the thread).                                                                         |
| Internal decorative slots | Avatar, author, bubble, text, meta, time, edited, status, retry, undo, attachments, image, quote, quote author, quote text, copied, pinned (message); jump, label, text, unpin (pinned bar); viewport, content, load-older, divider, typing, typing dots, jump (log); editing banner, cancel, reply banner, cancel reply, controls, send, upload, attach, attachments (composer); back (header); avatar, body, title, preview, time, unread (conversation). Reached through `classNames` / `slotProps`.                                                                                       |
| Composition               | Built from Takeoff `Button`, `Input` (`as="textarea"`), `Dropdown` and `Upload` (the composer's files and a message's file rows; one `UploadFile` shape, `validateFiles` rules and `UploadRejection`s), so their recipes, sizes and a11y apply unchanged.                                                                                                                                                                                                                                                                                                                                     |
| Upstream Spar changes     | None. No Spar primitive covers a message log.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| Explicit non-goals (v1)   | No transport, no optimistic id generation, no upload transport (`onSend` hands over `File`s; the app uploads and updates each attachment's `status` / `progress` / `url`), no reactions or threads (consumer `Chat.MessageActions` items), no message search, no virtualization, no per-recipient read lists in groups (`status` is one value per message).                                                                                                                                                                                                                                   |
| Blockers                  | None.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                         |

## Data attributes

Chat is **v2-owned** with no upstream Spar primitive, so its vocabulary is
wrapper-emitted. Recorded here per rule 10.

- **Root carries the layout:** `data-layout` (`single` | `split` — a
  `Chat.ConversationList` is mounted) and `data-view` (`list` | `thread` — which
  pane a narrow split chat shows; the recipe reads it only together with
  `data-layout="split"` inside a container query), plus `data-disabled` /
  `data-readonly`.
- **State that belongs to one message lives on its row:** `data-own` (presence),
  `data-status` (`sending` | `sent` | `delivered` | `read` | `failed` —
  consumer-driven, like Upload's per-item `data-status`), `data-deleted`,
  `data-deleting` (deleted, but still restorable during `undoWindow`; set
  together with `data-deleted`), `data-grouped` (continues the previous
  message's group), `data-editing` (the composer is editing or answering it),
  `data-highlighted` (a quote or the pinned bar just jumped to it; cleared after
  a moment) and `data-pinned` (its id is in `pinnedIds`). The status glyph
  re-emits `data-status` so the recipe colours it without an ancestor lookup.
- **`data-drag-state` (`accept` | `reject`) on `Chat.Composer` while files are
  dragged over it (`allowAttachments`) — Upload dropzone's attribute and
  resolver, plus `reject` while a message is being edited.
- **`data-selected` / `data-unread` (State, presence) on `Chat.Conversation`.**
  `aria-current="true"` carries the selection for assistive technology.
- **`data-editing` (State, presence) on `Chat.Composer`** while it edits a
  message.
