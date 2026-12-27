/* Share links keep only what differs from defaults, in the URL hash (no server). */
export type Shared = {
  scene: string; values?: Record<string, unknown>; palette?: string; pitch?: number;
  frame?: string; template?: string; texts?: Record<string, string>;
};

const encode = (text: string) => btoa(String.fromCharCode(...new TextEncoder().encode(text))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const decode = (text: string) => new TextDecoder().decode(Uint8Array.from(atob(text.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));

export function shareLink(state: Shared) {
  return `${location.origin}/studio#s=${encode(JSON.stringify(state))}`;
}

/** Reads a shared state from the current URL; a malformed link is ignored. */
export function readShared(): Shared | undefined {
  const match = location.hash.match(/^#s=([\w-]+)$/);
  if (!match) return undefined;
  try {
    const state = JSON.parse(decode(match[1]));
    return typeof state?.scene === 'string' ? state : undefined;
  } catch { return undefined; }
}
