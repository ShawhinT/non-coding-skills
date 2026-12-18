-- export-images.applescript
-- Usage: osascript export-images.applescript "/path/to/file.key" "/path/to/output-dir" [--all-stages] [--slides <spec>] [--close]
-- Exports all slides as PNG images. --all-stages emits one PNG per build stage
-- (each animation step), e.g. to rebuild a slide track synced to a talk recording.
-- --slides <spec> ("19" or "3,5-7") exports only those slides: the others are
-- skipped for the export, then every slide's own skipped flag is restored.
-- Output files are numbered in export order, not by slide number.
-- Exports get 900s: the default 120s AppleEvent limit errors (-1712) on large decks.

on run argv
	if (count of argv) < 2 then
		error "Usage: osascript export-images.applescript <keynote-file-path> <output-directory> [--all-stages] [--slides <spec>] [--close]"
	end if

	set helpers to load script (POSIX file ((do shell script "dirname " & quoted form of (POSIX path of (path to me))) & "/_helpers.scpt"))

	set filePath to helpers's resolvePath(item 1 of argv)
	set outputDir to item 2 of argv
	set closeAfter to helpers's parseCloseFlag(argv)
	set allStages to (argv contains "--all-stages")
	set wanted to helpers's parseSlideSpec(argv)
	helpers's saveIfOpen(filePath)

	do shell script "mkdir -p " & quoted form of outputDir

	-- Sidecar holding the deck's true skipped flags while a --slides export has
	-- them toggled, so a run that dies mid-export can be undone by the next run.
	set sidecarDir to (do shell script "dirname " & quoted form of filePath) & "/.keynote-skill"
	set sidecar to sidecarDir & "/skipped-" & (do shell script "basename " & quoted form of filePath & " .key") & ".txt"

	set fileRef to POSIX file filePath
	set outputFolder to POSIX file outputDir

	tell application "Keynote"
		set wasRunning to running

		set theDocument to helpers's docForPath(filePath)
		set docName to name of theDocument

		set slideCount to count of slides of theDocument

		-- A run that died mid-export (killed, interrupted, timed out) leaves the
		-- deck with most slides skipped. Its sidecar holds the true flags.
		set recoveryNote to ""
		set saved to do shell script "cat " & quoted form of sidecar & " 2>/dev/null || true"
		if saved is not "" then
			if (length of saved) = slideCount then
				repeat with i from 1 to slideCount
					set skipped of slide i of theDocument to (character i of saved is "1")
				end repeat
				save theDocument
				do shell script "rm -f " & quoted form of sidecar
				set recoveryNote to "WARNING: a previous export died before restoring skipped flags; restored them from " & sidecar & linefeed
			else
				do shell script "mv " & quoted form of sidecar & " " & quoted form of (sidecar & ".stale")
				set recoveryNote to "WARNING: found skipped-flag sidecar from a dead export, but the slide count changed (" & (length of saved) & " saved vs " & slideCount & " now). Not applied; moved to " & sidecar & ".stale. Check skipped of every slide." & linefeed
			end if
		end if

		if wanted is {} then
			with timeout of 900 seconds
				export theDocument to file outputFolder as slide images with properties {image format:PNG, skipped slides:false, all stages:allStages}
			end timeout
		else
			set origSkipped to skipped of every slide of theDocument
			set flagStr to ""
			repeat with f in origSkipped
				if contents of f then
					set flagStr to flagStr & "1"
				else
					set flagStr to flagStr & "0"
				end if
			end repeat
			do shell script "mkdir -p " & quoted form of sidecarDir & " && printf %s " & quoted form of flagStr & " > " & quoted form of sidecar
			try
				repeat with i from 1 to slideCount
					set skipped of slide i of theDocument to not (wanted contains i)
				end repeat
				with timeout of 900 seconds
					export theDocument to file outputFolder as slide images with properties {image format:PNG, skipped slides:false, all stages:allStages}
				end timeout
			on error errMsg number errNum
				repeat with i from 1 to slideCount
					set skipped of slide i of theDocument to item i of origSkipped
				end repeat
				save theDocument
				do shell script "rm -f " & quoted form of sidecar
				error errMsg number errNum
			end try
			repeat with i from 1 to slideCount
				set skipped of slide i of theDocument to item i of origSkipped
			end repeat
			save theDocument
			do shell script "rm -f " & quoted form of sidecar
			set slideCount to count of wanted
		end if

		if closeAfter then
			close theDocument saving no
			if not wasRunning then quit
		end if
	end tell

	set fileList to do shell script "ls -1 " & quoted form of outputDir & "/*.png 2>/dev/null || echo '(no files found)'"

	return recoveryNote & "Exported " & slideCount & " slides from " & docName & " to " & outputDir & linefeed & fileList
end run
