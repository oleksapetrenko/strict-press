import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
  type RulesTestEnvironment,
} from '@firebase/rules-unit-testing';
import {
  doc,
  getDoc,
  setDoc,
  collection,
  getDocs,
} from 'firebase/firestore';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, afterAll, afterEach, describe, it } from 'vitest';

const __dirname = dirname(fileURLToPath(import.meta.url));
const RULES_PATH = resolve(__dirname, '../../firestore.rules');

let testEnv: RulesTestEnvironment;

beforeAll(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: 'training-log-test',
    firestore: {
      rules: readFileSync(RULES_PATH, 'utf8'),
      host: 'localhost',
      port: 8080,
    },
  });
});

afterAll(async () => {
  await testEnv.cleanup();
});

afterEach(async () => {
  await testEnv.clearFirestore();
});

// ── User data isolation ──────────────────────────────────────────────────────

describe('user data: session documents', () => {
  it('owner can read their own session', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc('users/uid-alice/sessions/1').set({ day_num: 1 });
    });
    const alice = testEnv.authenticatedContext('uid-alice');
    await assertSucceeds(
      getDoc(doc(alice.firestore(), 'users/uid-alice/sessions/1')),
    );
  });

  it('owner can write to their own session', async () => {
    const alice = testEnv.authenticatedContext('uid-alice');
    await assertSucceeds(
      setDoc(doc(alice.firestore(), 'users/uid-alice/sessions/1'), { day_num: 1 }),
    );
  });

  it('other authenticated user cannot read another user session', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc('users/uid-alice/sessions/1').set({ day_num: 1 });
    });
    const bob = testEnv.authenticatedContext('uid-bob');
    await assertFails(
      getDoc(doc(bob.firestore(), 'users/uid-alice/sessions/1')),
    );
  });

  it('other authenticated user cannot write to another user session', async () => {
    const bob = testEnv.authenticatedContext('uid-bob');
    await assertFails(
      setDoc(doc(bob.firestore(), 'users/uid-alice/sessions/1'), { day_num: 1 }),
    );
  });

  it('unauthenticated user cannot read any user session', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc('users/uid-alice/sessions/1').set({ day_num: 1 });
    });
    const unauth = testEnv.unauthenticatedContext();
    await assertFails(
      getDoc(doc(unauth.firestore(), 'users/uid-alice/sessions/1')),
    );
  });
});

describe('user data: lift documents', () => {
  it('owner can read their own lift', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc('users/uid-alice/lifts/back_squat').set({ lift_id: 'back_squat' });
    });
    const alice = testEnv.authenticatedContext('uid-alice');
    await assertSucceeds(
      getDoc(doc(alice.firestore(), 'users/uid-alice/lifts/back_squat')),
    );
  });

  it('another user cannot read a lift document', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc('users/uid-alice/lifts/back_squat').set({ lift_id: 'back_squat' });
    });
    const bob = testEnv.authenticatedContext('uid-bob');
    await assertFails(
      getDoc(doc(bob.firestore(), 'users/uid-alice/lifts/back_squat')),
    );
  });
});

describe('user data: session drafts', () => {
  it('owner can read their own session draft', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc('users/uid-alice/session_drafts/draft-1').set({ status: 'ready' });
    });
    const alice = testEnv.authenticatedContext('uid-alice');
    await assertSucceeds(
      getDoc(doc(alice.firestore(), 'users/uid-alice/session_drafts/draft-1')),
    );
  });

  it('other authenticated user cannot read another user session draft', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc('users/uid-alice/session_drafts/draft-1').set({ status: 'ready' });
    });
    const bob = testEnv.authenticatedContext('uid-bob');
    await assertFails(
      getDoc(doc(bob.firestore(), 'users/uid-alice/session_drafts/draft-1')),
    );
  });
});

describe('user data: user profile document', () => {
  it('owner can read their own profile', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc('users/uid-alice').set({ uid: 'uid-alice' });
    });
    const alice = testEnv.authenticatedContext('uid-alice');
    await assertSucceeds(
      getDoc(doc(alice.firestore(), 'users/uid-alice')),
    );
  });

  it('another authenticated user cannot read a profile', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc('users/uid-alice').set({ uid: 'uid-alice' });
    });
    const bob = testEnv.authenticatedContext('uid-bob');
    await assertFails(
      getDoc(doc(bob.firestore(), 'users/uid-alice')),
    );
  });
});

