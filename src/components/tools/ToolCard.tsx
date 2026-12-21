import { ArrowUpRight } from 'lucide-react';
import { CATEGORIES, type ToolDefinition } from '../../config/tools.ts';
import { Link } from '../../context/RouterContext.tsx';
import { ToolIcon } from '../ui/ToolIcon.tsx';

export function ToolCard({ tool }: { tool: ToolDefinition }) {
  const category = CATEGORIES.find((c) => c.id === tool.category);

  return (
    <Link
      to={`/tools/${tool.slug}`}
      className="group flex flex-col justify-between p-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-blue-500/60 dark:hover:border-blue-500/60 transition-colors"
    >
      <div>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="w-10 h-10 rounded-lg bg-slate-100 dark:bg-slate-800 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <ToolIcon name={tool.icon} className="w-5 h-5" />
          </div>
          <ArrowUpRight
            className="w-4 h-4 text-slate-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 shrink-0"
            aria-hidden="true"
          />
        </div>

        <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {tool.name}
        </h3>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
          {tool.description}
        </p>
      </div>

      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
        <span>{category?.shortName ?? tool.category}</span>
        <span aria-hidden="true">·</span>
        <span className="truncate">{tool.outputFormats.join(' / ')}</span>
      </div>
    </Link>
  );
}
