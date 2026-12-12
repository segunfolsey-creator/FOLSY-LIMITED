/** Only same-site relative paths are allowed as post-login destinations (prevents open redirects). */
export function safeNext(next?: string | null) {
  if (!next || !next.startsWith('/') || next.startsWith('//') || next.startsWith('/\\')) return '/account';
  return next;
}
