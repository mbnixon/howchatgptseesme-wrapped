# Keeping Simon Cards reusable

For regular members there is [a short fictional test](TESTING.md). The checks on this page are for the people maintaining the project.

## Choose the smallest change

* **New conversation idea** — Start from [the chat-only template](prompts/chat-template.txt). Share visible wording and a fictional example. There is no viewer dependency.
* **New illustrated collection** — Adapt [the open prompt](prompts/open.txt) to produce the same card fields. Add a fictional reply and try it in the unchanged viewer. No script or new permission is needed. The new prompt can live outside the viewer.
* **New behaviour or a new data format** — Describe the reason, what the viewer will accept, what could leave the device, and how an older file will behave. Make a separate version if the format changes. Keep old releases available by commit.

## The Simon 1 data format

The table gives the required fields. The two optional sharing fields introduced in v4.2 are unchanged. Other fields are rejected. Input is one UTF-8 JSON object up to 24 KiB. Text is nonempty and single-line. Lengths count Unicode code points. Use ordinary wording without links or markup. The reader checks common URL patterns, controls, invisible formatting, duplicate keys, nesting, and value types. It may reject unusual punctuation or joined emoji. Never rely on a text filter to detect every private detail or instruction.

| Object | Required fields and limits |
| --- | --- |
| Deck | `format` = `simon-1`, `theme` = `wrapped-2026` or `open`, `title` 64, `scope` 80, `intro` 260, `cards` 1–12 for Wrapped or 1–6 for open, `quiz` 0–5 |
| Card | `label` 18, `title` 52, `icon` from the list below, `story` 400, `detail` 180 |
| Quiz round | `kind` = `fact`, `prediction`, or `poll`, `question` 180, `options` 2–4 distinct lines of at most 78 each, `key` one-based integer or null for a poll, `reveal` 260 |

Supported illustrations are `seat`, `record`, `door`, `plant`, `book`, `sun`, and `star`. There are no remote image fields, scripts, actions, passwords, or callback addresses. A quiz guess is already inside the JSON. It is a surprise in the viewer, visible to anyone who reads the data.

The card prompts ask for a separate `caption` (140) on each card and one top-level `share` object with exactly `title` (52) and `closing` (88). Both additions may be absent in older data. An absent caption leaves a blank field. The viewer never copies a private story into that space. Update the viewer before using the new prompt.

The public preview takes **zero selected cards by default**. Users choose up to twelve Wrapped cards or six open cards and can edit each label (18), headline (52), and optional caption (140), the overall title (52), and an optional closing line (88). Deck-wide suggestions are used only with the entire set selected. Changing the selection resets edits. Only this edited selection, its icons, and the theme flag supply the pictures, post, and reel. The reflection and report have no fields.

The v4.3 viewer accepts the earlier card data. Older viewers reject decks with more than six cards. Gaps in the monthly record belong in the chat calendar. Never pad a deck to twelve. The full private portrait stays in the conversation.

The painter fits two or three highlights per 1080 × 1350 image, with fewer on the last page if needed. More than 120 characters in a caption or 38 in a headline sets a two-highlight limit. The 1080 × 1920 reel allocates time based on each scene’s text length. Its exact duration is shown in the preview.

## Before publishing

1. Read the actual wording and diff. State the context each prompt requests, keep publication opt-in, and check that no private example, credential, real chat, or hidden instruction slipped in. Keep the original asset files local to this repository.
2. Inspect any new way to send data, connect to a service, write to the device, read the clipboard, save state, or render markup. The current design has no need for these except for an explicit image or video download. Keep user text out of script, styles, URLs, and commands.
3. Start from a clean checkout. Use a current Python 3 and Node.js 20 or newer. Run these from the repository root. There are no packages to install.

```sh
python3 v4/tests/bundle.py
node v4/tests/validate.cjs
node v4/tests/flows.cjs
sha256sum -c SHA256SUMS
```

To regenerate the standalone HTML after editing a bundled input, run `python3 v4/build.py` before the checks, then update SHA256SUMS from the reviewed files. The build writes matching versioned prompt and viewer downloads. The downloadable TXT has a UTF-8 byte order mark for browsers that receive no charset. The embedded prompt uses the same words without that signature. It keeps the original viewer link working. The build uses a fixed list of source files, two local pictures, four prompt texts, and two fictional examples. It embeds no timestamps, external libraries, or personal inputs. The HTML restricts scripts and styles to the hashes of those exact blocks and blocks external connections by policy. A person changing the HTML could change that policy too.

4. Test both demos with the connection off in a browser. Check the user-facing steps, a correction, the preview, keyboard navigation, mobile screen width, and video support. Record the environment and any differences. Use fictional examples throughout.
5. Distribute a link to the exact commit tested. Identify the tested environments and flag device-dependent features, especially video export. A new change gets its own link and tests. Do not describe the moderators as security reviewers.

## What the automated checks cover

The build check compares the bundled bytes, prompt text, embedded pictures, and policy. It flags common network and persistent-storage APIs. The validator tests normal and malformed inputs. The interaction tests simulate browser controls, check error handling and reset, and inspect the data passed to the painters. They do not prove browser compatibility or guarantee safe handling by an AI. These are project checks, not independent certification.
