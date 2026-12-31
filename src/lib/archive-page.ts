/** Page number from the `page` query parameter; anything that is not a whole number above 0 is page 1. */
export function parseArchivePage(value: string | null | undefined): number {
  if (!value || !/^\d{1,6}$/.test(value)) return 1;
  return Math.max(1, Number(value));
}

/** Address of an archive page. Other query parameters are kept; page 1 has no `page` parameter. */
export function archivePageHref(pathname: string, search: string, page: number): string {
  const params = new URLSearchParams(search);
  if (page > 1) params.set("page", String(page));
  else params.delete("page");
  const query = params.toString();
  return query ? `${pathname}?${query}` : pathname;
}
