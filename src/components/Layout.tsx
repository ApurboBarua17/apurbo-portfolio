import { Header } from './Header';
import { Footer } from './Footer';
import { useCurrent } from '../hooks/useCurrent';
import { World } from '../world/World';

export function Layout({ children }: { children: React.ReactNode }) {
  useCurrent();
  return (
    <>
      <World />
      <div className="relative z-10 overflow-x-clip">
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </div>
    </>
  );
}
