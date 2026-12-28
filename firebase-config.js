// ============================================================
//  BAHA — Firebase Configuration
//  Firestore + Auth + Storage + Hosting
// ============================================================
//
//  SETUP STEPS:
//  1. Go to https://console.firebase.google.com
//  2. Click "Add project" → name it "baha-tm"
//  3. Click "Web" icon (</>), register your app
//  4. Copy the firebaseConfig object below and paste your values
//  5. In Firebase console, enable:
//       - Firestore Database (production mode)
//       - Authentication → Anonymous (visitors) and Google (admin)
//       - Storage
//       - Hosting (optional, for deployment)
//  6. Publish the security rules from firestore.rules
// ============================================================

import { initializeApp }       from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import { getFirestore }        from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";
import { getAuth,
         GoogleAuthProvider }  from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";
import { getStorage }          from "https://www.gstatic.com/firebasejs/10.7.1/firebase-storage.js";

// ⬇ Replace these values with your own Firebase project config
const firebaseConfig = {
  apiKey:            "AIzaSyBXGQ5w7XkqaQOw0O9cHR2uF65sr8A2wF8",
  authDomain:        "tmlikeonline.firebaseapp.com",
  projectId:         "tmlikeonline",
  storageBucket:     "tmlikeonline.firebasestorage.app",
  messagingSenderId: "788385897433",
  appId:             "1:788385897433:web:df47ea2c1cee52783ed7c8"
};

// Initialize
const app     = initializeApp(firebaseConfig);
const db      = getFirestore(app);
const auth    = getAuth(app);
const storage = getStorage(app);
const googleProvider = new GoogleAuthProvider();

export { app, db, auth, storage, googleProvider };

// ============================================================
//  FIRESTORE COLLECTIONS  (access rules: see firestore.rules)
// ============================================================
//  platforms         added platforms: name, url, category
//  platformStats     {platformId}: sum, count
//  platformVotes     {platformId}_{uid}: platformId, uid, stars, updatedAt
//  suggestions       type, name, url, category, message, contact, lang, status, uid, createdAt
//  suggestionLimits  {uid}: lastAt, lastId
//  products          name_ru, name_tm, brand, category, emoji, ratingSum, reviewCount, avgRating, createdAt
//  reviews           {productId}_{uid}: productId, userId, userName, stars, text, lang, createdAt
//  categories        name_ru, name_tm, slug, emoji
//  adRequests        sent from advertise.html
//  admins            {uid}: empty document, created by hand in the console
// ============================================================
