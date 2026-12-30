export const trimPath = (pathname: string): string => {
  if (pathname === '/') return pathname
  return pathname.replace(/\/+$/u, '')
}

/** Foldkit convention: `/guide` -> `guide.md`, `/` -> `index.md`. */
export const markdownAssetPath = (urlPath: string): string => {
  const pathname = trimPath(urlPath.split(/[?#]/u, 1)[0] ?? urlPath)
  return pathname === '/'
    ? 'index.md'
    : `${pathname.replace(/^\/+|\/+$/gu, '')}.md`
}
