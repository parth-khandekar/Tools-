import { ThemeProvider } from './context/ThemeContext.tsx';
import { AuthProvider } from './context/AuthContext.tsx';
import { Link, RouterProvider, useRouter } from './context/RouterContext.tsx';
import { usePageMetadata } from './lib/seo.ts';
import { Header } from './components/layout/Header.tsx';
import { Footer } from './components/layout/Footer.tsx';
import { AuthModal } from './components/auth/AuthModal.tsx';
import { CATEGORY_SLUGS } from './config/toolSlugs.ts';
import { HomePage } from './pages/HomePage.tsx';
import { CatalogPage } from './pages/CatalogPage.tsx';
import { ToolDetailPage } from './pages/ToolDetailPage.tsx';
import { DashboardPage } from './pages/DashboardPage.tsx';
import {
  AboutPage,
  ContactPage,
  FaqPage,
  PrivacyPage,
  TermsPage,
} from './pages/InfoPages.tsx';

function MainRouteView() {
  const { pathname } = useRouter();
  const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname;

  if (cleanPath === '/' || cleanPath === '/index.html') return <HomePage />;
  if (cleanPath === '/tools') return <CatalogPage />;

  const maybeCategory = cleanPath.slice(1);
  if ((CATEGORY_SLUGS as readonly string[]).includes(maybeCategory)) {
    return <CatalogPage categorySlug={maybeCategory} />;
  }

  if (cleanPath.startsWith('/tools/')) {
    const slug = cleanPath.slice('/tools/'.length);
    return <ToolDetailPage slug={slug} />;
  }

  if (cleanPath === '/dashboard') return <DashboardPage />;
  if (cleanPath === '/about') return <AboutPage />;
  if (cleanPath === '/contact') return <ContactPage />;
  if (cleanPath === '/faq') return <FaqPage />;
  if (cleanPath === '/privacy') return <PrivacyPage />;
  if (cleanPath === '/terms') return <TermsPage />;

  return <NotFoundPage />;
}

function NotFoundPage() {
  usePageMetadata({
    title: 'Page Not Found | FileRize',
    description: 'The requested page could not be found on FileRize.',
    canonicalPath: '/',
    noindex: true,
  });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-4">
      <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white">
        Page not found
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        The page you requested does not exist on FileRize.
      </p>
      <Link
        to="/"
        className="inline-block px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700"
      >
        Back to Homepage
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <RouterProvider>
          <div className="min-h-screen flex flex-col bg-[#f7f9ff] dark:bg-[#070b1a] text-slate-900 dark:text-slate-100">
            <Header />
            <main className="flex-1">
              <MainRouteView />
            </main>
            <Footer />
            <AuthModal />
          </div>
        </RouterProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
