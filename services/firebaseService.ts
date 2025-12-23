import { db, storage, auth } from '../firebase/config';
import { collection, addDoc, query, where, getDocs, orderBy, serverTimestamp, doc, updateDoc, deleteDoc, setDoc, getDoc, onSnapshot, Unsubscribe, increment, writeBatch } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { Project, UserProfile } from '../types';

const STRIPE_PRICE_ID = 'price_1SewolIB5y81aenVeNEqLRvQ'; 

export const uploadFile = async (file: File, path: string): Promise<string> => {
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  return await getDownloadURL(storageRef);
};

/**
 * Ensures user document exists and has balanceCents field.
 * This is called on every login to ensure field parity.
 */
export const createUserDocument = async (user: any, businessName: string = '') => {
  if (!user) return;
  const userRef = doc(db, 'users', user.uid);
  try {
    const userSnap = await getDoc(userRef);
    const displayName = businessName || user.displayName || 'User';
    
    const baseData = {
      uid: user.uid,
      email: user.email,
      displayName: displayName,
      lastLogin: serverTimestamp()
    };

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        ...baseData,
        balanceCents: 0,
        createdAt: serverTimestamp()
      });
      console.log("[FirebaseService] Created new user document.");
    } else {
      const data = userSnap.data();
      const updates: any = { ...baseData };
      
      // Force initialize balance if it somehow doesn't exist
      if (data.balanceCents === undefined) {
        updates.balanceCents = 0;
      }
      
      await setDoc(userRef, updates, { merge: true });
      console.log("[FirebaseService] Verified/Updated user profile.");
    }
  } catch (error) {
    console.error("[FirebaseService] createUserDocument error:", error);
  }
};

export const subscribeToUserProfile = (userId: string, onUpdate: (profile: UserProfile) => void): Unsubscribe => {
  return onSnapshot(doc(db, 'users', userId), (docSnap) => {
    if (docSnap.exists()) {
      onUpdate({ uid: docSnap.id, ...docSnap.data() } as UserProfile);
    }
  });
};

export const deductCredits = async (userId: string, amountCents: number, projectId?: string) => {
  const userRef = doc(db, 'users', userId);
  const creditsCollectionRef = collection(db, 'users', userId, 'credits');
  
  try {
    const batch = writeBatch(db);
    const creditDocRef = doc(creditsCollectionRef); 
    batch.set(creditDocRef, {
      amount: -amountCents,
      type: 'usage',
      description: 'Project Generation',
      projectId: projectId || null,
      createdAt: serverTimestamp()
    });
    // Atomic update
    batch.set(userRef, { balanceCents: increment(-amountCents) }, { merge: true });
    await batch.commit();
  } catch (error) {
    console.error("Error deducting credits:", error);
    throw error;
  }
};

/**
 * Stripe Fulfillment
 * Manually credits the user document after a successful checkout.
 */
export const processSuccessfulPayment = async (userId: string, sessionId: string) => {
  if (!userId || !sessionId) throw new Error("Missing verification details.");

  console.log(`[Fulfillment] Processing User: ${userId}, Session: ${sessionId}`);
  
  const userRef = doc(db, 'users', userId);
  const creditLedgerRef = doc(db, 'users', userId, 'credits', sessionId);

  try {
    const ledgerSnap = await getDoc(creditLedgerRef);
    if (ledgerSnap.exists()) {
      console.log("[Fulfillment] Session already processed. Skipping.");
      return;
    }

    const batch = writeBatch(db);

    // 1. Force add 2000 cents ($20.00)
    // merge:true ensures we don't overwrite other fields, increment creates the field if it doesn't exist.
    batch.set(userRef, { 
      balanceCents: increment(2000),
      lastPaymentAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    }, { merge: true });

    // 2. Record the transaction in a subcollection for idempotency
    batch.set(creditLedgerRef, {
      amount: 2000,
      type: 'purchase',
      sessionId: sessionId,
      description: 'Stripe Credit Purchase ($20.00)',
      createdAt: serverTimestamp()
    });

    await batch.commit();
    console.log("[Fulfillment] SUCCESS: Credits applied.");
  } catch (error) {
    console.error("[Fulfillment] ERROR:", error);
    throw error;
  }
};

export const createCheckoutSession = async (userId: string): Promise<string> => {
  try {
    const user = auth.currentUser;
    if (!user) throw new Error("Auth required");
    
    const sessionsRef = collection(db, 'customers', userId, 'checkout_sessions');
    const baseUrl = window.location.origin + window.location.pathname;
    
    const successUrl = `${baseUrl}#/success?session_id={CHECKOUT_SESSION_ID}`;
    const cancelUrl = `${baseUrl}#/failure`;

    const docRef = await addDoc(sessionsRef, {
      price: STRIPE_PRICE_ID,
      success_url: successUrl,
      cancel_url: cancelUrl,
      mode: 'payment',
    });

    return new Promise((resolve, reject) => {
      const unsubscribe = onSnapshot(docRef, (snap) => {
        const data = snap.data();
        if (data?.url) {
          unsubscribe();
          resolve(data.url);
        } else if (data?.error) {
          unsubscribe();
          reject(new Error(data.error.message));
        }
      });
      setTimeout(() => { unsubscribe(); reject(new Error("Stripe Timeout")); }, 30000);
    });
  } catch (error) {
    console.error("Checkout Error:", error);
    throw error;
  }
};

export const saveProject = async (
  userId: string,
  baseImageFile: File,
  materialFiles: File[],
  prompt: string,
  generatedImageBase64: string,
  name: string = "Untitled Project",
  description: string = ""
): Promise<string> => {
  try {
    const timestamp = Date.now();
    const basePath = `users/${userId}/projects/${timestamp}`;
    const baseImageUrl = await uploadFile(baseImageFile, `${basePath}/base_image`);
    const materialUrls: string[] = [];
    for (let i = 0; i < materialFiles.length; i++) {
      const url = await uploadFile(materialFiles[i], `${basePath}/materials/${i}`);
      materialUrls.push(url);
    }
    const res = await fetch(generatedImageBase64);
    const blob = await res.blob();
    const generatedFile = new File([blob], "generated.png", { type: "image/png" });
    const generatedImageUrl = await uploadFile(generatedFile, `${basePath}/generated_image.png`);

    const projectData: Project = {
      userId,
      name,
      description,
      notes: "",
      originalImageUrl: baseImageUrl,
      generatedImageUrl,
      prompt,
      createdAt: serverTimestamp(),
      materialUrls
    };

    const docRef = await addDoc(collection(db, 'projects'), projectData);
    return docRef.id;
  } catch (error) {
    console.error("[FirebaseService] Error saving project:", error);
    throw error;
  }
};

export const updateProject = async (projectId: string, updates: Partial<Project>): Promise<void> => {
  await updateDoc(doc(db, 'projects', projectId), updates);
};

export const deleteProject = async (projectId: string): Promise<void> => {
  await deleteDoc(doc(db, 'projects', projectId));
};

export const getUserProjects = async (userId: string): Promise<Project[]> => {
  const q = query(collection(db, 'projects'), where('userId', '==', userId), orderBy('createdAt', 'desc'));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
};

export const getProjectById = async (projectId: string): Promise<Project | null> => {
  const docSnap = await getDoc(doc(db, 'projects', projectId));
  return docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Project : null;
};