# Edit review: learning from Shaw's hand edits

Shaw's hand edits to Claude's drafts are the best evidence this skill has: each one is a rule he applied that the skill didn't. This loop turns a batch of them into a skill update.

## 1. Find the drafts Shaw edited
- Pull SFC rows in the window (data source and columns: notion-helper). Skip 🔴 YT Community "(repost)" rows: they're verbatim copy with nothing to learn. Link shares of his own video or blog stay in.
- A post qualifies only if Claude wrote the first draft *and* Shaw then typed into it. In `get-version-changes`, Claude's writes carry `source: mcp`; Shaw's hand edits carry no source tag. MCP as the first contributor on the body blocks means Claude drafted. Confirm with the full history on any page where that's unclear. Pages where Shaw wrote the copy, or where Claude only set properties or touched a line, drop out.
- History is served in 7-day windows. A window that starts before the page's tool history returns `unavailable`; retry from the start time the error gives.

## 2. Diff each post (one subagent per post)
Each subagent gets the page ID and returns:
- Claude's first full draft and Shaw's final text (`view-version`).
- **Only Shaw's hand edits**, each as before → after with a one-line read of why. Later Claude rewrites (MCP passes after the draft) are not Shaw's edits, even when Shaw prompted them.
- Noise to leave out: typos, curly quotes, blank-line cleanup.

## 3. Synthesize against the current skill
Group edits into patterns that recur across posts, then sort each pattern:
- **Still wrong:** the skill already has a rule and drafts still break it. Look for a line in the skill that *pushes* toward the cut text before adding emphasis; a contradicting rule is the usual cause.
- **New:** nothing in the skill covers it.
- **Already captured:** an earlier update covers it, and the draft predates that update. Don't re-flag. (The skill's version at draft time isn't recoverable, so say when this is a judgment.)
- **Subtraction candidates:** directives whose output Shaw cut.
- **Watch:** one-post patterns that contradict an existing rule. Note them; don't edit yet.

## 4. Propose through skill-updater
Lead with subtractions, then narrowing, then additions. Each item gets exact current text → proposed text and the count of posts behind it. Learnings about how Claude writes into the page (blank lines, block structure) go to sfc-helper, not here.
