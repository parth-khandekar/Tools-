export function normalizeBasePath(baseUrl: string): string {
  if (!baseUrl || baseUrl === '/') return '/';
  let normalized = baseUrl.startsWith('/') ? baseUrl : `/${baseUrl}`;
  if (!normalized.endsWith('/')) {
    normalized = `${normalized}/`;
  }
  return normalized;
}

export function stripBasePath(fullPathname: string, baseUrl: string): string {
  const base = normalizeBasePath(baseUrl);
  const current = fullPathname || '/';
  if (base === '/') {
    return current.startsWith('/') ? current : `/${current}`;
  }

  const baseWithoutTrailing = base.slice(0, -1);
  if (current === baseWithoutTrailing || current === base) {
    return '/';
  }
  if (current.startsWith(base)) {
    return `/${current.slice(base.length)}`;
  }
  return current.startsWith('/') ? current : `/${current}`;
}

export function withBasePath(appPath: string, baseUrl: string): string {
  const cleanTarget = appPath.startsWith('/') ? appPath : `/${appPath}`;
  const base = normalizeBasePath(baseUrl);
  if (base === '/') {
    return cleanTarget;
  }
  if (cleanTarget === '/') {
    return base;
  }
  return `${base.slice(0, -1)}${cleanTarget}`;
}
