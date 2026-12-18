-- _helpers.applescript
-- Shared helpers for the keynote skill scripts.
-- Loaded by each script via:
--   set helpers to load script POSIX file ((do shell script "dirname " & quoted form of (POSIX path of (path to me))) & "/_helpers.applescript")
--
-- Exported handlers:
--   resolvePath(p)        — turn a relative or absolute path into a fully-resolved absolute path
--   parseCloseFlag(argv)  — true if argv contains "--close"
--   parseSlideSpec(argv)  — slide numbers from "--slides <spec>" (e.g. "19" or "3,5-7"); {} means all
--   saveIfOpen(filePath)  — if Keynote has the deck open, save it (commits user's unsaved edits)
--   backupDeck(filePath)  — copy the deck to <deck-dir>/.keynote-skill/backups/<name>.<timestamp>.key

on resolvePath(p)
	return do shell script "cd \"$(dirname " & quoted form of p & ")\" && echo \"$(pwd)/$(basename " & quoted form of p & ")\""
end resolvePath

on parseCloseFlag(argv)
	repeat with a in argv
		if (contents of a) is "--close" then return true
	end repeat
	return false
end parseCloseFlag

on parseSlideSpec(argv)
	set n to count of argv
	repeat with i from 1 to n - 1
		if (item i of argv as text) is "--slides" then
			set spec to item (i + 1) of argv as text
			set raw to do shell script "echo " & quoted form of spec & " | tr ',' '\\n' | while read s; do case \"$s\" in *-*) seq ${s%-*} ${s#*-};; *) echo \"$s\";; esac; done | sort -n | uniq"
			set out to {}
			repeat with p in paragraphs of raw
				if (contents of p) is not "" then set end of out to (contents of p) as integer
			end repeat
			return out
		end if
	end repeat
	return {}
end parseSlideSpec

on saveIfOpen(filePath)
	tell application "Keynote"
		if not running then return
		repeat with d in documents
			try
				if (POSIX path of (file of d as alias)) is filePath then
					save d
					return
				end if
			end try
		end repeat
	end tell
end saveIfOpen

on docForPath(filePath)
	-- Return the Keynote document for filePath, opening it if it isn't already.
	-- Resolve by matching each document's own file path — never `front document`.
	-- When a different deck is already open, `open` does not reliably bring the
	-- target to the front, so `front document` silently returns the wrong deck.
	tell application "Keynote"
		repeat with d in documents
			try
				if (POSIX path of (file of d as alias)) is filePath then return document id (id of d)
			end try
		end repeat
		open (POSIX file filePath)
		repeat with d in documents
			try
				if (POSIX path of (file of d as alias)) is filePath then return document id (id of d)
			end try
		end repeat
	end tell
	error "Could not resolve an open Keynote document for: " & filePath
end docForPath

on backupDeck(filePath)
	-- Copy the deck to .keynote-skill/backups/<name>.<timestamp>.key, then
	-- prune older timestamped backups for this deck so only the 3 most recent
	-- remain. Named backups (<name>.pre-x-<timestamp>.key) are never pruned.
	do shell script "
deckPath=" & quoted form of filePath & "
deckDir=$(dirname \"$deckPath\")
deckName=$(basename \"$deckPath\" .key)
backupDir=\"$deckDir/.keynote-skill/backups\"
mkdir -p \"$backupDir\"
ts=$(date +%Y%m%d-%H%M%S)
if [ -e \"$deckPath\" ]; then
  cp -R \"$deckPath\" \"$backupDir/${deckName}.${ts}.key\"
  cd \"$backupDir\" && ls -1td \"${deckName}\".[0-9]*-[0-9]*.key 2>/dev/null | tail -n +4 | while read f; do rm -rf \"$f\"; done
fi
"
end backupDeck
