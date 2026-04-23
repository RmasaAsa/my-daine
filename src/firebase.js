import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getDatabase } from "firebase/database";

const firebaseConfig = {
    apiKey: "AIzaSyCoy_UI-hPZmlgVOdMaeZboPEPXacydh24",
    authDomain: "my-daine-app.firebaseapp.com",
    databaseURL: "https://my-daine-app-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "my-daine-app",
    storageBucket: "my-daine-app.firebasestorage.app",
    messagingSenderId: "526957629271",
    appId: "1:526957629271:web:db788f198f65ebeef67812"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getDatabase(app);