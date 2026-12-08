declare module "firebase/firestore" {
  export type FirestoreData = Record<string, any>;
  export interface FirestoreDocument {
    id: string;
    data(): FirestoreData;
  }
  export interface FirestoreSnapshot {
    docs: FirestoreDocument[];
  }

  export const getFirestore: (app: any) => any;
  export const collection: (...args: any[]) => any;
  export const doc: (...args: any[]) => any;
  export const query: (...args: any[]) => any;
  export const where: (...args: any[]) => any;
  export const orderBy: (...args: any[]) => any;
  export const addDoc: (...args: any[]) => Promise<any>;
  export const getDocs: (...args: any[]) => Promise<FirestoreSnapshot>;
  export const onSnapshot: (
    query: any,
    onNext: (snapshot: FirestoreSnapshot) => void,
    onError?: (error: Error) => void
  ) => () => void;
  export const deleteDoc: (...args: any[]) => Promise<void>;
  export const runTransaction: (
    db: any,
    updateFunction: (transaction: any) => Promise<any>
  ) => Promise<any>;
  export const writeBatch: (...args: any[]) => any;
  export const serverTimestamp: () => any;
}
