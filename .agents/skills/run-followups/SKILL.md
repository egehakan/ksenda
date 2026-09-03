---
name: run-followups
description: "Generate one reviewable follow-up draft per eligible contact for a specified Ksenda send date; never send."
---

# Ksenda run-followups command

Read `../../../.claude/commands/run-followups.md` completely and follow its body as the authoritative playbook.

Treat the text supplied with this skill invocation as `$ARGUMENTS`. When the playbook calls for Claude subagents or the `Agent` tool, use Codex multi-agent tools and the matching definitions in `.codex/agents/`. If a required subagent is unavailable, stop and report the error instead of writing inline. Preserve every safety, account-scoping, and stop condition.
