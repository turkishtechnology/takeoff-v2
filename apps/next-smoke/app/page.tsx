// Server Component: react-spar is imported without a "use client" file of our
// own, so this only builds if the package entry carries the directive.
import { Badge, Button } from '@takeoff-ui/react-spar';

export default function Page() {
  return (
    <main>
      <h1>react-spar in a Server Component</h1>
      <Button variant="primary">Server button</Button>
      <Badge>Server badge</Badge>
    </main>
  );
}
