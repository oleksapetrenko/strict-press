import { writable, derived } from 'svelte/store';
import { onAuthStateChanged, signOut as firebaseSignOut, GoogleAuthProvider, signInWithPopup } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth } from '$lib/firebase';

// undefined = resolving, null = signed out, User = signed in
export const user = writable<User | null | undefined>(undefined);

onAuthStateChanged(auth, (u) => user.set(u));

export const authReady = derived(user, ($user) => $user !== undefined);

export async function signInWithGoogle(): Promise<void> {
  const provider = new GoogleAuthProvider();
  await signInWithPopup(auth, provider);
}

export async function signOut(): Promise<void> {
  await firebaseSignOut(auth);
}
