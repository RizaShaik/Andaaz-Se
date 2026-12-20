import { FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [bio, setBio] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await register({
        username,
        email,
        display_name: displayName,
        password,
        bio: bio.trim() || undefined,
      });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-md py-8">
      <div className="rounded-2xl border border-[#3B2618]/10 bg-[#F2E9DC]/70 p-6 sm:p-8 space-y-6">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#B85D3B]">
            Join the Community
          </p>
          <h1
            className="text-3xl font-semibold text-[#3B2618]"
            style={{ fontFamily: 'var(--font-serif)' }}
          >
            Create your kitchen
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#3B2618]">
              Username
            </label>
            <input
              type="text"
              required
              minLength={3}
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="e.g. dadi_kitchen"
              className="w-full rounded-xl border border-[#3B2618]/20 bg-[#FAF6F0] px-4 py-2.5 text-sm text-[#3B2618] focus:border-[#B85D3B] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#3B2618]">
              Display Name
            </label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="e.g. Dadi's Kitchen"
              className="w-full rounded-xl border border-[#3B2618]/20 bg-[#FAF6F0] px-4 py-2.5 text-sm text-[#3B2618] focus:border-[#B85D3B] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#3B2618]">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-[#3B2618]/20 bg-[#FAF6F0] px-4 py-2.5 text-sm text-[#3B2618] focus:border-[#B85D3B] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#3B2618]">
              Password
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              className="w-full rounded-xl border border-[#3B2618]/20 bg-[#FAF6F0] px-4 py-2.5 text-sm text-[#3B2618] focus:border-[#B85D3B] focus:outline-none"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-[#3B2618]">
              Bio <span className="text-xs font-normal text-[#6E503D]">(optional)</span>
            </label>
            <textarea
              rows={2}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="Tell us about your family's cooking traditions..."
              className="w-full rounded-xl border border-[#3B2618]/20 bg-[#FAF6F0] px-4 py-2.5 text-sm text-[#3B2618] focus:border-[#B85D3B] focus:outline-none"
            />
          </div>

          {error && (
            <div className="rounded-xl border border-[#B85D3B]/40 bg-[#B85D3B]/10 px-4 py-3 text-sm text-[#9A4A2D]">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#B85D3B] px-6 py-3 text-sm font-semibold text-[#FAF6F0] hover:bg-[#9A4A2D] cursor-pointer disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating account…
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Create Account
              </>
            )}
          </button>
        </form>

        <p className="text-center text-sm text-[#6E503D]">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#B85D3B] hover:text-[#9A4A2D]">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
