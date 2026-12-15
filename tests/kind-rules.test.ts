import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial } from '../src/parse.ts'
import { runCheck } from '../src/check.ts'

const pack = loadRuleset(readFileSync(new URL('../rules/power-ticket-check.yaml', import.meta.url), 'utf8'))
const ruleset = {
  ...pack,
  rules: pack.rules.map((rule) =>
    rule.id === 'PT-002'
      ? { ...rule, params: { ...rule.params, ticketKinds: ['电气第一种工作票'] } }
      : rule,
  ),
}
const options = { plugin: 'dsh-power-ticket-check', checkedAt: '2026-12-14T00:00:00.000Z', disabledRules: [], onlyRules: ['PT-002'] }
function issues(material: unknown) {
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), ruleset, options).issues.filter(
    (issue) => issue.ruleId === 'PT-002',
  )
}

describe('PT-002 kindRules keyword conflict', () => {
  it('reports a ticket whose task clearly matches another ticket kind', () => {
    const found = issues({ 工作票种类: '电气第一种工作票', 工作任务: '带电作业，不停电处理缺陷' })
    expect(found).toHaveLength(1)
    expect(found[0]?.found).toContain('带电作业')
    expect(found[0]?.found).toContain('不停电')
  })
  it('matches a short ticket-kind name against the longer kindRules name', () => {
    expect(issues({ 工作票种类: '第一种工作票', 工作任务: '带电作业，不停电' })).toHaveLength(1)
  })
  it('accepts a ticket whose task matches its own kind keywords', () => {
    expect(issues({ 工作票种类: '电气第一种工作票', 工作任务: '高压设备全部停电检修' })).toHaveLength(0)
  })
  it('does not report when the task matches both its own and another kind', () => {
    expect(issues({ 工作票种类: '电气第一种工作票', 工作任务: '高压设备全部停电，附近带电设备外壳保持安全距离' })).toHaveLength(0)
  })
  it('does not report when no ticketKinds list is configured', () => {
    const report = runCheck(parseMaterial(JSON.stringify({ 工作票种类: '电气第一种工作票', 工作任务: '带电作业' }), 'inline'), pack, options)
    expect(report.issues.filter((issue) => issue.ruleId === 'PT-002')).toHaveLength(0)
    expect(report.skipped.some((entry) => entry.rule === 'PT-002')).toBe(true)
  })
})
