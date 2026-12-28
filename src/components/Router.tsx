import { useEffect } from 'react';
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MotionConfig, motion } from 'framer-motion';
import { nav } from '../data/nav';
import { useCalm } from '../hooks/useCalm';
import { world } from '../world/world';
import { Layout } from './Layout';
import { HomePage } from '../pages/HomePage';
import { PortfolioPage } from '../pages/PortfolioPage';
import { ExperiencePage } from '../pages/ExperiencePage';
import { SkillsPage } from '../pages/SkillsPage';
import { BlogsPage } from '../pages/BlogsPage';
import { ResumePage } from '../pages/ResumePage';
import { ContactPage } from '../pages/ContactPage';

function Pages() {
  const { pathname } = useLocation();

  useEffect(() => {
    const item = nav.find((n) => n.path === pathname);
    if (!item) return;
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.title = item.path === '/' ? `Apurbo Barua | ${item.title}` : `${item.title} | Apurbo Barua`;
    world.show(item.world);
  }, [pathname]);

  return (
    <motion.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.45 }}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/portfolio" element={<PortfolioPage />} />
        <Route path="/experience" element={<ExperiencePage />} />
        <Route path="/skills" element={<SkillsPage />} />
        <Route path="/journal" element={<BlogsPage />} />
        <Route path="/resume" element={<ResumePage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </motion.div>
  );
}

// Hash routes keep refreshes working on GitHub Pages as well as Vercel.
export function Router() {
  const [calm] = useCalm();
  return (
    <MotionConfig reducedMotion={calm ? 'always' : 'user'}>
      <HashRouter>
        <Layout>
          <Pages />
        </Layout>
      </HashRouter>
    </MotionConfig>
  );
}
