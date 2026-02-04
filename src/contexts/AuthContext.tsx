import { createContext, useContext, useEffect, useState } from "react";
import {
  User,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from "firebase/auth";
import { auth } from "@/integrations/firebase/config";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";

//Compatible User interface for the rest of the app
interface LocalUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  role?: string;
}

interface AuthContextType {
  user: LocalUser | null;
  signUp: (email: string, password: string, fullName: string) => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const API_URL = 'http://localhost:5000/api';

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<LocalUser | null>(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    // Listen to Firebase auth state changes
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // User is signed in with Firebase, sync to local backend
        await syncFirebaseUserToBackend(firebaseUser);
      } else {
        // User is signed out
        setUser(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const syncFirebaseUserToBackend = async (firebaseUser: User) => {
    try {
      // Get Firebase ID token
      const idToken = await firebaseUser.getIdToken();

      // Sync user to local backend
      const response = await fetch(`${API_URL}/auth/sync-firebase-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`
        },
        body: JSON.stringify({
          firebaseUid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0]
        })
      });

      if (response.ok) {
        const userData = await response.json();

        // Store the backend JWT token
        if (userData.token) {
          localStorage.setItem('token', userData.token);
        }

        // Set user with role from local backend
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName || userData.fullName,
          role: userData.role
        });
      } else {
        console.error('Failed to sync user to backend');
        setUser({
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          displayName: firebaseUser.displayName,
          role: 'citizen' // Default role if sync fails
        });
      }
    } catch (error) {
      console.error("Error syncing Firebase user:", error);
      // Still set user even if sync fails
      setUser({
        uid: firebaseUser.uid,
        email: firebaseUser.email,
        displayName: firebaseUser.displayName,
        role: 'citizen'
      });
    }
  };

  const signUp = async (email: string, password: string, fullName: string) => {
    try {
      setLoading(true);
      // Create user in Firebase
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);

      // Firebase auth state listener will handle syncing to backend
      // But we can also set displayName here
      const idToken = await userCredential.user.getIdToken();

      // Sync with full name
      const response = await fetch(`${API_URL}/auth/sync-firebase-user`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${idToken}`
        },
        body: JSON.stringify({
          firebaseUid: userCredential.user.uid,
          email: userCredential.user.email,
          displayName: fullName
        })
      });

      if (response.ok) {
        const data = await response.json();
        if (data.token) {
          localStorage.setItem('token', data.token);
        }
      }

      toast.success("Account created successfully!");
      navigate("/");
    } catch (error: any) {
      // ... existing error handling ...
      let message = "Failed to sign up";
      if (error.code === 'auth/email-already-in-use') {
        message = "Email already in use";
      } else if (error.code === 'auth/weak-password') {
        message = "Password is too weak (minimum 6 characters)";
      } else if (error.code === 'auth/invalid-email') {
        message = "Invalid email address";
      }
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      setLoading(true);
      // Sign in with Firebase
      await signInWithEmailAndPassword(auth, email, password);
      // Firebase auth state listener will handle the rest
      toast.success("Signed in successfully!");
      navigate("/");
    } catch (error: any) {
      let message = "Failed to sign in";
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password') {
        message = "Invalid email or password";
      } else if (error.code === 'auth/invalid-email') {
        message = "Invalid email address";
      } else if (error.code === 'auth/too-many-requests') {
        message = "Too many failed attempts. Please try again later.";
      }
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
      // Firebase auth state listener will handle syncing
      toast.success("Signed in with Google successfully!");
      navigate("/");
    } catch (error: any) {
      let message = "Failed to sign in with Google";
      if (error.code === 'auth/popup-closed-by-user') {
        message = "Sign-in cancelled";
      } else if (error.code === 'auth/popup-blocked') {
        message = "Pop-up blocked. Please allow pop-ups for this site.";
      }
      toast.error(message);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      localStorage.removeItem('token');
      setUser(null);
      toast.success("Signed out successfully!");
      navigate("/");
    } catch (error) {
      toast.error("Failed to sign out");
      throw error;
    }
  };

  return (
    <AuthContext.Provider value={{ user, signUp, signIn, signInWithGoogle, signOut, loading }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
