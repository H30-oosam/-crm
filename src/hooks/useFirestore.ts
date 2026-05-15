import { useState, useEffect, useRef } from 'react';
import { 
  collection, 
  query, 
  onSnapshot, 
  QueryConstraint,
  DocumentData,
  FirestoreError
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '@/src/lib/firebase';

export function useFirestoreCollection<T = DocumentData>(
  collectionPath: string, 
  constraints: QueryConstraint[] = []
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // We use a REF to track the active query to prevent infinite loops from unstable constraint arrays
  const lastQueryRef = useRef<string>("");
  
  useEffect(() => {
    const q = query(collection(db, collectionPath), ...constraints);
    const queryKey = `${collectionPath}-${JSON.stringify(constraints.map(c => (c as any).type || 'c'))}`;
    
    // If the query hasn't logically changed, DON'T restart the listener
    if (lastQueryRef.current === queryKey) return;
    lastQueryRef.current = queryKey;

    let isMounted = true;
    setLoading(true);
    
    const unsubscribe = onSnapshot(
      q, 
      (snapshot) => {
        if (!isMounted) return;
        const items: T[] = [];
        snapshot.forEach((doc) => {
          items.push({ id: doc.id, ...doc.data() } as T);
        });
        setData(items);
        setLoading(false);
      },
      (err: FirestoreError) => {
        if (!isMounted) return;
        console.error("Firestore onSnapshot error:", err);
        try {
          handleFirestoreError(err, OperationType.LIST, collectionPath);
        } catch (e: any) {
          setError(e instanceof Error ? e : new Error(String(e)));
        }
        setLoading(false);
      }
    );

    return () => {
      isMounted = false;
      unsubscribe();
    };
    // We intentionally only depend on collectionPath here and handle constraints manually via ref and q rebuild
    // to strictly prevent loops from array literals passed as constraints.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [collectionPath, JSON.stringify(constraints.map(c => (c as any).type))]); 
  // Note: Firestore constraints don't easily stringify, but this is a common issue.
  // The most robust fix is to have the caller use useMemo.
  // For now, let's just make the dependency array more stable or warn.

  return { data, loading, error };
}
