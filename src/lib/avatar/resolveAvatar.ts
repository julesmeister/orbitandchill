/**
 * One avatar rule for the whole app (avatar fix).
 * Same order the admin user list already uses:
 *   1. preferredAvatar   - an avatar the user chose
 *   2. profilePictureUrl - the Google photo
 *   3. fallback(name)    - a generated avatar
 * Only same-site paths and https URLs are accepted. Covered by resolveAvatar.test.ts.
 */

export interface AvatarSource {
  preferredAvatar?: string | null;
  profilePictureUrl?: string | null;
  name?: string | null;
}

export function isUsableAvatarUrl(value?: string | null): boolean {
  const text = (value || '').trim();
  if (!text) return false;
  if (text.indexOf('https://') === 0) return true;
  return text.charAt(0) === '/' && text.charAt(1) !== '/';
}

export function resolveAvatarSrc(source: AvatarSource, fallback: (name: string) => string): string {
  const preferred = (source.preferredAvatar || '').trim();
  if (isUsableAvatarUrl(preferred)) return preferred;
  const photo = (source.profilePictureUrl || '').trim();
  if (isUsableAvatarUrl(photo)) return photo;
  const name = (source.name || '').trim();
  return fallback(name || 'Anonymous');
}
