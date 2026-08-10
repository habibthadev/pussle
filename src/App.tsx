import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import { SiteHeader } from '@/components/layout/SiteHeader';
import { SiteFooter } from '@/components/layout/SiteFooter';
import { Game } from '@/pages/Game';
import { HighScores } from '@/pages/HighScores';
import { NotFound } from '@/pages/NotFound';
import { usePageMeta } from '@/lib/pageMeta';

const RoutesWithMeta = () => {
  const { pathname } = useLocation();
  usePageMeta(pathname);
  return (
    <Routes>
      <Route path="/" element={<Game />} />
      <Route path="/scores" element={<HighScores />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <BrowserRouter>
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <div className="flex-1">
        <RoutesWithMeta />
      </div>
      <SiteFooter />
    </div>
  </BrowserRouter>
);

export default App;
