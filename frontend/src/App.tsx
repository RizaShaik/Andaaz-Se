import { useCallback, useState } from 'react';
import { BrowserRouter, Link, Route, Routes, useNavigate } from 'react-router-dom';
import { LogOut, User } from 'lucide-react';
import { TranscriptionStatusResponse } from './api/transcription';
import { SavedRecipe } from './api/recipes';
import { AudioCapture } from './components/AudioCapture';
import { CommunityRecipeDetail } from './components/CommunityRecipeDetail';
import { ExplorePage } from './components/ExplorePage';
import { GeneratedRecipeResults } from './components/GeneratedRecipeResults';
import { LandingPage } from './components/LandingPage';
import { LoginPage } from './components/LoginPage';
import { MyKitchen } from './components/MyKitchen';
import { ProcessingScreen } from './components/ProcessingScreen';
import { ProtectedRoute } from './components/ProtectedRoute';
import { PublicProfilePage } from './components/PublicProfilePage';
import { RecipeResults } from './components/RecipeResults';
import { RegisterPage } from './components/RegisterPage';
import { TranscriptResults } from './components/TranscriptResults';
import { AuthProvider, useAuth } from './context/AuthContext';
import { LanguageProvider, useLanguage } from './context/LanguageContext';
import { GAJAR_KA_HALWA_DEMO } from './data/sampleRecipe';
import { GeneratedRecipe } from './types/recipe';

type ViewState = 'landing' | 'capture' | 'processing' | 'transcript' | 'generated-recipe' | 'demo-results';

