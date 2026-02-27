import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
    apiKey: "AIzaSyB1bC7FhGE9EnJH8o_5n9pb0Lfxj1hG7J8",
    authDomain: "stockintel-ai-a4fb2.firebaseapp.com",
    projectId: "stockintel-ai-a4fb2",
    storageBucket: "stockintel-ai-a4fb2.firebasestorage.app",
    messagingSenderId: "72669129958",
    appId: "1:72669129958:web:c4659ef32d0639631c5f27"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
