import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN ,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID ,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET ,
};

// console.log('Firebase Config:', {
//   apiKey: firebaseConfig.apiKey?.substring(0, 10) + '...',
//   authDomain: firebaseConfig.authDomain,
//   projectId: firebaseConfig.projectId,
// });

console.log("Firebase project:",process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,)

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);