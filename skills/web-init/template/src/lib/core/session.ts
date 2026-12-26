import { useStore } from 'svesta';
import type { CurrentUser } from '#lib/modules/model-types.ts';

/** `save` sends credentials and the reply is the user, so every field is optional. */
type Session = Partial<CurrentUser> & { password?: string };

/**
 * The signed-in user, on this app's own /session route: `save` signs in, `destroy` signs out.
 * Call it where it is used rather than keeping the result in a module: svesta shares the store
 * between calls in the browser, and on the server makes a new one so visitors never share it.
 */
export const useSession = () => useStore<Session>('session', { transportContext: 'app' });

/** For code outside components, such as Transport.configure. Always empty on the server. */
export const principal = () => useSession().result.data?.[0];
