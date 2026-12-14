/**
 * REST API contract (DTOs) of the FRL evaluation module.
 *
 * Single source of truth for request/response shapes. It is consumed by the
 * feature API modules (client side) and by the mock backend (server side), so
 * both ends of the wire stay in sync at compile time. In the full system the
 * server side is the Python/PyTorch module driving SUMO through TraCI.
 */

export type ID = string;
/** ISO-8601 date-time string. */
export type ISODate = string;

// ---------- Users & auth ----------
export type UserRole = 'admin' | 'researcher' | 'viewer';

export interface User {
  id: ID;
  name: string;
  email: string;
  title: string;
  role: UserRole;
  avatarColor: string;
  active: boolean;
  createdAt: ISODate;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export type ProfileUpdateRequest = Partial<Pick<User, 'name' | 'title' | 'avatarColor'>>;

// ---------- Scenarios (SUMO networks) ----------
export interface Scenario {
  id: ID;
  name: string;
  description: string;
  /** synthetic = debugging grid, city = fragment of the open Bologna scenario. */
  network: 'synthetic' | 'city';
  intersections: number;
  enabled: boolean;
}

// ---------- Experiments & runs ----------
/** Compared control strategies (same observations and actions for all of them). */
export type Method = 'fixed_time' | 'independent_dqn' | 'frl_fedavg';
/** Traffic demand pattern: uniform load, peak demand, or direction-dependent (heterogeneous) flows. */
export type FlowPattern = 'uniform' | 'peak' | 'directional';

export interface ExperimentConfig {
  scenarioId: ID;
  method: Method;
  flowPattern: FlowPattern;
  /** Episodes between FedAvg aggregation rounds (FRL only). */
  aggregationInterval: number;
  episodes: number;
  /** Number of independent runs (random seeds); the protocol requires at least 5. */
  seeds: number;
}

export type ExperimentStatus = 'draft' | 'running' | 'completed' | 'failed';

export interface Experiment {
  id: ID;
  name: string;
  description: string;
  config: ExperimentConfig;
  status: ExperimentStatus;
  createdBy: string;
  createdAt: ISODate;
  runCount: number;
  completedRuns: number;
  failedRuns: number;
}

export interface CreateExperimentRequest {
  name: string;
  description: string;
  config: ExperimentConfig;
}

export type RunStatus = 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';

export interface RunMetrics {
  /** Mean accumulated waiting time per vehicle, seconds. */
  avgWaitingTime: number;
  /** Mean queue length, vehicles. */
  avgQueueLength: number;
  /** Completed trips per hour. */
  throughput: number;
  unfinishedTrips: number;
  /** Volume of model updates exchanged with the aggregation server, MB. */
  commVolumeMb: number;
  trainingTimeMin: number;
}

export interface Run {
  id: ID;
  experimentId: ID;
  seed: number;
  status: RunStatus;
  /** 0..1 */
  progress: number;
  startedAt: ISODate | null;
  finishedAt: ISODate | null;
  metrics: RunMetrics | null;
  /** Mean queue length per training-episode bucket (learning curve). */
  learningCurve: number[];
  error: string | null;
}

export type CheckCategory = 'input_data' | 'update_exchange' | 'action_validity' | 'metrics';
export type CheckStatus = 'passed' | 'warning' | 'failed' | 'pending' | 'skipped';

/** Automated validation check of the experiment pipeline. */
export interface ValidationCheck {
  id: ID;
  category: CheckCategory;
  name: string;
  status: CheckStatus;
  details: string;
}

// ---------- Analytics ----------
export interface MethodSummary {
  method: Method;
  runs: number;
  meanWaitingTime: number;
  /** Half-width of the 95% confidence interval (Student t). */
  ci95: number;
  meanQueueLength: number;
  meanThroughput: number;
  meanCommVolumeMb: number;
}

export interface AnalyticsKpis {
  experiments: number;
  completedRuns: number;
  activeRuns: number;
  /** Relative waiting-time reduction of FRL vs fixed-time (0..1), null if not enough data. */
  frlVsFixed: number | null;
  /** Relative waiting-time reduction of FRL vs independent DQN. */
  frlVsIndependent: number | null;
  /** Share of validation checks that passed (0..1). */
  validationPassRate: number;
}

export interface AnalyticsFilter {
  scenarioId: ID | 'all';
  flowPattern: FlowPattern | 'all';
}

export interface AnalyticsSummary {
  filter: AnalyticsFilter;
  generatedAt: ISODate;
  kpis: AnalyticsKpis;
  methods: MethodSummary[];
  learningCurves: Array<{ method: Method; values: number[] }>;
  aggregationSweep: Array<{ interval: number; meanWaitingTime: number; meanCommVolumeMb: number; runs: number }>;
}

// ---------- Notifications ----------
export type NotificationKind = 'info' | 'success' | 'warning';

export interface AppNotification {
  id: ID;
  kind: NotificationKind;
  title: string;
  message: string;
  createdAt: ISODate;
  read: boolean;
  link?: string;
}

// ---------- Administration ----------
export interface AdminUserUpdate {
  role?: UserRole;
  active?: boolean;
}

export interface ScenarioUpdate {
  enabled: boolean;
}

export interface AuditEntry {
  id: ID;
  at: ISODate;
  actor: string;
  action: string;
  target: string;
}

export interface SystemStats {
  users: number;
  activeUsers: number;
  experiments: number;
  runs: number;
  storageMb: number;
}

// ---------- Errors ----------
export interface ApiErrorBody {
  message: string;
}
