// firebase-auth.js
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";
import {
  getAuth,
  GoogleAuthProvider
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyAdjlUEoYqRRkbrAGXn3hb27LaCV-TtKmE",
  authDomain: "h2tsneaker-48d89.firebaseapp.com",
  projectId: "h2tsneaker-48d89",
  storageBucket: "h2tsneaker-48d89.firebasestorage.app",
  messagingSenderId: "1302996002",
  appId: "1:1302996002:web:14e2c7d51f917a72df567b"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
