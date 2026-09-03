---
name: run-today-automation
description: "Run a Ksenda account's daily cold-outreach pipeline to a target number of fully persisted reviewable drafts; never send."
---

# Ksenda run-today-automation command

Read `../../../.claude/commands/run-today-automation.md` completely and follow its body as the authoritative playbook.

Treat the text supplied with this skill invocation as `$ARGUMENTS`. Map `.claude/agents/` references to `.codex/agents/` and `.claude/profesyonel_turkce_rehberi.md` to `.codex/profesyonel_turkce_rehberi.md`. When the playbook calls for Claude subagents or the `Agent` tool, use Codex multi-agent tools and the matching Codex agent definitions. If a required subagent is unavailable, stop and report the error instead of performing research, writing, or verification inline. Preserve every safety, account-scoping, cap-target, and stop condition.
