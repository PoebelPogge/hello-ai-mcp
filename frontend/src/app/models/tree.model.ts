export interface BranchData {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  icon: string;
  tag: string;
  content?: string;
  metadata?: Record<string, unknown>;
}

export interface BackendStatus {
  online: boolean;
  message?: string;
  version?: string;
  timestamp?: string;
}
