import '@takeoff-design/tokens/css/default/theme.css';
import { TakeoffSparProvider } from '@takeoff-ui/react-spar';
import type { ReactNode } from 'react';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <TakeoffSparProvider colorMode="light">{children}</TakeoffSparProvider>
      </body>
    </html>
  );
}
