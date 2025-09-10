import { ReactNode } from 'react';
import Header from './Header';

interface LayoutProps {
  children: ReactNode;
}

function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50" style={{fontFamily: 'Suit, system-ui, sans-serif'}}>
      <Header />
      <main>
        {children}
      </main>
    </div>
  );
}

export default Layout;