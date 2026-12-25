import { Monitor, Moon, Sun } from 'lucide-react';
import { CATEGORIES, getFeaturedTools } from '../../config/tools.ts';
import { Link } from '../../context/RouterContext.tsx';
import { useTheme, type ThemeMode } from '../../context/ThemeContext.tsx';
import { BrandLogo } from '../ui/BrandLogo.tsx';

const THEME_OPTIONS: Array<{ value: ThemeMode; label: string; Icon: typeof Sun }> = [
  { value: 'light', label: 'Light', Icon: Sun },
  { value: 'dark', label: 'Dark', Icon: Moon },
  { value: 'system', label: 'System', Icon: Monitor },
];

export function Footer() {
  const { theme, setTheme } = useTheme();
  const popular = getFeaturedTools().slice(0, 6);

  return (
    <footer className="border-t border-blue-100/90 dark:border-[#1e294a] bg-white dark:bg-[#070b1a] mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3">
            <Link
              to="/"
              aria-label="Tool space by bitify home"
              className="inline-block rounded-lg focus-visible:outline-offset-4"
            >
              <BrandLogo />
            </Link>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Browser-first online utilities for PDF, images, text, developer tasks, and quick calculations without forced registration.
            </p>
            <div className="pt-2">
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
                Appearance
              </p>
              <div
                role="group"
                aria-label="Theme mode"
                className="inline-flex items-center p-1 rounded-lg bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800"
              >
                {THEME_OPTIONS.map(({ value, label, Icon }) => {
                  const active = theme === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setTheme(value)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                        active
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Tool Categories
            </h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/tools" className="hover:text-slate-900 dark:hover:text-white">
                  All Tools
                </Link>
              </li>
              {CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link to={`/${cat.slug}`} className="hover:text-slate-900 dark:hover:text-white">
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Popular Tools
            </h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              {popular.map((tool) => (
                <li key={tool.slug}>
                  <Link
                    to={`/tools/${tool.slug}`}
                    className="hover:text-slate-900 dark:hover:text-white"
                  >
                    {tool.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-3">
              Platform
            </h2>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-400">
              <li>
                <Link to="/about" className="hover:text-slate-900 dark:hover:text-white">
                  About Tool space
                </Link>
              </li>
              <li>
                <Link to="/faq" className="hover:text-slate-900 dark:hover:text-white">
                  FAQ
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-slate-900 dark:hover:text-white">
                  Contact &amp; Feedback
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="hover:text-slate-900 dark:hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="hover:text-slate-900 dark:hover:text-white">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500 dark:text-slate-400">
          <p>© {new Date().getFullYear()} Tool space by bitify. Local browser utilities.</p>
          <p>Files stay in your browser for local tools; optional accounts store preferences and usage metadata only.</p>
        </div>
      </div>
    </footer>
  );
}
