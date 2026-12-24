import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { stripBasePath, withBasePath } from './routerUtils.ts';

interface RouterContextValue {
  pathname: string;
  navigate: (to: string) => void;
}

const RouterContext = createContext<RouterContextValue | null>(null);
const BASE_URL = import.meta.env.BASE_URL || '/';

export function RouterProvider({ children }: { children: React.ReactNode }) {
  const [pathname, setPathname] = useState<string>(() => {
    if (typeof window === 'undefined') return '/';
    return stripBasePath(window.location.pathname || '/', BASE_URL);
  });

  useEffect(() => {
    const onPopState = () => {
      setPathname(stripBasePath(window.location.pathname || '/', BASE_URL));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback((to: string) => {
    const appPath = to.startsWith('/') ? to : `/${to}`;
    const browserPath = withBasePath(appPath, BASE_URL);
    if (browserPath === window.location.pathname) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.history.pushState({}, '', browserPath);
    setPathname(appPath);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  return (
    <RouterContext.Provider value={{ pathname, navigate }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter() {
  const ctx = useContext(RouterContext);
  if (!ctx) throw new Error('useRouter must be used within RouterProvider');
  return ctx;
}

export function Link({
  to,
  children,
  className,
  onClick,
  ...rest
}: Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, 'href'> & {
  to: string;
}) {
  const { navigate } = useRouter();
  const resolvedHref = withBasePath(to, BASE_URL);

  return (
    <a
      href={resolvedHref}
      className={className}
      onClick={(e) => {
        if (
          e.defaultPrevented ||
          e.button !== 0 ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey
        ) {
          return;
        }
        e.preventDefault();
        onClick?.(e);
        navigate(to);
      }}
      {...rest}
    >
      {children}
    </a>
  );
}
