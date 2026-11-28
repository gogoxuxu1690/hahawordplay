import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GraduationCap, LockKeyhole, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

const ResetPassword = () => {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [completed, setCompleted] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();
  const isRecoveryLink = new URLSearchParams(window.location.hash.slice(1)).get('type') === 'recovery';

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