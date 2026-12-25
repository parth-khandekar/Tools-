import { Suspense } from 'react';
import { Loader2 } from 'lucide-react';
import { getToolBySlug } from '../config/tools.ts';
import { Link } from '../context/RouterContext.tsx';
import { ToolPageShell } from '../components/tools/ToolPageShell.tsx';
import { usePageMetadata } from '../lib/seo.ts';
import { TOOL_COMPONENTS } from '../features/toolComponentMap.ts';

function ToolNotFoundState() {
  usePageMetadata({
    title: 'Tool Not Found | FileRize',
    description: 'The requested FileRize tool could not be found.',
    canonicalPath: '/tools',
    noindex: true,
  });

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center space-y-4">
      <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
        Tool not found
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        The tool you requested is unavailable or the link may be mistyped.
      </p>
      <Link
        to="/tools"
        className="inline-block px-4 py-2.5 text-sm font-medium rounded-lg bg-blue-600 text-white hover:bg-blue-700"
      >
        Browse All Tools
      </Link>
    </div>
  );
}

export function ToolDetailPage({ slug }: { slug: string }) {
  const tool = getToolBySlug(slug);

  if (!tool) {
    return <ToolNotFoundState />;
  }

  const ToolComponent = TOOL_COMPONENTS[tool.slug];

  return (
    <ToolPageShell tool={tool}>
      <Suspense
        fallback={
          <div className="flex items-center justify-center gap-2.5 py-12 text-sm text-slate-500 dark:text-slate-400">
            <Loader2 className="w-4 h-4 animate-spin text-blue-600" aria-hidden="true" />
            <span>Loading {tool.name}...</span>
          </div>
        }
      >
        <ToolComponent />
      </Suspense>
    </ToolPageShell>
  );
}
