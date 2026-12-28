import { Header } from './Header';
import { Footer } from './Footer';
import { World } from '../world/World';

export function Layout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <World />
      <div className="relative z-10">
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </div>
    </>
  );
}
