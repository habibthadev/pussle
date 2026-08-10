import { useEffect } from 'react';

export const SITE_URL = 'https://pussle.vercel.app';

const DEFAULT_DESC =
  "Upload any image and reconstruct it one slide at a time. A serious puzzle for images that don't need one.";

interface PageMeta {
  readonly title: string;
  readonly desc: string;
  readonly og: string;
}

const pages: Record<string, PageMeta> = {
  '/': {
    title: 'Pussle — A Picture Slide Puzzle',
    desc: DEFAULT_DESC,
    og: `${SITE_URL}/og/game.webp`,
  },
  '/scores': {
    title: 'High Scores — Pussle',
    desc: 'Every solve recorded on this device. Lower moves win; time breaks the tie.',
    og: `${SITE_URL}/og/scores.webp`,
  },
  '*': {
    title: 'Not Found — Pussle',
    desc: 'This page was never in the plan. The board is one click away.',
    og: `${SITE_URL}/og/404.webp`,
  },
};

const setMeta = (selector: string, content: string): void => {
  const el = document.querySelector(selector);
  if (el) el.setAttribute('content', content);
};

export const usePageMeta = (route: string): void => {
  useEffect(() => {
    const page = pages[route] ?? pages['*'];
    document.title = page.title;
    setMeta('meta[name="description"]', page.desc);
    setMeta('meta[property="og:title"]', page.title);
    setMeta('meta[property="og:description"]', page.desc);
    setMeta('meta[property="og:url"]', `${SITE_URL}/${route === '/' ? '' : route.replace(/^\//, '')}`);
    setMeta('meta[property="og:image"]', page.og);
    setMeta('meta[name="twitter:image"]', page.og);
  }, [route]);
};
