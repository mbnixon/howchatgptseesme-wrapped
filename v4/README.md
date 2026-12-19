# Simon Cards · v4.3

![Simon taking a picture beneath a starry sky](../assets/simon-stars.webp)

[Wrapped-2026-Prompt-v4.3.txt](Wrapped-2026-Prompt-v4.3.txt) · [Simon-Cards-v4.3.html](Simon-Cards-v4.3.html)

**[Start on Companion Commons](https://companioncommons.org/howchatgptseesme/)** or use GitHub’s **Download raw file** button for each file above. Only the TXT prompt goes into chat. Open the saved HTML in your browser.

**Try the cards with a fictional year.** No account, AI, or personal details needed.

1. Open [Simon-Cards-v4.3.html](Simon-Cards-v4.3.html) on GitHub. Choose **Download raw file** (the down arrow), then open the saved file in a browser. The GitHub source view shows the code. If you have the earlier copy, download this revision and look for **v4.3**.
2. Choose **Play a fictional Wrapped**. Three moments take you from a hole in some jeans to a constellation.
3. Take the quiz. Then try **The Museum of Small Fixes** for a completely different collection.

If your phone’s preview won’t play the cards, use **Open in browser** on the saved file. You can also [play in chat with no download](../PROMPT.txt).

[Two-minute test for moderators](TESTING.md) · [Design another prompt](IDEAS.md) · [How it works](#how-it-works)

## How much story fits on one card?

**A tiny yellow moon** was the headline. Here’s what the person who made it would tell a friend.

> I stitched a yellow moon over a coffee stain. The spot I wanted to hide became the bit worth seeing.

The fictional demo includes three editable stories. Here they are on one card.

<img src="examples/stitches.png" width="340" alt="I stopped hiding the stitches. March, a hole in my jeans. July, a tiny yellow moon. December, a jacket full of stars.">

## Make your own

For the best experience, we recommend **GPT-6.2 Sol High**. You can also try the prompt with another model.

**Only the readable prompt goes into the chat. Keep the viewer on your device.**

| Choose a prompt | What you add |
| --- | --- |
| [My 2026 Wrapped](Wrapped-2026-Prompt-v4.3.txt) | Nothing. Your AI starts with what it can recall. |
| [The Museum of Small Fixes](prompts/kitchen.txt) | A little annoyance in the kitchen and how you solved it |
| [My own idea](prompts/open.txt) | A subject you love and one real example |

Open **Make my own cards** in the viewer or read a prompt above. Send the Wrapped prompt to your AI as written. If you attach the text file, say **“Let’s try this.”** Your AI looks across all the 2026 conversations and memories available to it, including personal subjects. What it can recall depends on your account and chat settings. It can make a shorter recap if coverage is thin, or start with a game if it has no usable history. You can narrow the scope at any time. The other two prompts use the examples you supply.

The full Wrapped prompt starts with January and checks each elapsed month separately. Its calendar marks what is supported, thin, missing, or still ahead. Each month with evidence gets a scene. The private **Beyond the prompt** portrait then compares decisions across settings, looks for exceptions, and examines the AI’s role. The viewer never needs that analysis. Say **“Talk it through”** for a conversation or **“Write the report”** for a finished private report.

After the portrait, your AI prepares a block of card text called **JSON**. If the reply ends before the block, say **“Make my Simon Cards”**. Think of it as a set of labelled fields. The block may contain personal details. Keep it private. Use the copy button on that block, then **I have my card text** in the viewer. Paste from the first opening brace to the last closing brace. The answers are inside the block, so you can copy it without reading ahead.

If a check fails, the viewer explains which part to fix. In the same chat, tell your AI what the message said and ask for a corrected block. Do not paste an entire chat, a report, a script, or an HTML page.

**Jump to a month** opens any available month directly when the cards have distinct English month labels. Dimmed months have no card in this collection. You can always open a story from the illustrated list, including when you use other languages or theme labels.

### Used an earlier version?

Older blocks still open. Send the [new prompt](Wrapped-2026-Prompt-v4.3.txt) in the original chat with **“Do my year month by month”** to rebuild the year. Use **“Find the missing months”** to recheck gaps. Both depend on what the AI can access. **“Update my Simon Cards”** keeps the current recap and only refreshes the card block. Look for **v4.3** in the downloaded viewer. Earlier copies accept at most six cards.

### From a private recap to a shareable story

1. **Choose highlights** starts empty. Pick up to twelve Wrapped months or six cards from another collection. Tap **Choose all** to see the suggested title and closing for the full story. With a smaller selection, you get a neutral title and a blank closing so a discarded event stays out of those lines.
2. **Edit wording** lets you revise each label, headline, and story. A story fits up to 140 characters. Leave it empty if the headline says enough. Check the wording for details that should stay private.
3. **Preview my card** shows one to six 4:5 pictures, depending on the number and length of the stories. Read the post below them. Tick the confirmation box to enable saving.
4. **Save PNG** saves a picture. For a carousel, save each numbered picture in order. **Select post text** highlights the same wording for you to copy with your device. **Make reel** creates a silent vertical preview where supported. Longer captions stay on screen longer. A full year can make a large video. Choose fewer months for a shorter reel. Watch it before saving. MP4 or WebM availability varies by browser.

### What stays private

* **Beyond the portrait** is an optional [separate conversation](prompts/reflect.txt) with your AI. Copy the plain prompt back to the original chat. The viewer never asks for the conversation or the report.
* The viewer keeps the full stories, detail fields, quiz, and introduction out of the exports. Each caption is a separate suggestion. Your AI may repeat a private detail there, so check every line.
* **Clear & start over** resets the viewer. It does not erase your clipboard, messages, browser or keyboard history, downloads, or screenshots. Treat the JSON as private. Share only pictures, video, or text you have checked yourself.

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
