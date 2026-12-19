import { describe, it, expect } from 'vitest';
import {
  evaluatePowerTicket,
  checkRuleFreshness,
  POWER_TICKET_RULES,
} from '../src/v2-compliance-v2.js';

describe('dsh-power-ticket-check v2 compliance module', () => {
  it('passes valid electrical work ticket with distinct roles and safety checks', () => {
    const res = evaluatePowerTicket(
      {
        ticketNo: 'GZ-2026-1201',
        issuerName: '张签发',
        leaderName: '李负责',
        licensorName: '王许可',
        powerOffVerified: true,
        groundingVerified: true,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(true);
    expect(res.findings).toHaveLength(0);
  });

  it('flags role overlap and missing grounding verification', () => {
    const res = evaluatePowerTicket(
      {
        ticketNo: 'GZ-2026-1202',
        issuerName: '张签发',
        leaderName: '张签发',
        licensorName: '王许可',
        powerOffVerified: true,
        groundingVerified: false,
      },
      { now: new Date('2026-12-19T00:00:00Z') }
    );
    expect(res.passed).toBe(false);
    expect(res.findings.some((f) => f.ruleId === 'PTC-001')).toBe(true);
    expect(res.findings.some((f) => f.ruleId === 'PTC-002')).toBe(true);
  });

  it('flags stale high-volatility safety rules beyond 90 days', () => {
    const warnings = checkRuleFreshness(POWER_TICKET_RULES, new Date('2027-04-01T00:00:00Z'));
    expect(warnings.length).toBeGreaterThan(0);
    expect(warnings[0]).toContain('90');
  });
});
