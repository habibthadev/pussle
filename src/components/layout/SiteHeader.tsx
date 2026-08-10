import { NavLink } from 'react-router-dom';

const links = [
  { to: '/', label: 'The puzzle' },
  { to: '/scores', label: 'High scores' },
];

export const SiteHeader = () => (
  <header className="max-w-2xl mx-auto w-full px-5 sm:px-6 lg:px-8 pt-6 sm:pt-8">
    <div className="flex items-center justify-between border-b border-neutral-800 pb-4">
      <NavLink
        to="/"
        className="font-sans text-lg font-semibold tracking-tight text-neutral-100 hover:text-orange-500 transition-colors duration-200"
      >
        PUSSLE
      </NavLink>
      <nav className="flex items-center gap-4 sm:gap-5">
        {links.map((l) => (
          <NavLink
            key={l.to}
            to={l.to}
            end={l.to === '/'}
            className={({ isActive }) =>
              [
                'font-mono text-[11px] font-medium uppercase tracking-widest transition-colors duration-200',
                isActive ? 'text-orange-500' : 'text-neutral-500 hover:text-neutral-300',
              ].join(' ')
            }
          >
            {l.label}
          </NavLink>
        ))}
      </nav>
    </div>
  </header>
);
