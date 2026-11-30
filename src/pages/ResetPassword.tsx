import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, Loader2, LockKeyhole, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { isPasswordRecoveryEvent, matchesRecoverySession } from '@/lib/passwordRecovery';

type RecoveryListener = (userId: string) => void;

const recoveryListeners = new Set<RecoveryListener>();
let recoveryUserId: string | null = null;

supabase.auth.onAuthStateChange((event, session) => {
  if (isPasswordRecoveryEvent(event, session)) {
    if (!session) return;
    const userId = session.user.id;
    recoveryUserId = userId;
    recoveryListeners.forEach((listener) => listener(userId));
  } else if (event === 'SIGNED_OUT') {
    recoveryUserId = null;
  }
});

const hasRecoveryMarkerInUrl = () => {
  const hashParams = new URLSearchParams(window.location.hash.slice(1));
  const queryParams = new URLSearchParams(window.location.search);
  return hashParams.get('type') === 'recovery' || queryParams.get('type') === 'recovery' || queryParams.has('code');
};

const ResetPassword = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [isRecoveryLink, setIsRecoveryLink] = useState(false);
  const [checkingRecovery, setCheckingRecovery] = useState(true);
  const [recoveryMarkerPresent] = useState(hasRecoveryMarkerInUrl);
  const recoveryUserIdRef = useRef(recoveryUserId);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    let active = true;

    const onRecovery = (userId: string) => {
      recoveryUserIdRef.current = userId;
      if (active) {
        setIsRecoveryLink(true);
        setCheckingRecovery(false);
      }
    };

    recoveryUserIdRef.current = recoveryUserId;
    recoveryListeners.add(onRecovery);

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!active) return;
      const sessionMatchesRecovery = matchesRecoverySession(recoveryUserIdRef.current, session);
      setIsRecoveryLink(sessionMatchesRecovery);
      setCheckingRecovery(false);
    }).catch(() => {
      if (active) {
        setIsRecoveryLink(false);
        setCheckingRecovery(false);
      }
    });

    return () => {
      active = false;
      recoveryListeners.delete(onRecovery);
    };
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (password !== confirmPassword) {
      toast({ title: 'Passwords do not match', description: 'Please enter the same password in both fields.', variant: 'destructive' });
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSubmitting(false);

    if (error) {
      toast({ title: 'Unable to update password', description: error.message, variant: 'destructive' });
      return;
    }

    setCompleted(true);
    recoveryUserId = null;
    recoveryUserIdRef.current = null;
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary mb-4">
            <GraduationCap className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground">WordPlay</h1>
        </div>

        <div className="bg-card rounded-2xl p-8 game-card-shadow">
          {completed ? (
            <div className="text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                <LockKeyhole className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-display font-bold text-foreground">Password updated</h2>
              <p className="text-sm text-muted-foreground">Your new password is ready to use.</p>
              <Button type="button" className="w-full rounded-xl" onClick={() => navigate('/')}>
                Continue to WordPlay
              </Button>
            </div>
          ) : checkingRecovery ? (
            <div className="flex flex-col items-center gap-3 py-2 text-center">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
              <p className="text-sm text-muted-foreground">
                {recoveryMarkerPresent ? 'Verifying your reset link…' : 'Checking your recovery session…'}
              </p>
            </div>
          ) : !isRecoveryLink ? (
            <div className="text-center space-y-4">
              <h2 className="text-xl font-display font-bold text-foreground">Reset link unavailable</h2>
              <p className="text-sm text-muted-foreground">
                This link is invalid or has expired. Request a new password reset email to continue.
              </p>
              <Button type="button" className="w-full rounded-xl" onClick={() => navigate('/forgot-password')}>
                Request a new link
              </Button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h2 className="text-xl font-display font-bold text-foreground">Create a new password</h2>
                <p className="mt-1 text-sm text-muted-foreground">Choose a password with at least 6 characters.</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="new-password">New password</Label>
                <Input
                  id="new-password"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className="rounded-xl"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm new password</Label>
                <Input
                  id="confirm-password"
                  type="password"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                  minLength={6}
                  autoComplete="new-password"
                  className="rounded-xl"
                />
              </div>
              <Button type="submit" className="w-full rounded-xl h-12 text-base font-bold" disabled={submitting}>
                {submitting ? (
                  <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity }}>
                    <Sparkles className="w-5 h-5" />
                  </motion.div>
                ) : 'Save new password'}
              </Button>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default ResetPassword;