export interface User {
  id: string;
  _id?: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  avatarInitials: string;
  bio?: string;
  experienceLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  preferredDomains: string[];
  preferredStack: string[];
  theme: 'dark' | 'light' | 'system';
  isActive: boolean;
  lastLoginAt?: string;
  createdAt?: string;
}

export interface TechnologyDomain {
  slug: string;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  accent: string;
  keywords: string[];
  availableTechnologies: string[];
  recommendedTools: string[];
  commonProjectTypes: string[];
  exampleUseCases: string[];
  questionnaire: Array<{
    key: string;
    label: string;
    placeholder?: string;
    type: 'text' | 'select' | 'multiselect';
    options?: string[];
  }>;
  promptLogicHints: string[];
  engineType: string;
}

export interface AITool {
  _id?: string;
  slug: string;
  name: string;
  vendor: string;
  tagline: string;
  description: string;
  category: string;
  iconLetter: string;
  accentColor: string;
  supportedTasks: string[];
  supportedTechnologies: string[];
  domains: string[];
  strengths: string[];
  limitations: string[];
  pricingInfo: {
    model: string;
    summary: string;
    hasFreeTier: boolean;
  };
  officialWebsite: string;
  recommendedUseCases: string[];
  promptCompatibility: {
    supported: boolean;
    templateSlug: string;
    notes: string;
  };
  bestForRoles: string[];
  featured: boolean;
  verifiedNote: string;
  isFavorite?: boolean;
}

export interface ProjectStage {
  key: string;
  label: string;
  status: 'pending' | 'in_progress' | 'completed';
  updatedAt?: string;
}

export interface ProjectNote {
  _id: string;
  title: string;
  content: string;
  tag: string;
  createdAt: string;
}

export interface ProjectAttachment {
  _id: string;
  originalName: string;
  filename: string;
  mimeType: string;
  size: number;
  uploadedAt: string;
}

export interface AssistantMessage {
  _id?: string;
  role: 'user' | 'assistant';
  content: string;
  source: 'ai' | 'template';
  createdAt?: string;
}

export interface ProjectEstimate {
  complexity: string;
  durationRange: string;
  teamSize: string;
  requiredSkills: string[];
  hostingRequirements: string;
  aiApiUsage: string;
  infrastructureCosts: Array<{ item: string; range: string }>;
  disclaimer: string;
  assumptions: string[];
}

export interface Project {
  _id: string;
  name: string;
  description: string;
  primaryDomain: string;
  secondaryDomains: string[];
  projectType: string;
  experienceLevel: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  preferredStack: string[];
  complexity: 'low' | 'medium' | 'high' | 'enterprise';
  additionalRequirements?: string;
  questionnaireAnswers?: Record<string, string>;
  status: 'draft' | 'planning' | 'in_progress' | 'completed' | 'archived';
  clarityScore: number;
  selectedTools: string[];
  stages: ProjectStage[];
  notes: ProjectNote[];
  attachments: ProjectAttachment[];
  assistantHistory: AssistantMessage[];
  estimates?: ProjectEstimate | null;
  generationMode: 'ai' | 'template';
  createdAt: string;
  updatedAt: string;
  lastAccessedAt?: string;
}

export interface ProjectRequirement {
  _id?: string;
  projectId: string;
  overview: string;
  problemStatement: string;
  proposedSolution: string;
  objectives: string[];
  targetAudience: string[];
  coreFeatures: string[];
  technicalRequirements: string[];
  functionalRequirements: string[];
  nonFunctionalRequirements: string[];
  technologyRecommendations: Array<{
    category: string;
    primary: string;
    alternatives: string[];
    rationale: string;
  }>;
  complexityAssessment: {
    level: string;
    score: number;
    rationale: string;
    factors: string[];
  };
  missingRequirements: string[];
  potentialChallenges: string[];
  domainInsights: Record<string, Record<string, string | string[]>>;
  clarityScore: number;
  clarityBreakdown: Array<{
    criterion: string;
    score: number;
    maxScore: number;
    status: 'complete' | 'partial' | 'missing';
    note: string;
  }>;
  clarityExplanation: string;
  clarificationQuestions: Array<{
    id: string;
    question: string;
    category: string;
    importance: 'high' | 'medium' | 'low';
    answer: string;
    placeholder?: string;
  }>;
  recommendedTools: Array<{
    slug: string;
    name: string;
    category: string;
    fitLabel: string;
    reason: string;
    score: number;
  }>;
  generationMode: 'ai' | 'template';
  aiProvider: string;
}

export interface GeneratedPrompt {
  _id?: string;
  projectId?: string | { _id: string; name: string; primaryDomain: string } | null;
  title?: string;
  toolSlug: string;
  toolName: string;
  moduleScope: string;
  variant: string;
  content: string;
  qualityScore: number;
  qualityBreakdown: {
    completeness: number;
    specificity: number;
    consistency: number;
    notes: string[];
  };
  tags?: string[];
  generationMode: 'ai' | 'template';
  createdAt?: string;
  updatedAt?: string;
}

export interface DiagramData {
  title: string;
  nodes: Array<{ id: string; label: string; sub: string; col: number; row: number; tone: string }>;
  edges: Array<{ from: string; to: string; label: string }>;
  mermaid: string;
}

export interface ProjectArchitecture {
  _id?: string;
  projectId: string;
  frontendArchitecture: { framework?: string; stateStrategy?: string; highlights?: string[] };
  backendArchitecture: { runtime?: string; pattern?: string; highlights?: string[] };
  databaseArchitecture: { engine?: string; indexing?: string; highlights?: string[] };
  apiArchitecture: { style?: string; conventions?: string[] };
  authFlow: { mechanism?: string; steps?: string[] };
  externalServices: Array<{ name: string; purpose: string; optional: boolean }>;
  cloudInfrastructure: { recommendedTopology?: string; environments?: string[]; observability?: string[] };
  securityArchitecture: string[];
  diagrams: {
    system: DiagramData;
    er: DiagramData;
    apiFlow: DiagramData;
    userJourney: DiagramData;
    component: DiagramData;
  };
  folderStructure: {
    rootName: string;
    treeText: string;
    nodes: unknown[];
    rationale: string;
  };
  generationMode: 'ai' | 'template';
}

export interface WorkflowStep {
  id: string;
  order: number;
  title: string;
  description: string;
  phase: string;
  toolSlug: string;
  toolName: string;
  dependsOn: string[];
  instructions: string;
  deliverable: string;
  estimatedHours: string;
  status: 'pending' | 'in_progress' | 'completed';
}

export interface Workflow {
  _id: string;
  projectId?: string | { _id: string; name: string; primaryDomain: string } | null;
  name: string;
  description: string;
  domainSlug: string;
  steps: WorkflowStep[];
  updatedAt: string;
}

export interface ProjectDocument {
  _id: string;
  projectId: string;
  type: string;
  category: 'documentation' | 'testing';
  title: string;
  content: string;
  generationMode: 'ai' | 'template';
  updatedAt: string;
}

export interface NotificationItem {
  _id: string;
  title: string;
  message: string;
  type: string;
  link: string;
  isRead: boolean;
  createdAt: string;
}
