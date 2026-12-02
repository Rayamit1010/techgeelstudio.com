/** Static exports hydrate a template ID; the visible URL owns the CRM ID. */
export function leadIdFromPath(pathname: string): string | null {
  return /^\/dashboard\/leads\/([1-9]\d*)\/?$/.exec(pathname)?.[1] ?? null;
}
