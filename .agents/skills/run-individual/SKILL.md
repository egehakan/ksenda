---
name: run-individual
description: "Run the Ksenda outreach pipeline for one named company or person and persist a reviewable draft without sending."
---

# Ksenda run-individual command

Read `../../../.claude/commands/run-individual.md` completely and follow its body as the authoritative playbook.

Treat the text supplied with this skill invocation as `$ARGUMENTS`. Map `.claude/agents/` references to `.codex/agents/`. When the playbook calls for Claude subagents or the `Agent` tool, use Codex multi-agent tools and the matching Codex agent definitions. If a required subagent is unavailable, stop and report the error instead of performing specialist work inline. Preserve every safety and stop condition.
