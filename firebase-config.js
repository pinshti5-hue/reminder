// Firebase web app config for project fakkarni-b5d15.
// These values are public by design; access is protected by the Firestore rules in firestore.rules.
window.FAKKARNI_FIREBASE = {
  apiKey: "AIzaSyAJ2wwJua8zEdrurnDBt3mEB3W3Y5bVLl0",
  authDomain: "fakkarni-b5d15.firebaseapp.com",
  projectId: "fakkarni-b5d15",
  storageBucket: "fakkarni-b5d15.firebasestorage.app",
  messagingSenderId: "905846896065",
  appId: "1:905846896065:web:8aa4e317890b1b507d6b40"
};

// Address of the Cloudflare Worker that resets passwords (see worker/README.md). Empty = not set up yet.
window.FAKKARNI_RESET_API = 'https://fakkarni-reset.pinshti5.workers.dev';

// Web Push public key (Firebase → Project settings → Cloud Messaging → Web Push certificates). Public by design.
// Empty = reminders arrive only while the app is open.
window.FAKKARNI_VAPID = 'BMLeadQwfsigNt-OMxIynszAYta7N1eYahOdGmBfT_x8TpCU1jg78Bc7oogQOasUuPZ2rGLbsJx-U6y5dKwU1bA';
