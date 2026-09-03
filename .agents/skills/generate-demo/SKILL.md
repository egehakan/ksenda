---
name: generate-demo
description: "Build and publish a live interactive demo for a booked Ksenda discovery call without changing pipeline state or sending messages."
---

# Ksenda generate-demo command

Read `../../../.claude/commands/generate-demo.md` completely and follow its body as the authoritative playbook.

Treat the text supplied with this skill invocation as `$ARGUMENTS`. When the playbook calls for Claude subagents or the `Agent` tool, use Codex multi-agent tools and the matching definitions in `.codex/agents/`. If a required subagent is unavailable, stop and report the error instead of performing that specialist work inline. Preserve every safety and stop condition.
