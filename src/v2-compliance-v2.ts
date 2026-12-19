export type FindingSource = 'deterministic_rule' | 'semantic_llm';
export type RuleSeverity = 'error' | 'warning' | 'info';
export type VolatilityLevel = 'high' | 'medium' | 'low';

export interface ComplianceRuleMeta {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  volatility: VolatilityLevel;
  effectiveDate: string;
  reviewedAt: string;
}

export interface ComplianceFinding {
  ruleId: string;
  title: string;
  severity: RuleSeverity;
  source: FindingSource;
  message: string;
  field?: string;
}

export interface PowerTicketPayload {
  ticketNo?: string;
  issuerName?: string;
  leaderName?: string;
  licensorName?: string;
  powerOffVerified?: boolean;
  groundingVerified?: boolean;
  plannedEndAt?: string;
}

export interface ComplianceEvaluationResult {
  plugin: 'dsh-power-ticket-check';
  schemaVersion: 'compliance-result/v2';
  evaluatedAt: string;
  offlineOnly: boolean;
  passed: boolean;
  freshnessWarnings: string[];
  findings: ComplianceFinding[];
  disclaimer: string;
}

const VOLATILITY_DAYS: Record<VolatilityLevel, number> = {
  high: 90,
  medium: 180,
  low: 365,
};

export const POWER_TICKET_RULES: readonly ComplianceRuleMeta[] = [
  {
    ruleId: 'PTC-001',
    title: '电力工作票三种人岗位分离校验',
    severity: 'error',
    volatility: 'high',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-20',
  },
  {
    ruleId: 'PTC-002',
    title: '停电验电与装设接地线安全措施校验',
    severity: 'error',
    volatility: 'high',
    effectiveDate: '2026-01-01',
    reviewedAt: '2026-11-20',
  },
] as const;

export function checkRuleFreshness(
  rules: readonly ComplianceRuleMeta[],
  referenceDate: Date = new Date()
): string[] {
  const warnings: string[] = [];
  const refMs = referenceDate.getTime();
  for (const rule of rules) {
    const reviewedMs = Date.parse(rule.reviewedAt);
    if (Number.isNaN(reviewedMs)) {
      warnings.push(`${rule.ruleId}: 无法解析复核日期 ${rule.reviewedAt}`);
      continue;
    }
    const ageDays = Math.floor((refMs - reviewedMs) / 86_400_000);
    const maxDays = VOLATILITY_DAYS[rule.volatility];
    if (ageDays > maxDays) {
      warnings.push(`${rule.ruleId}: 规则已超过 ${maxDays} 天复核周期（已过 ${ageDays} 天）`);
    }
  }
  return warnings;
}

export function evaluatePowerTicket(
  payload: PowerTicketPayload,
  options?: { now?: Date; semanticFindings?: readonly Omit<ComplianceFinding, 'source'>[] }
): ComplianceEvaluationResult {
  const now = options?.now ?? new Date();
  const findings: ComplianceFinding[] = [];

  if (!payload.issuerName || !payload.leaderName || !payload.licensorName) {
    findings.push({
      ruleId: 'PTC-001',
      title: '电力工作票三种人岗位分离校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'roles',
      message: '工作票签发人、工作负责人或工作许可人信息不完整。',
    });
  } else if (
    payload.issuerName === payload.leaderName ||
    payload.issuerName === payload.licensorName ||
    payload.leaderName === payload.licensorName
  ) {
    findings.push({
      ruleId: 'PTC-001',
      title: '电力工作票三种人岗位分离校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'roles',
      message: '工作票签发人、工作负责人与工作许可人不得互相兼任。',
    });
  }

  if (!payload.powerOffVerified || !payload.groundingVerified) {
    findings.push({
      ruleId: 'PTC-002',
      title: '停电验电与装设接地线安全措施校验',
      severity: 'error',
      source: 'deterministic_rule',
      field: 'safetyMeasures',
      message: '未完成停电验电或接地线装设确认，严禁开工。',
    });
  }

  if (options?.semanticFindings) {
    for (const sf of options.semanticFindings) {
      findings.push({
        ruleId: sf.ruleId,
        title: sf.title,
        severity: sf.severity,
        source: 'semantic_llm',
        message: sf.message,
        ...(sf.field !== undefined ? { field: sf.field } : {}),
      });
    }
  }

  return {
    plugin: 'dsh-power-ticket-check',
    schemaVersion: 'compliance-result/v2',
    evaluatedAt: now.toISOString(),
    offlineOnly: false,
    passed: !findings.some((f) => f.severity === 'error'),
    freshnessWarnings: checkRuleFreshness(POWER_TICKET_RULES, now),
    findings,
    disclaimer: '本结果仅为电力两票形式预检参考，现场作业须严格遵守安规及运行值班许可。',
  };
}