function AppShell() {
  const { user, isAuthenticated, logout } = useAuth();
  const { language, setLanguage, t } = useLanguage();
  const navigate = useNavigate();
  const [view, setView] = useState<ViewState>('landing');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [jobId, setJobId] = useState('');
  const [transcriptResult, setTranscriptResult] = useState<TranscriptionStatusResponse | null>(null);
  const [reviewedTranscript, setReviewedTranscript] = useState('');
  const [generatedRecipe, setGeneratedRecipe] = useState<GeneratedRecipe | null>(null);
  const [openedSavedRecipe, setOpenedSavedRecipe] = useState<SavedRecipe | null>(null);

  const handleUploadComplete = (newJobId: string, fileName: string) => {
    setJobId(newJobId);
    setUploadedFileName(fileName);
    setTranscriptResult(null);
    setView('processing');
  };

  const handleTranscriptionComplete = useCallback((result: TranscriptionStatusResponse) => {
    setTranscriptResult(result);
    setView('transcript');
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF6F0] text-[#3B2618]">
      {/* Top Navigation */}
      <header className="border-b border-[#3B2618]/10 bg-[#FAF6F0]/90 backdrop-blur-sm">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 sm:px-6 py-4">
          <button
            type="button"
            onClick={() => {
              setView('landing');
              navigate('/');
            }}
            className="flex items-center gap-2.5 text-left cursor-pointer"
          >
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#B85D3B] text-sm font-bold text-[#FAF6F0]">
              अ
            </span>
            <div>
              <span
                className="text-xl font-semibold tracking-tight text-[#3B2618]"
                style={{ fontFamily: 'var(--font-serif)' }}
              >
                Andaaz Se
              </span>
            </div>
          </button>

          <div className="flex items-center gap-2 sm:gap-3">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as 'en' | 'hi')}
              aria-label="Interface language"
              className="rounded-lg border border-[#3B2618]/15 bg-[#FAF6F0] px-2 py-1.5 text-xs font-medium text-[#3B2618]"
            >
              <option value="en">EN</option>
              <option value="hi">हिं</option>
            </select>

            <Link
              to="/explore"
              className="rounded-lg px-3 py-2 text-xs sm:text-sm font-medium text-[#3B2618] hover:bg-[#F2E9DC]"
            >
              {t('nav.explore')}
            </Link>
            <button
              type="button"
              onClick={() => {
                setView('capture');
                navigate('/');
              }}
              className="rounded-lg bg-[#B85D3B]/10 px-3.5 py-2 text-xs sm:text-sm font-semibold text-[#9A4A2D] hover:bg-[#B85D3B]/20 cursor-pointer"
            >
              {t('nav.preserveRecipe')}
            </button>

            {isAuthenticated && user ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/my-kitchen"
                  className="rounded-lg bg-[#F2E9DC] px-3 py-2 text-xs sm:text-sm font-medium text-[#3B2618] hover:bg-[#E8DEC9]"
                >
                  My Kitchen
                </Link>
                <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#F2E9DC] px-3 py-1.5 text-xs font-medium text-[#3B2618]">
                  <User className="h-3.5 w-3.5 text-[#B85D3B]" />
                  {user.display_name}
                </span>
                <button
                  type="button"
                  onClick={logout}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[#3B2618]/15 px-3 py-2 text-xs font-medium text-[#6E503D] hover:text-[#3B2618] cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="rounded-lg border border-[#3B2618]/15 px-3 py-2 text-xs sm:text-sm font-medium text-[#3B2618] hover:bg-[#F2E9DC]"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-[#B85D3B] px-3 py-2 text-xs sm:text-sm font-semibold text-[#FAF6F0] hover:bg-[#9A4A2D]"
                >
                  Join
                </Link>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 sm:px-6 py-8">
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/explore" element={<ExplorePage />} />
          <Route path="/recipes/:id" element={<CommunityRecipeDetail />} />
          <Route path="/u/:username" element={<PublicProfilePage />} />
          <Route
            path="/my-kitchen"
            element={
              <ProtectedRoute>
                <MyKitchen
                  onOpenRecipe={(saved) => {
                    setOpenedSavedRecipe(saved);
                    setGeneratedRecipe(saved);
                    setView('generated-recipe');
                    navigate('/');
                  }}
                  onPreserveNew={() => {
                    setOpenedSavedRecipe(null);
                    setView('capture');
                    navigate('/');
                  }}
                />
              </ProtectedRoute>
            }
          />
          <Route
            path="*"
            element={
              <>
                {view === 'landing' && (
                  <LandingPage
                    onStartPreserve={() => setView('capture')}
                    onViewDemo={() => setView('demo-results')}
                  />
                )}
        {view === 'capture' && (
          <AudioCapture
            onBack={() => setView('landing')}
            onUploadComplete={handleUploadComplete}
          />
        )}
        {view === 'processing' && (
          <ProcessingScreen
            jobId={jobId}
            fileName={uploadedFileName}
            onComplete={handleTranscriptionComplete}
            onRetry={() => setView('capture')}
          />
        )}
        {view === 'transcript' && transcriptResult && (
          <TranscriptResults
            result={transcriptResult}
            fileName={uploadedFileName}
            onBack={() => setView('landing')}
            onUploadAnother={() => setView('capture')}
            onRecipeGenerated={(recipe, reviewed) => {
              setOpenedSavedRecipe(null);
              setReviewedTranscript(reviewed ?? transcriptResult.transcript ?? '');
              setGeneratedRecipe(recipe);
              setView('generated-recipe');
            }}
          />
        )}
        {view === 'generated-recipe' && generatedRecipe && (
          <GeneratedRecipeResults
            recipe={generatedRecipe}
            onBack={() => setView('landing')}
            onBackToTranscript={
              openedSavedRecipe ? undefined : () => setView('transcript')
            }
            recordingContext={
              !openedSavedRecipe && transcriptResult
                ? {
                    jobId,
                    fileName: uploadedFileName,
                    language: transcriptResult.language || 'en-IN',
                    originalTranscript: transcriptResult.transcript || '',
                    correctedTranscript: reviewedTranscript,
                  }
                : null
            }
            initialSavedId={openedSavedRecipe?.id ?? null}
            initialStatus={openedSavedRecipe?.status ?? 'draft'}
          />
        )}
        {view === 'demo-results' && (
          <RecipeResults
            recipe={GAJAR_KA_HALWA_DEMO}
            onBack={() => setView('landing')}
          />
        )}
              </>
            }
          />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#3B2618]/10 py-6 text-center text-xs text-[#6E503D]">
        Andaaz Se — Preserving family recipes with warmth and care.
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
        <AuthProvider>
          <AppShell />
        </AuthProvider>
      </LanguageProvider>
    </BrowserRouter>
  );
}
