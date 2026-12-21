export type JsonIndent = 2 | 4 | 'tab';

export interface JsonFormatResult {
  ok: true;
  output: string;
  keyCount: number;
  byteSize: number;
}

export interface JsonErrorResult {
  ok: false;
  error: string;
  line?: number;
  column?: number;
}

export function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys);
  }
  if (value !== null && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(record).sort()) {
      sorted[key] = sortObjectKeys(record[key]);
    }
    return sorted;
  }
  return value;
}

function countKeys(value: unknown): number {
  if (Array.isArray(value)) {
    return value.reduce<number>((sum, item) => sum + countKeys(item), 0);
  }
  if (value !== null && typeof value === 'object') {
    const entries = Object.values(value as Record<string, unknown>);
    return entries.length + entries.reduce<number>((sum, val) => sum + countKeys(val), 0);
  }
  return 0;
}

function extractPosition(input: string, errMessage: string): { line?: number; column?: number } {
  const match = errMessage.match(/position\s+(\d+)/i);
  if (!match) return {};
  const pos = Number(match[1]);
  if (!Number.isFinite(pos) || pos < 0) return {};
  const slice = input.slice(0, pos);
  const lines = slice.split('\n');
  return {
    line: lines.length,
    column: lines[lines.length - 1].length + 1,
  };
}

export function formatJson(
  rawInput: string,
  indent: JsonIndent = 2,
  sortKeys = false,
): JsonFormatResult | JsonErrorResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, error: 'Paste or type JSON content to format.' };
  }
  try {
    const parsed: unknown = JSON.parse(trimmed);
    const prepared = sortKeys ? sortObjectKeys(parsed) : parsed;
    const space = indent === 'tab' ? '\t' : indent;
    const output = JSON.stringify(prepared, null, space);
    return {
      ok: true,
      output,
      keyCount: countKeys(prepared),
      byteSize: new TextEncoder().encode(output).length,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON syntax';
    const loc = extractPosition(trimmed, message);
    return {
      ok: false,
      error: message,
      ...loc,
    };
  }
}

export function minifyJson(
  rawInput: string,
  sortKeys = false,
): JsonFormatResult | JsonErrorResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return { ok: false, error: 'Paste or type JSON content to minify.' };
  }
  try {
    const parsed: unknown = JSON.parse(trimmed);
    const prepared = sortKeys ? sortObjectKeys(parsed) : parsed;
    const output = JSON.stringify(prepared);
    return {
      ok: true,
      output,
      keyCount: countKeys(prepared),
      byteSize: new TextEncoder().encode(output).length,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Invalid JSON syntax';
    const loc = extractPosition(trimmed, message);
    return {
      ok: false,
      error: message,
      ...loc,
    };
  }
}
