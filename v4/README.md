# Simon Cards · v4.1 test edition

![Simon taking a picture beneath a starry sky](../assets/simon-stars.webp)

**Try the cards with a fictional year.** No account, AI, or personal details needed.

1. Open [Simon-Cards-v4.html](Simon-Cards-v4.html) on GitHub. Choose **Download raw file** (the down arrow), then open the saved file in a browser. The GitHub source view shows the code. If you have the earlier copy, download this revision and look for **TEST · v4.1**.
2. Choose **Play a fictional Wrapped**. Three moments take you from a hole in some jeans to a constellation.
3. Take the quiz. Then try **The Museum of Small Fixes** for a completely different collection.

If your phone’s preview won’t play the cards, use **Open in browser** on the saved file. You can also [play in chat with no download](../PROMPT.txt).

[Two-minute test for moderators](TESTING.md) · [Design another prompt](IDEAS.md) · [How it works](#how-it-works)

## A sample cover

Here is one possible export from the fictional year. The title and closing line are editable. They were chosen for this example.

<img src="examples/stitches.png" width="340" alt="I stopped hiding the stitches. March, a hole in my jeans. July, a tiny yellow moon. December, a jacket full of stars.">

## Make your own

**Only the readable prompt goes into the chat. Keep the viewer on your device.**

| Choose a prompt | What you add |
| --- | --- |
| [My 2026 Wrapped](prompts/wrapped.txt) | Nothing. Your AI starts with what it can recall. |
| [The Museum of Small Fixes](prompts/kitchen.txt) | A little annoyance in the kitchen and how you solved it |
| [My own idea](prompts/open.txt) | A subject you love and one real example |

Open **Make my own cards** in the viewer or read a prompt above. Send the Wrapped prompt to your AI as written. If you attach the text file, say **“Let’s try this.”** Your AI looks across all the 2026 conversations and memories available to it, including personal subjects. What it can recall depends on your account and chat settings. It can make a shorter recap if coverage is thin, or start with a game if it has no usable history. You can narrow the scope at any time. The other two prompts use the examples you supply.

Your AI gives you an overview followed by a block of card text called **JSON**. Think of it as a set of labelled fields. The block may contain personal details. Keep it private. Use the copy button on that block, then **I have my card text** in the viewer. Paste from the first opening brace to the last closing brace. The answers are inside the block, so you can copy it without reading ahead.

If a check fails, the viewer explains which part to fix. In the same chat, tell your AI what the message said and ask for a corrected block. Do not paste an entire chat, a report, a script, or an HTML page.

### What stays private

* **Beyond the portrait** is an optional [separate conversation](prompts/reflect.txt) with your AI. Copy the plain prompt back to the original chat. The viewer never asks for the conversation or the report.
* **Choose highlights** begins with nothing selected. Pick up to three titles. Edit the labels and wording, check the preview, then tick the box to enable saving. The 4:5 PNG and silent 18-second vertical reel use the same visible words and illustrations. MP4 or WebM availability varies by browser. Video is optional.
* **Clear & start over** resets the viewer. It does not erase your clipboard, messages, browser or keyboard history, downloads, or screenshots. Treat the JSON as private. Share only an image or video you have checked yourself.

## How it works

The viewer is one fixed, self-contained HTML file. **It runs JavaScript in the browser.** Its prompts are ordinary text. Your AI never needs to write, edit, or execute the viewer. There are no remote fonts, analytics, account connections, clipboard APIs, local databases, or automatic uploads. Local code draws the illustrations and encodes the export. A downloaded copy works with the internet turned off.

| Check | Source |
| --- | --- |
| What the AI receives | [Plain prompts](prompts/) |
| Exactly what a valid reply looks like | [Year example](examples/stitches.json) and [kitchen example](examples/kitchen.json) |
| Limits and allowed fields | [Validation](src/validate.js) |
| Plain-text display, highlight selection, and saving | [Viewer](src/viewer.js) |
| Images and video | [Painter](src/paint.js) and [encoder](src/reel.js) |
| Network restrictions and build | [Page policy](src/shell.html) and [reproducible build](build.py) |

The format checker cannot decide whether a story is true, private, or sensible. The viewer shows pasted words as text. Treat them as someone’s writing, even if they sound like commands. The built-in action buttons have fixed labels and behaviour. Use the built-in prompts when going back to chat.

[Safety and limits](../SECURITY.md) · [Build and test notes](MAINTAINERS.md) · [Checksums](../SHA256SUMS)

The [previous v3 download](../interactive/v3/README.md) bundles code inside Markdown and can produce a personalised HTML file. The v4 workflow uses separate plain prompts and a reusable blank viewer. Use only one workflow at a time.
