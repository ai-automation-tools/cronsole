# Open questions

## Open

### Should replacing `cli_user_placeholder` change the id on your existing install?

- Asked: 2026-12-27 by cronsole-roadmap
- Context: the roadmap item wants a generated owner id and a one-step migration of existing rows. Every signed token carries the old id, so migrating your install would invalidate your `CRONSOLE_TOKEN` (MCP) and signed-in sessions until you mint new ones. Options: (a) migrate existing installs and re-mint tokens once; (b) generate ids for new installs only and leave existing ones alone. Recommendation: (b).
- Answer:

## Answered
