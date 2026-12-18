-- extract-text.applescript
-- Usage: osascript extract-text.applescript "/path/to/file.key" [--positions] [--slides <spec>] [--close]
-- Extracts slide text and presenter notes from a Keynote file.
-- --positions also prints each text item's {x, y}, width, height, and
-- [font size], so you can match the layout and text style of an existing deck
-- when adding or restyling elements.
-- Text inside groups is listed after the slide's own text items, prefixed
-- with its group path ([g4], [g4.g1]) so it can be addressed as
-- `text item N of group 4 of slide S`.

on run argv
	if (count of argv) < 1 then
		error "Usage: osascript extract-text.applescript <keynote-file-path> [--positions] [--slides <spec>] [--close]"
	end if

	set helpers to load script (POSIX file ((do shell script "dirname " & quoted form of (POSIX path of (path to me))) & "/_helpers.scpt"))

	set filePath to helpers's resolvePath(item 1 of argv)
	set closeAfter to helpers's parseCloseFlag(argv)
	set showPos to false
	repeat with a in argv
		if (contents of a) is "--positions" then set showPos to true
	end repeat
	set wanted to helpers's parseSlideSpec(argv)
	helpers's saveIfOpen(filePath)

	set fileRef to POSIX file filePath
	set output to ""

	tell application "Keynote"
		set wasRunning to running

		set theDocument to helpers's docForPath(filePath)
		set docName to name of theDocument
		set output to output & "=== " & docName & " ===" & linefeed & linefeed

		set slideCount to count of slides of theDocument

		repeat with i from 1 to slideCount
			if wanted is {} or wanted contains i then
			set theSlide to slide i of theDocument
			set output to output & "--- Slide " & i & " of " & slideCount & " ---" & linefeed

			if skipped of theSlide then
				set output to output & "(skipped)" & linefeed & linefeed
			else
				set textItems to every text item of theSlide
				set itemIndex to 0
				repeat with ti in textItems
					set itemIndex to itemIndex + 1
					set textContent to object text of ti
					-- With --positions, list empty boxes too (e.g. one Shaw left to fill),
					-- skipping the zero-size placeholder most slides carry.
					set isEmptyBox to false
					if textContent is "" and showPos then
						try
							if (width of ti) > 0 then set isEmptyBox to true
						end try
						if isEmptyBox then set textContent to "(empty)"
					end if
					if textContent is not "" then
						set posTag to ""
						if showPos then
							try
								set p to position of ti
								set posTag to "{" & (item 1 of p) & ", " & (item 2 of p) & "} w=" & (width of ti) & " h=" & (height of ti) & " "
							end try
							-- font/size of the item's first style run; separate try so a
							-- failure here never costs the position
							try
								set posTag to posTag & "[" & ((font of object text of ti) as text) & " " & ((size of object text of ti) as integer) & "] "
							end try
						end if
						if itemIndex is 1 then
							set output to output & posTag & "Title: " & textContent & linefeed
						else
							set output to output & posTag & "Text: " & textContent & linefeed
						end if
					end if
				end repeat

				set gi to 0
				repeat with g in (every group of theSlide)
					set gi to gi + 1
					set output to output & my groupText(g, "g" & gi, showPos)
				end repeat

				set theNotes to presenter notes of theSlide
				if theNotes is not "" then
					set output to output & "Notes: " & theNotes & linefeed
				end if

				set output to output & linefeed
			end if
			end if
		end repeat

		if closeAfter then
			close theDocument saving no
			if not wasRunning then quit
		end if
	end tell

	return output
end run

-- Recursively list text inside a group. `iWork items of <group>` fails
-- (-1728), so walk text items and nested groups by element type.
on groupText(g, tag, showPos)
	tell application "Keynote"
		set out to ""
		set ti_i to 0
		repeat with ti in (every text item of g)
			set ti_i to ti_i + 1
			set textContent to object text of ti
			if textContent is "" and showPos then
				try
					if (width of ti) > 0 then set textContent to "(empty)"
				end try
			end if
			if textContent is not "" then
				set posTag to ""
				if showPos then
					try
						set p to position of ti
						set posTag to "{" & (item 1 of p) & ", " & (item 2 of p) & "} w=" & (width of ti) & " h=" & (height of ti) & " "
					end try
					try
						set posTag to posTag & "[" & ((font of object text of ti) as text) & " " & ((size of object text of ti) as integer) & "] "
					end try
				end if
				set out to out & "[" & tag & " text item " & ti_i & "] " & posTag & textContent & linefeed
			end if
		end repeat
		set gi to 0
		repeat with sub in (every group of g)
			set gi to gi + 1
			set out to out & my groupText(sub, tag & ".g" & gi, showPos)
		end repeat
		return out
	end tell
end groupText
