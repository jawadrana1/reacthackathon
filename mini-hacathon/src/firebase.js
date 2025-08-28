import { initializeApp } from "firebase/app";

// Import Firebase services
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";   
import { getStorage } from "firebase/storage";      

// Config
const firebaseConfig = {
  apiKey: "AIzaSyC_Mzv-6DNEysBuTHrFHkdqBZdRBVTF7Zw",
  authDomain: "mini-hacathon-41ae7.firebaseapp.com",
  projectId: "mini-hacathon-41ae7",
  storageBucket: "mini-hacathon-41ae7.appspot.com",
  messagingSenderId: "1007740247476",
  appId: "1:1007740247476:web:095d2cde90cb258b7026e1"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Services
export const auth = getAuth(app);       
export const db = getFirestore(app);     
export const storage = getStorage(app);  

export default app;
