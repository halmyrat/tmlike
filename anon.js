// ============================================================
//  BAHA — visitor identity without registration
//  Firebase gives every browser a silent anonymous id. The visitor sees no
//  form or login; the id only lets the database enforce one vote per browser.
// ============================================================
import { auth } from './firebase-config.js';
import { signInAnonymously } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

let pending = null;

export async function ensureVisitor() {
  await auth.authStateReady();
  if (auth.currentUser) return auth.currentUser;
  pending = pending || signInAnonymously(auth).finally(() => { pending = null; });
  return (await pending).user;
}
