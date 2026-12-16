import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { NeurolinkLogo } from '../components/NeurolinkLogo';

export default function Login() {
  const { user, isAuthorizedReader, signInWithGoogle, signOut } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user && isAuthorizedReader) {
      navigate('/');
    }
  }, [user, isAuthorizedReader, navigate]);

  const handleLogin = async () => {
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setError(err.message || 'Sign in failed');
    }
  };

  return (
    <div className="max-w-xl mx-auto py-6 font-sans space-y-4 text-xs">
      {/* Neurolink! Brand Header */}
      <div className="flex items-center justify-center space-x-2.5 pb-2">
        <NeurolinkLogo className="w-9 h-9 text-[#CC0000]" size={36} />
        <div className="flex items-baseline space-x-2">
          <span className="font-serif font-black text-3xl text-[#CC0000] tracking-tight leading-none">
            NEUROLINK
            <span className="inline-block transform rotate-[8deg] ml-0.5">!</span>
          </span>
          <span className="text-[10px] font-bold text-[#003399] border border-[#99B3D6] bg-[#E6ECF8] px-1.5 py-0.5 uppercase tracking-wider">
            Tech Directory &amp; Wiki
          </span>
        </div>
      </div>

      <div className="border border-[#99B3D6] bg-paper">
        <div className="bg-[#336699] text-white px-3 py-1.5 font-bold uppercase tracking-wider text-[11px]">
          Neurolink! Authorized Access &amp; Institutional Sign-In
        </div>
        <div className="p-5 space-y-4">
          <div>
            <h1 className="font-serif font-bold text-2xl text-ink mb-1">
              Sign In to Read Articles
            </h1>
            <p className="text-pencil text-[12px] leading-relaxed">
              Access to Neurolink! articles and monographs requires an authorized{' '}
              <strong className="text-ink">Institutional Email</strong> (e.g., <code className="bg-margin px-1">.edu</code>, <code className="bg-margin px-1">.ac.in</code>, university, or research lab domain).
            </p>
          </div>

          {error && (
            <div className="p-2.5 border border-[#CC0000] bg-[#FFF5F5] text-[#CC0000] text-xs">
              {error}
            </div>
          )}

          {user && !isAuthorizedReader ? (
            <div className="p-4 border-2 border-[#CC9900] bg-[#FFFFEE] space-y-2.5 text-[#111111]">
              <div className="font-bold text-[#CC0000] text-[13px]">
                Personal Email Detected ({user.email})
              </div>
              <p className="text-[12px] leading-relaxed">
                Personal Gmail / consumer accounts need to <strong>purchase an article pass</strong> to read, or if you are a student, please sign in using your <strong>institutional email</strong>.
              </p>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => signOut()}
                  className="px-3 py-1.5 bg-[#003399] text-white font-bold text-xs hover:opacity-90"
                >
                  Switch to Institutional Account
                </button>
                <Link
                  to="/donate"
                  className="px-3 py-1.5 bg-[#E4E4E4] text-[#111111] font-bold text-xs border-2 border-t-[#FFFFFF] border-l-[#FFFFFF] border-r-[#808080] border-b-[#808080]"
                >
                  Purchase Article Access
                </Link>
              </div>
            </div>
          ) : (
            <div>
              <button
                type="button"
                onClick={handleLogin}
                className="px-5 py-2 bg-[#003399] text-white font-bold text-xs hover:opacity-90 transition-opacity"
              >
                Sign in with Institutional Google Account
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Single-line Student Access Link */}
      <div className="border border-[#99B3D6] bg-[#FFF2CC] px-3 py-2 text-[12px] text-[#111111] flex items-center justify-between gap-2">
        <span>Student without an institutional email?</span>
        <Link to="/student-access" className="underline font-bold text-[#0000CC] hover:text-[#CC0000] shrink-0">
          Click here to request access &rarr;
        </Link>
      </div>
    </div>
  );
}
