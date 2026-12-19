import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import ErrorBoundary from './components/ErrorBoundary';
import Shell from './components/layout/Shell';
import { CameraStatusProvider } from './hooks/useCameraStatus';
import { QuickActionsProvider } from './hooks/useQuickActions';
import { SharedFrameProvider } from './hooks/useSharedFrame';
import Home from './pages/Home';
import NotFound from './pages/NotFound';

const Explore = lazy(() => import('./pages/Explore'));
const HumanVision = lazy(() => import('./pages/HumanVision'));
const AnimalVision = lazy(() => import('./pages/AnimalVision'));
const LiveLab = lazy(() => import('./pages/LiveLab'));
const Studio = lazy(() => import('./pages/Studio'));
const VisionQuest = lazy(() => import('./pages/VisionQuest'));
const Accessibility = lazy(() => import('./pages/Accessibility'));
const Palette = lazy(() => import('./pages/Palette'));
const Contrast = lazy(() => import('./pages/Contrast'));
const Learn = lazy(() => import('./pages/Learn'));
const Study = lazy(() => import('./pages/Study'));
const Passport = lazy(() => import('./pages/Passport'));
const Performance = lazy(() => import('./pages/Performance'));
const About = lazy(() => import('./pages/About'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Help = lazy(() => import('./pages/Help'));
const Screening = lazy(() => import('./pages/Screening'));

function Loading() {
  return (
    <p role="status" className="py-24 text-center text-muted">
      Loading…
    </p>
  );
}

/** Old V1/V2 addresses keep working. */
function Redirect({ to }: { to: string }) {
  const { search } = useLocation();
  const joiner = to.includes('?') ? '&' : '?';
  return <Navigate to={search ? `${to}${joiner}${search.slice(1)}` : to} replace />;
}

export default function App() {
  const { pathname } = useLocation();
  return (
    <CameraStatusProvider>
      <SharedFrameProvider>
        <QuickActionsProvider>
          <Shell>
            <ErrorBoundary resetKey={pathname}>
              <Suspense fallback={<Loading />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/explore" element={<Explore />} />
                  <Route path="/human-vision" element={<HumanVision />} />
                  <Route path="/animal-vision" element={<AnimalVision />} />
                  <Route path="/animal-vision/:id" element={<AnimalVision />} />
                  <Route path="/live" element={<LiveLab />} />
                  <Route path="/studio" element={<Studio />} />
                  <Route path="/vision-quest" element={<VisionQuest />} />
                  <Route path="/accessibility" element={<Accessibility />} />
                  <Route path="/palette" element={<Palette />} />
                  <Route path="/contrast" element={<Contrast />} />
                  <Route path="/learn" element={<Learn />} />
                  <Route path="/learn/study" element={<Study />} />
                  <Route path="/learn/study/:group/:id" element={<Study />} />
                  <Route path="/learn/:slug" element={<Learn />} />
                  <Route path="/passport" element={<Passport />} />
                  <Route path="/performance" element={<Performance />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/privacy" element={<Privacy />} />
                  <Route path="/help" element={<Help />} />
                  <Route path="/screening" element={<Screening />} />
                  <Route path="/simulator" element={<Redirect to="/live" />} />
                  <Route path="/scenes" element={<Redirect to="/human-vision?tab=scenes" />} />
                  <Route path="/compare" element={<Redirect to="/human-vision?tab=compare" />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </Shell>
        </QuickActionsProvider>
      </SharedFrameProvider>
    </CameraStatusProvider>
  );
}
