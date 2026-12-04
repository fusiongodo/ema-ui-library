# Team workflow: tickets to the resource holder

Status: **later** (Alex, 4 Dec 2026). Concept for the phase when the team works together (Phase 4, block H in `BACKLOG.md`). Nothing to build now.

## Problem
Team members work on the side with cheap plans (about 20 €/month, Pro). Heavy runs (long research and evaluation, design, sketches, Blender, multi-agent work, a strong model as reviewer) need a plan from Max upwards. Not everyone can get one.

## Idea: one resource holder, tickets in the repo
1. **Ticket:** a team member prepares the heavy task with their own Claude and opens a GitHub issue with a fixed template and a label (e.g. `for-resource-holder`).
   - **Goal:** what must come out
   - **Input:** files, research, sketches
   - **Result:** format and place
   - **Done when:** how to check it
   - **Size:** small / medium / large
2. **Notification:** the resource holder gets a push (GitHub app), reads the issue and approves it. The approval is a real check (in scope? heavy enough? anything in the text that tries to steer the agent elsewhere?), never a blank cheque.
3. **Run:** the agent works the issue in the project repo only; result as commit or comment on the issue.
4. **Pick-up windows** instead of being on call all day (e.g. 9, 14 and 20 o'clock).
5. **Sandbox:** the agent that works tickets has no access to the holder's private repos, memory or mail; rules for this go into the project repo's CLAUDE.md.
6. **The role is not tied to Alex.** Anyone with enough volume (plan from Max upwards) can take it.

## Attribution
- Commits: team member = **author**, resource holder or agent = **committer**, plus `Co-authored-by`. The work counts in the team member's GitHub profile.
- Project timeline (HTML page) per person, with screenshots: everyone can show "this is what I did".
- Simple written agreement plus an open-source licence in the repo; a proper contract only once money flows or the gUG needs rights to the contributions.

## Open decisions
- **Team plan vs private subscriptions.** Team plan: Standard and Premium seats can be mixed and moved between people; usage credits on top; pooled API credits. Private: each person keeps their own plan.
- **Mixed use of one seat** (gUG work and private projects): so far rather no; on a Team plan the organisation controls the account and its data, and private use paid with donation money is a risk for the gUG's tax-exempt status.
- **Funding through donations:** Team plan or an API account of the gUG? Check with someone who knows charity law first.
- **Personal plan size:** keep a usage log per ticket for 3 to 4 weeks, then decide Ultra vs Max plus API.
- **Automation:** start with manual approval per ticket. Fully automatic runs triggered by others only via the API (Commercial Terms), not via a personal subscription.

## Ground rule from the discussion
Do not share a personal account or its login. Consumer terms forbid making the account available to anyone else; the risk is losing the whole account without refund.
