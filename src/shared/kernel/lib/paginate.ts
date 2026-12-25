/** Clamps the requested page, so a page that no longer exists shows the last one. */
export function paginate(
  requestedPage: number,
  total: number,
  pageSize: number,
): { page: number; pageCount: number; skip: number; take: number } {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const page = Math.min(Math.max(0, requestedPage), pageCount - 1);
  return { page, pageCount, skip: page * pageSize, take: pageSize };
}
