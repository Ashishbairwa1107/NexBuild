export interface IdeaValidationInput {
  projectName: string;
  ideaDescription: string;
  problemStatement: string;
  targetDomain: string;
  targetAudience: string;
  geographicTarget: 'Local' | 'National' | 'Global';
  expectedBudget: string;
  availableTime: string;
  existingSolutions: string;
  additionalInfo: string;
}

export interface CompetitorItem {
  name: string;
  description: string;
  mainFunctionality: string;
  strengths: string[];
  weaknesses: string[];
  positioning: string;
  differentiation: string;
  verificationStatus: 'user_provided' | 'preliminary_ai' | 'verified';
}

export interface MissingRequirementItem {
  title: string;
  category: string;
  explanation: string;
  importance: 'Critical' | 'High' | 'Medium' | 'Low';
  whyItMatters: string;
  recommendedImplementation: string;
}

export interface IdeaValidationRecord {
  _id: string;
  projectName: string;
  ideaDescription: string;
  problemStatement: string;
  targetDomain: string;
  inputs: {
    targetAudience: string;
    geographicTarget: 'Local' | 'National' | 'Global';
    expectedBudget: string;
    availableTime: string;
    existingSolutions: string;
    additionalInfo: string;
  };
  scores: {
    problemClarity: number;
    technicalFeasibility: number;
    uniqueness: number;
    marketPotential: number;
    developmentReadiness: number;
    overall: number;
    interpretation: string;
    weights: {
      problemClarity: number;
      technicalFeasibility: number;
      uniqueness: number;
      marketPotential: number;
      developmentReadiness: number;
    };
    explanations: Record<string, string>;
    strengths: string[];
    weaknesses: string[];
  };
  recommendation: {
    decision:
      | 'Build the MVP'
      | 'Refine the idea first'
      | 'Conduct more market research'
      | 'Reconsider the technical approach';
    rationale: string;
    disclaimer?: string;
  };
  analysis: {
    executiveSummary: string;
    problemValidation: {
      clarityScore: number;
      problemSolved: string;
      isRealAndRelevant: string;
      whoExperiencesIt: string;
      severity: string;
      frequency: string;
      unsolvedImpact: string;
      realWorldUseCases: string[];
      summary: string;
      evidenceDisclaimer: string;
    };
    targetAudience: {
      primaryUsers: string[];
      secondaryUsers: string[];
      potentialCustomers: string[];
      characteristics: string;
      painPoints: string[];
      expectedBenefits: string[];
      adoptionBarriers: string[];
    };
    competitorDisclaimer: string;
    unansweredQuestions: string[];
    technicalFeasibility: {
      score: number;
      complexity: string;
      requiredTechnologies: string[];
      hardwareOrSoftware: string;
      aiMlDependency: string;
      infrastructureRequirements: string;
      developmentDifficulty: string;
      risks: string[];
      scalabilityChallenges: string[];
      scoreRationale: string;
    };
    uniquenessAnalysis: {
      score: number;
      whatMakesItDifferent: string;
      newApproach: string;
      improvesExisting: string;
      innovativeFeatures: string[];
      genericRisk: string;
      competitiveAdvantage: string;
      disclaimer: string;
    };
    businessFeasibility: {
      estimatedEffort: string;
      approximateCost: string;
      monetizationModels: string[];
      operationalChallenges: string[];
      adoptionBarriers: string[];
      mvpFeasibility: string;
      longTermScalability: string;
      assumptions: string[];
    };
    riskAssessment: Array<{
      area: string;
      risk: string;
      severity: string;
      mitigation: string;
    }>;
  };
  competitors: CompetitorItem[];
  missingRequirements: MissingRequirementItem[];
  actionableRecommendations: {
    topImprovements: Array<{ title: string; detail: string; impact: string }>;
    mvpFeatures: {
      mustHave: string[];
      shouldHave: string[];
      future: string[];
    };
    roadmap: Array<{
      phase: string;
      title: string;
      duration: string;
      tasks: string[];
    }>;
  };
  isSaved: boolean;
  generationMode: 'ai' | 'template';
  aiProvider: string;
  validationWarnings?: string[];
  createdAt: string;
  updatedAt: string;
}

export const TARGET_DOMAIN_OPTIONS = [
  'Web Development',
  'Artificial Intelligence / Machine Learning',
  'Blockchain',
  'Internet of Things',
  'Mobile Application',
  'Cybersecurity',
  'Data Science',
  'Cloud / DevOps',
  'Hardware / Embedded Systems',
  'Other',
] as const;

export const DOMAIN_SLUG_MAP: Record<string, string> = {
  'Web Development': 'web-development',
  'Artificial Intelligence / Machine Learning': 'ai-ml',
  Blockchain: 'blockchain-web3',
  'Internet of Things': 'iot',
  'Mobile Application': 'mobile-development',
  Cybersecurity: 'cybersecurity',
  'Data Science': 'data-science',
  'Cloud / DevOps': 'cloud-devops',
  'Hardware / Embedded Systems': 'hardware-embedded',
  Other: 'web-development',
};
