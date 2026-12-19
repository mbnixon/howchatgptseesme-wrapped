# Illustrated edition · v3 source for review

**This edition includes code.** If you just want to try Wrapped, [read the plain-text prompt](../../PROMPT.txt). It works without this file.

[Inspect the original Markdown](r-howChatGPTseesme-Wrapped-2026-v3.md) · [Community website](https://companioncommons.org/howchatgptseesme/) · [Privacy guide](../../SECURITY.md)

The Markdown is a snapshot of the 102,591-byte v3 download. Select **Code** on GitHub to see the entire source, including comments. The line numbers below refer to that view.

## What this file does

The guide asks your AI to use relevant memories, available conversation history, and material you supply. It excludes unrelated files, email, and connected accounts. The plain-text version also requests available history. To choose the inputs yourself, explicitly limit it to the examples you supply. No community member needs access to your account.

The attachment combines a long prompt, a Python example for filling in a document, two pictures of Simon, and an HTML template with JavaScript. Simply reading the source on GitHub does not run those scripts. If you ask an AI to make the interactive file, its file tools may run code to build it. Opening the resulting HTML can run JavaScript in your browser.

**Keep that file private.** The HTML includes the recap, quiz answers, and possible captions. Removing a highlight from an export leaves the source data in the file. The conversation and report belong in the original chat. Keep them out of the HTML.

## Read the source in five stops

| Lines | What to look for |
| --- | --- |
| 1–137 and 799–803 | Opening and closing instructions, the use of available history on line 20, quiz rules, optional reflection, and the separate report |
| 138–193 | The fields that go into the personalised file and the Python example that reads the guide, escapes JSON, and writes HTML |
| 195–296 | Fictional design examples, the browser policy on line 269, two embedded WebP images on lines 291–292, and the year data slot on line 296 |
| 297–650 | Card drawing and local video encoding. The browser may support MP4, WebM, or neither. |
| 651–795 | Quiz logic, copying visible starters on a button press, choosing captions, previewing highlights, and saving a PNG or reel |

A static read of this exact template found no outbound network requests, remote scripts, analytics, or clipboard reads. Its browser policy restricts external resources and allows inline JavaScript. The clipboard buttons write a visible message when pressed. **This is a source review, not an independent security audit.** An AI can change the file it produces. If you cannot inspect the result or do not trust it, stay with the chat version.

## If you choose to try it

1. Read the guide first. If you’re comfortable with it, attach the original Markdown to a new chat and say **Read this and begin.** You do not need to run a terminal command, install a skill, grant access to an app, or upload a chat archive.
2. Check the recap. If you want **Beyond the portrait**, return to the original chat. The downloaded page cannot talk to your AI.
3. Review the title, closing line, and every highlight in the preview. Quick reflection can change the wording. Check the exported file again before sharing it.

## Compare a download

The exact Markdown in this revision has the following SHA-256 digest.

```text
6d9995883f92b6cbdbecacdb1ffd22bfca492b01322b404c8d774641e9e4932c
```

If you already use a checksum tool, compare the original file before editing or converting line endings. If it differs, treat it as a different copy and review it separately. The digest covers the unfilled guide only. It says nothing about the personalised page your AI creates.
