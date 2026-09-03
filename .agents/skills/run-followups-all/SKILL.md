---
name: run-followups-all
description: "Run Ksenda's cross-account follow-up cadence, optionally approving and sending under the source playbook's explicit transmission rules."
---

# Ksenda run-followups-all command

Read `../../../.claude/commands/run-followups-all.md` completely and follow its body as the authoritative playbook.

Treat the text supplied with this skill invocation as `$ARGUMENTS`. When the playbook calls for Claude subagents or the `Agent` tool, use Codex multi-agent tools and the matching definitions in `.codex/agents/`. If a required subagent is unavailable, stop and report the error instead of performing that specialist work inline. Preserve every safety, account-scoping, send-cap, confirmation, and stop condition.
