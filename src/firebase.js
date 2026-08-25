import { initializeApp } from 'firebase/app'
import { getFirestore } from 'firebase/firestore'
import { getFunctions } from 'firebase/functions'

const firebaseConfig = {
  apiKey: 'AIzaSyApsYDjMU7s5-yZQaebSSZ_u24vX_ZJtaM',
  authDomain: 'eva2-mabelsoto.firebaseapp.com',
  projectId: 'eva2-mabelsoto',
  storageBucket: 'eva2-mabelsoto.firebasestorage.app',
  messagingSenderId: '529231790603',
  appId: '1:529231790603:web:fe1321e39be607ed577d0e',
}

const app = initializeApp(firebaseConfig)
export const db = getFirestore(app)
export const functions = getFunctions(app, 'us-central1')
