---
name: prep-call
description: "Prepare a researched discovery-call pack for one company, including PDFs and optional slides, without sending or changing pipeline state."
---

# Ksenda prep-call command

Read `../../../.claude/commands/prep-call.md` completely and follow its body as the authoritative playbook.

Treat the text supplied with this skill invocation as `$ARGUMENTS`. Map `.claude/agents/` references to `.codex/agents/`. When the playbook calls for Claude subagents or the `Agent` tool, use Codex multi-agent tools and the matching Codex agent definitions. If a required subagent is unavailable, stop and report the error instead of performing that specialist work inline. Preserve every safety and stop condition.