// ── Public profiles ──────────────────────────────────────────────────────────

describe('public_profiles', () => {
  it('unauthenticated user can read a public profile', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc('public_profiles/alice').set({ username: 'alice' });
    });
    const unauth = testEnv.unauthenticatedContext();
    await assertSucceeds(
      getDoc(doc(unauth.firestore(), 'public_profiles/alice')),
    );
  });

  it('authenticated user can read a public profile', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc('public_profiles/alice').set({ username: 'alice' });
    });
    const alice = testEnv.authenticatedContext('uid-alice');
    await assertSucceeds(
      getDoc(doc(alice.firestore(), 'public_profiles/alice')),
    );
  });

  it('authenticated user cannot write to public_profiles', async () => {
    const alice = testEnv.authenticatedContext('uid-alice');
    await assertFails(
      setDoc(doc(alice.firestore(), 'public_profiles/alice'), { username: 'alice' }),
    );
  });

  it('unauthenticated user cannot write to public_profiles', async () => {
    const unauth = testEnv.unauthenticatedContext();
    await assertFails(
      setDoc(doc(unauth.firestore(), 'public_profiles/alice'), { username: 'alice' }),
    );
  });
});

// ── Usernames ────────────────────────────────────────────────────────────────

describe('usernames', () => {
  it('unauthenticated user can read a username document', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc('usernames/alice').set({ uid: 'uid-alice' });
    });
    const unauth = testEnv.unauthenticatedContext();
    await assertSucceeds(
      getDoc(doc(unauth.firestore(), 'usernames/alice')),
    );
  });

  it('authenticated user cannot write a username document directly', async () => {
    const alice = testEnv.authenticatedContext('uid-alice');
    await assertFails(
      setDoc(doc(alice.firestore(), 'usernames/alice'), { uid: 'uid-alice' }),
    );
  });
});

// ── Invite codes ─────────────────────────────────────────────────────────────

describe('invite_codes', () => {
  it('unauthenticated user can read an invite code by exact document ID', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc('invite_codes/abc123xyz').set({ used_by: null });
    });
    const unauth = testEnv.unauthenticatedContext();
    await assertSucceeds(
      getDoc(doc(unauth.firestore(), 'invite_codes/abc123xyz')),
    );
  });

  it('non-admin authenticated user cannot list invite codes', async () => {
    const alice = testEnv.authenticatedContext('uid-alice');
    await assertFails(
      getDocs(collection(alice.firestore(), 'invite_codes')),
    );
  });

  it('non-admin authenticated user cannot write invite codes', async () => {
    const alice = testEnv.authenticatedContext('uid-alice');
    await assertFails(
      setDoc(doc(alice.firestore(), 'invite_codes/newcode'), { used_by: null }),
    );
  });

  it('admin can write invite codes', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc('admins/uid-admin').set({ uid: 'uid-admin' });
    });
    const admin = testEnv.authenticatedContext('uid-admin');
    await assertSucceeds(
      setDoc(doc(admin.firestore(), 'invite_codes/newcode'), {
        used_by: null,
        issued_by: 'uid-admin',
      }),
    );
  });
});

// ── MCP tokens ───────────────────────────────────────────────────────────────

describe('mcp_tokens', () => {
  it('no client can read MCP tokens', async () => {
    await testEnv.withSecurityRulesDisabled(async (ctx) => {
      await ctx.firestore().doc('mcp_tokens/sometoken').set({ uid: 'uid-alice' });
    });
    const alice = testEnv.authenticatedContext('uid-alice');
    await assertFails(
      getDoc(doc(alice.firestore(), 'mcp_tokens/sometoken')),
    );
  });

  it('no client can write MCP tokens', async () => {
    const alice = testEnv.authenticatedContext('uid-alice');
    await assertFails(
      setDoc(doc(alice.firestore(), 'mcp_tokens/newtoken'), { uid: 'uid-alice' }),
    );
  });
});
