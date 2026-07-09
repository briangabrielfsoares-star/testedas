// ICANT unlimited products patch
// Não mexe no CSS. Use este arquivo para trocar localStorage por Firebase Firestore + Storage.
// Preencha firebaseConfig com os dados do seu projeto Firebase.

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";
import {
  getFirestore,
  collection,
  addDoc,
  setDoc,
  doc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  getDocs,
  writeBatch
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-firestore.js";
import {
  getStorage,
  ref,
  uploadBytes,
  getDownloadURL,
  deleteObject
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-storage.js";

export const firebaseConfig = {
  apiKey: "COLE_AQUI",
  authDomain: "COLE_AQUI.firebaseapp.com",
  projectId: "COLE_AQUI",
  storageBucket: "COLE_AQUI.firebasestorage.app",
  messagingSenderId: "COLE_AQUI",
  appId: "COLE_AQUI"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const storage = getStorage(app);
const productsRef = collection(db, "products");

function cleanProduct(product = {}) {
  return {
    name: String(product.name || "").trim(),
    price: Number(product.price || 0),
    stock: Number(product.stock || 0),
    category: String(product.category || "Acessórios").trim(),
    description: String(product.description || "").trim(),
    image: String(product.image || "").trim(),
    recent: Boolean(product.recent),
    active: product.active !== false,
    createdAt: product.createdAt || serverTimestamp(),
    updatedAt: serverTimestamp()
  };
}

export function listenProducts(callback) {
  const q = query(productsRef, orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    const products = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
    callback(products);
  });
}

export async function addProduct(product) {
  return addDoc(productsRef, cleanProduct(product));
}

export async function updateProduct(id, product) {
  return setDoc(doc(db, "products", id), cleanProduct(product), { merge: true });
}

export async function deleteProduct(id, imagePath = "") {
  await deleteDoc(doc(db, "products", id));
  if (imagePath) {
    try { await deleteObject(ref(storage, imagePath)); } catch (_) {}
  }
}

export async function uploadProductImage(file) {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "-");
  const path = `products/${Date.now()}-${safeName}`;
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  const url = await getDownloadURL(storageRef);
  return { url, path };
}

export async function exportAllProducts() {
  const snap = await getDocs(productsRef);
  return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
}

export async function importProducts(products = []) {
  const batch = writeBatch(db);
  products.forEach((product) => {
    const newDoc = doc(productsRef);
    batch.set(newDoc, cleanProduct(product));
  });
  await batch.commit();
}
