import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { AppLayout } from './components/layout/AppLayout';

import { LandingPage } from './pages/LandingPage';
import { AuthPage } from './pages/AuthPage';
import { DomainExplorerPage } from './pages/DomainExplorerPage';
import { ToolDirectoryPage } from './pages/ToolDirectoryPage';
import { ToolDetailPage } from './pages/ToolDetailPage';
import { DashboardPage } from './pages/DashboardPage';
import { ProjectBuilderPage } from './pages/ProjectBuilderPage';
import { MyProjectsPage } from './pages/MyProjectsPage';
import { ProjectWorkspacePage } from './pages/ProjectWorkspacePage';
import { ProjectAnalysisPage } from './pages/ProjectAnalysisPage';
import { PromptStudioPage } from './pages/PromptStudioPage';
import { SavedPromptsPage } from './pages/SavedPromptsPage';
import { ArchitecturePage } from './pages/ArchitecturePage';
import { WorkflowBuilderPage } from './pages/WorkflowBuilderPage';
import { DocumentationPage } from './pages/DocumentationPage';
import { SettingsPage } from './pages/SettingsPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { IdeaValidationPage } from './pages/IdeaValidationPage';

export function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ToastProvider>
          <BrowserRouter>
            <Routes>
              {/* Public Pages */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="/domains" element={<DomainExplorerPage />} />
              <Route path="/tools" element={<ToolDirectoryPage />} />
              <Route path="/tools/:slug" element={<ToolDetailPage />} />

              {/* Authenticated Workspace */}
              <Route
                path="/app"
                element={
                  <ProtectedRoute>
                    <AppLayout />
                  </ProtectedRoute>
                }
              >
                <Route index element={<Navigate to="/app/dashboard" replace />} />
                <Route path="dashboard" element={<DashboardPage />} />
                <Route path="idea-validation" element={<IdeaValidationPage />} />
                <Route path="builder" element={<ProjectBuilderPage />} />
                <Route path="projects" element={<MyProjectsPage />} />
                <Route path="projects/:id" element={<ProjectWorkspacePage />} />
                <Route path="projects/:id/analysis" element={<ProjectAnalysisPage />} />
                <Route path="prompts" element={<PromptStudioPage />} />
                <Route path="saved-prompts" element={<SavedPromptsPage />} />
                <Route path="architecture" element={<ArchitecturePage />} />
                <Route path="workflows" element={<WorkflowBuilderPage />} />
                <Route path="documentation" element={<DocumentationPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route
                  path="admin"
                  element={
                    <ProtectedRoute adminOnly>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </BrowserRouter>
        </ToastProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
