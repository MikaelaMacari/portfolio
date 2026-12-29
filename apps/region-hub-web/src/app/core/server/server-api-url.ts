export function toApiServerUrl(
  url: string,
  basePath: string,
  apiOrigin: string,
): string {
  const { pathname, search } = new URL(url, apiOrigin);
  const apiPrefix = `${basePath}/api/`;

  return pathname.startsWith(apiPrefix)
    ? new URL(`${pathname.slice(basePath.length)}${search}`, apiOrigin).href
    : url;
}
