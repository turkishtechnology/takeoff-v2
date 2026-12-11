'use client';

import { Accordion, Button, Dialog } from '@takeoff-ui/react-spar';
import { useState } from 'react';

export default function ClientPage() {
  const [count, setCount] = useState(0);
  return (
    <main>
      <h1>react-spar in a Client Component</h1>
      <Button onClick={() => setCount(c => c + 1)}>Clicked {count}</Button>
      <Accordion defaultValue="a">
        <Accordion.Item value="a">
          <Accordion.Header>
            <Accordion.Trigger>Accordion trigger</Accordion.Trigger>
          </Accordion.Header>
          <Accordion.Content>Accordion content</Accordion.Content>
        </Accordion.Item>
      </Accordion>
      <Dialog>
        <Dialog.Trigger as={Button}>Open dialog</Dialog.Trigger>
        <Dialog.Overlay />
        <Dialog.Panel>
          <Dialog.Header>
            <Dialog.Title>Dialog title</Dialog.Title>
            <Dialog.Close />
          </Dialog.Header>
          <Dialog.Body>
            <Dialog.Description>Dialog description</Dialog.Description>
          </Dialog.Body>
        </Dialog.Panel>
      </Dialog>
    </main>
  );
}
