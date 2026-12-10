import { useCallback, useEffect, useMemo, useState } from 'react';
import { CivicIssue, OtpToastMessage, User, UserRole } from './types';
import {
  clearSession,
  getCurrentUser,
  getIssues,
  getUsers,
  subscribeToStorage,
} from './utils/storage';
import { LandingPage } from './components/LandingPage';
import { AuthModal } from './components/AuthModal';
import { OtpToastBanner } from './components/OtpToastBanner';
import { IssueDetailModal } from './components/IssueDetailModal';
import { CitizenDashboard } from './components/CitizenDashboard';
import { AuthorityDashboard } from './components/AuthorityDashboard';
import { AdminDashboard } from './components/AdminDashboard';
import { CivicChatbot } from './components/CivicChatbot';

function getRolePath(role: UserRole): string {
  if (role === 'authority') return '/authority';
  if (role === 'admin') return '/admin';
  return '/citizen';
}

function syncBrowserPath(targetPath: string) {
  try {
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
  } catch {
    // Ignore history API restrictions in sandboxed environments
  }
}

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(() => getCurrentUser());
  const [issues, setIssues] = useState<CivicIssue[]>(() => getIssues());
  const [users, setUsers] = useState<User[]>(() => getUsers());

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'signin' | 'signup'>('signin');
  const [authModalRole, setAuthModalRole] = useState<UserRole>('citizen');

  const [otpToast, setOtpToast] = useState<OtpToastMessage | null>(null);
  const [selectedIssueId, setSelectedIssueId] = useState<string | null>(null);
  const [citizenTabRequest, setCitizenTabRequest] = useState<'feed' | 'report' | 'my_reports' | 'map' | null>(null);

  const refreshAll = useCallback(() => {
    setCurrentUser(getCurrentUser());
    setIssues(getIssues());
    setUsers(getUsers());
  }, []);

  // Subscribe to storage updates across components & browser tabs
  useEffect(() => {
    const unsub = subscribeToStorage(refreshAll);
    return unsub;
  }, [refreshAll]);

  // Keep URL aligned with authenticated role (/citizen, /authority, /admin, or /)
  useEffect(() => {
    if (currentUser) {
      syncBrowserPath(getRolePath(currentUser.role));
    } else {
      syncBrowserPath('/');
    }
  }, [currentUser]);

  const selectedIssue = useMemo(
    () => (selectedIssueId ? issues.find((i) => i.id === selectedIssueId) ?? null : null),
    [issues, selectedIssueId]
  );

  const handleOpenAuth = (mode: 'signin' | 'signup', role: UserRole = 'citizen') => {
    setAuthModalMode(mode);
    setAuthModalRole(role);
    setAuthModalOpen(true);
  };

  const handleAuthSuccess = (user: User) => {
    setCurrentUser(user);
    setAuthModalOpen(false);
    setOtpToast(null);
    syncBrowserPath(getRolePath(user.role));
    refreshAll();
  };

  const handleLogout = () => {
    clearSession();
    setCurrentUser(null);
    setSelectedIssueId(null);
    syncBrowserPath('/');
  };

  const handleChatbotReport = () => {
    if (currentUser?.role === 'citizen') {
      setCitizenTabRequest('report');
    } else if (!currentUser) {
      handleOpenAuth('signup', 'citizen');
    }
  };

  const handleChatbotLiveMap = () => {
    if (!currentUser) {
      const el = document.getElementById('live-map');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else if (currentUser.role === 'citizen') {
      setCitizenTabRequest('map');
    }
  };

  return (
    <>
      <OtpToastBanner toast={otpToast} onDismiss={() => setOtpToast(null)} />

      {!currentUser ? (
        <LandingPage
          issues={issues}
          onOpenAuth={handleOpenAuth}
          onSelectIssue={(issue) => setSelectedIssueId(issue.id)}
        />
      ) : currentUser.role === 'citizen' ? (
        <CitizenDashboard
          currentUser={currentUser}
          issues={issues}
          onLogout={handleLogout}
          onSelectIssue={(issue) => setSelectedIssueId(issue.id)}
          requestedTab={citizenTabRequest}
          onTabRequestHandled={() => setCitizenTabRequest(null)}
        />
      ) : currentUser.role === 'authority' ? (
        <AuthorityDashboard
          currentUser={currentUser}
          issues={issues}
          onLogout={handleLogout}
          onSelectIssue={(issue) => setSelectedIssueId(issue.id)}
        />
      ) : (
        <AdminDashboard
          currentUser={currentUser}
          issues={issues}
          users={users}
          onLogout={handleLogout}
          onSelectIssue={(issue) => setSelectedIssueId(issue.id)}
          onPlatformReset={() => {
            setCurrentUser(null);
            setSelectedIssueId(null);
            syncBrowserPath('/');
            refreshAll();
          }}
        />
      )}

      <AuthModal
        isOpen={authModalOpen}
        initialMode={authModalMode}
        initialRole={authModalRole}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
        onShowOtpToast={(toast) => setOtpToast(toast)}
      />

      <IssueDetailModal
        issue={selectedIssue}
        currentUser={currentUser}
        onClose={() => setSelectedIssueId(null)}
        onRequireAuth={() => {
          setSelectedIssueId(null);
          handleOpenAuth('signin', 'citizen');
        }}
      />

      <CivicChatbot
        issues={issues}
        currentUser={currentUser}
        onSelectIssue={(issue) => setSelectedIssueId(issue.id)}
        onTriggerReport={handleChatbotReport}
        onTriggerSignIn={() => handleOpenAuth('signin', 'citizen')}
        onTriggerLiveMap={handleChatbotLiveMap}
      />
    </>
  );
}
