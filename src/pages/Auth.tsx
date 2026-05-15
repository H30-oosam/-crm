import { useState, FormEvent } from 'react';
import { signInWithPopup, GoogleAuthProvider, signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '@/src/lib/firebase';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { motion } from 'motion/react';
import { LogIn, Mail, Lock, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export function AuthPage({ isRTL }: { isRTL: boolean }) {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        const adminEmails = ['hossam@crm.com', 'hossamelwardany132@gmail.com'];
        const isPrimaryUser = adminEmails.includes(user.email?.toLowerCase() || '');
        await setDoc(userRef, {
          name: user.displayName || 'Unnamed User',
          email: user.email,
          avatarUrl: user.photoURL,
          role: isPrimaryUser ? 'super_admin' : 'employee',
          createdAt: new Date().toISOString(),
        });
        toast.success(isRTL ? 'تم إنشاء الحساب بنجاح' : 'Account created successfully');
      } else {
        toast.success(isRTL ? 'تم تسجيل الدخول بنجاح' : 'Logged in successfully');
      }
      
      navigate('/dashboard');
    } catch (error) {
      console.error(error);
      toast.error(isRTL ? 'حدث خطأ أثناء تسجيل الدخول' : 'Error signing in');
    } finally {
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error(isRTL ? 'يرجى إدخال البريد وكلمة المرور' : 'Please enter email and password');
      return;
    }

    setLoading(true);
    try {
      let user;
      try {
        const result = await signInWithEmailAndPassword(auth, email, password);
        user = result.user;
      } catch (signInError: any) {
        // If user doesn't exist, try creating it
        if (signInError.code === 'auth/user-not-found' || signInError.code === 'auth/invalid-credential') {
          try {
            const result = await createUserWithEmailAndPassword(auth, email, password);
            user = result.user;
          } catch (signUpError) {
            throw signInError; // Throw the original sign-in error if sign-up also fails or if it was just wrong password
          }
        } else {
          throw signInError;
        }
      }

      // Ensure user profile exists in Firestore
      const userRef = doc(db, 'users', user.uid);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        const adminEmails = ['hossam@crm.com', 'hossamelwardany132@gmail.com'];
        const isPrimaryUser = adminEmails.includes(user.email?.toLowerCase() || '');
        await setDoc(userRef, {
          name: user.displayName || email.split('@')[0],
          email: user.email,
          avatarUrl: `https://i.pravatar.cc/150?u=${user.uid}`,
          role: isPrimaryUser ? 'super_admin' : 'employee',
          createdAt: new Date().toISOString(),
        });
      }

      toast.success(isRTL ? 'تم تسجيل الدخول بنجاح' : 'Logged in successfully');
      navigate('/dashboard');
    } catch (error: any) {
      console.error(error);
      if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
        toast.error(isRTL ? 'بيانات الدخول غير صحيحة' : 'Invalid login credentials');
      } else {
        toast.error(isRTL ? 'فشل تسجيل الدخول' : 'Sign in failed');
      }
    } finally {
      setLoading(false);
    }
  };

  // Pre-fill for user convenience as requested
  const fillCredentials = () => {
    setEmail('hossam@crm.com');
    setPassword('Hossam@crm.com');
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-[#0f172a] relative overflow-hidden" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="mesh-bg" />
      
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md px-4"
      >
        <Card className="glass border-white/10 shadow-2xl backdrop-blur-3xl overflow-hidden rounded-[2.5rem]">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl -mr-16 -mt-16 rounded-full" />
          
          <CardHeader className="text-center pb-6 border-b border-white/5 relative">
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="mx-auto w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-4 shadow-2xl shadow-blue-600/40 border border-white/20"
            >
              <h1 className="text-white text-3xl font-black italic tracking-tighter">R</h1>
            </motion.div>
            <CardTitle className="text-2xl font-black tracking-tight text-white">
              {isRTL ? 'مرحباً بك في رحاب' : 'Welcome to REHAB'}
            </CardTitle>
            <CardDescription className="text-white/40 mt-1 text-[10px] uppercase font-bold tracking-[0.2em] font-mono">
              {isRTL ? 'نظام الإدارة المتكامل' : 'Business OS & CRM'}
            </CardDescription>
          </CardHeader>
          
          <CardContent className="pt-8 pb-4 px-8">
            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest text-white/30 px-1">
                  {isRTL ? 'البريد الإلكتروني' : 'Email Address'}
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                  <Input 
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="hossam@crm.com"
                    className="bg-white/5 border-white/10 rounded-xl pl-10 h-12 text-white placeholder:text-white/10"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-[10px] uppercase font-black tracking-widest text-white/30 px-1">
                  {isRTL ? 'كلمة المرور' : 'Password'}
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                  <Input 
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="bg-white/5 border-white/10 rounded-xl pl-10 h-12 text-white placeholder:text-white/10"
                  />
                </div>
              </div>

              <Button 
                type="submit"
                disabled={loading}
                className="w-full h-12 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-lg shadow-blue-600/20 transition-all active:scale-95"
              >
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isRTL ? 'تسجيل الدخول' : 'Sign In')}
              </Button>
            </form>

            <div className="relative my-8">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-white/5" />
              </div>
              <div className="relative flex justify-center text-[10px] uppercase font-black">
                <span className="bg-transparent px-4 text-white/20 tracking-widest">{isRTL ? 'أو' : 'OR'}</span>
              </div>
            </div>

            <Button 
              type="button"
              variant="ghost"
              onClick={handleGoogleLogin}
              disabled={loading}
              className="w-full h-12 gap-3 bg-white/5 hover:bg-white/10 text-white border border-white/10 rounded-xl transition-all font-bold" 
            >
              <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center p-0.5">
                <img src="https://www.google.com/favicon.ico" alt="google" className="w-full h-full object-contain" />
              </div>
              {isRTL ? 'متابعة بواسطة جوجل' : 'Continue with Google'}
            </Button>

            <div className="mt-6 flex justify-center">
              <button 
                onClick={fillCredentials}
                className="text-[10px] font-black uppercase text-blue-400/60 hover:text-blue-400 transition-colors tracking-tighter"
              >
                {isRTL ? 'استخدام حساب التجربة' : 'Use demo account'}
              </button>
            </div>
          </CardContent>
          
          <CardFooter className="justify-center border-t border-white/5 bg-white/[0.02] py-4">
            <p className="text-[10px] text-white/30 font-black uppercase tracking-tighter flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-blue-500" />
              © 2026 REHAB SaaS Platform • v2.0.5
            </p>
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}

