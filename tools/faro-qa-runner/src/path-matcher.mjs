/** Compare URL pathnames exactly while ignoring casing in API route segments. */
export function samePathname(actualPathname, expectedPathname) {
  return typeof actualPathname === 'string'
    && typeof expectedPathname === 'string'
    && actualPathname.toLowerCase() === expectedPathname.toLowerCase();
}
