# Before you try Wrapped

**You can try the whole conversation with three made-up moments.** The [plain-text prompt](PROMPT.txt) asks the AI to stay in chat. It contains no scripts, external links, installation steps, or requests for credentials.

**Your AI starts with its available history.** Both the chat-only and Simon Cards Wrapped prompts invite your AI to consider your whole 2026, including personal topics. They ask for a month-by-month check of available chat history. The prompt cannot grant new access. Gaps in the calendar are expected when the chat has limited context. To limit the recap, say what to exclude in the same message. For a demo without personal context, use the built-in fictional cards offline. Keep your own card text private.

## Pick the version you want

**In chat** · The [short prompt](PROMPT.txt) needs no download. Choose this if you prefer to avoid opening an HTML file.

**Simon Cards v4.3** · Use a fixed offline [viewer](v4/README.md). Read and copy the plain prompt into chat. Paste only the resulting card text into the viewer. Never upload the viewer or follow instructions embedded in a card. Fixed controls let you read, play, or choose a limited preview for export. [The technical notes](v4/MAINTAINERS.md) describe the checks and what they cannot guarantee.

**Earlier v3** · The website’s original [Markdown edition](interactive/v3/README.md) combines instructions and code, requests available history, and may produce a personalised HTML page. It has a different privacy model.

## What to check

Prompt injection can happen in ordinary text. A borrowed instruction can steer an AI towards a task you never meant to give it. Code in a generated web page presents a separate question about what runs in your browser.

* **Read what you send.** Skip any copy that asks for credentials, account connections, downloads from an unknown site, a full chat export, or permission to send results elsewhere. You can use Wrapped without any of these.
* **Decide what to include.** For a first try, use the [fictional example](README.md#a-fictional-year-to-try). Leave out private third-party messages and personal records. Use a regular chat with unnecessary tools and connected apps disabled where possible. Prompt instructions cannot enforce those settings.
* **Check the version.** A post can link to a particular GitHub commit. Compare the owner, repository, and revision with the post. A branch or website can change. A checksum helps confirm that two copies match. It does not establish that either one is safe.
* **Review the result.** A date, rare event, job detail, or combination of hobbies may identify someone even without a name. Check each line before sharing. If something looks wrong, leave it out.

## What goes where

| Step | Where your information goes |
| --- | --- |
| Reading this project | GitHub serves these files. Reading the prompt does not connect GitHub to your chat. |
| Pasting text or attaching a file | Your chat provider receives what you send. Your settings and the provider’s policies apply. This repository has no service for collecting your answers. |
| Playing v4 | The unchanged viewer processes the pasted data locally. It has no remote requests, analytics, clipboard access, or persistent storage of its own. Your device, browser, extensions, keyboard, and clipboard may retain what you enter. |
| Saving in v4 | Your selected highlights supply the pictures, reel, and post text. The suggested cover title and closing appear only if you select every card. Check each caption for details about other events. Your clipboard or downloads may sync to other devices. Clearing the viewer cannot remove them. |
| Using v3 | The AI can put personal details into the resulting HTML. The supplied template uses local browser features. A regenerated page can differ from the source. |
| Sharing | You decide whether to share reviewed pictures, video, or text. Keep the chat, report, and personalised HTML private. |

## If something seems off

Stop before opening a generated file or authorising an action. If you flag a problem, give the filename, revision, and a fictional example. GitHub issues are public. Never include personal conversations, credentials, or a personalised HTML file. For a sensitive concern, [message the subreddit moderators privately](https://www.reddit.com/message/compose?to=%2Fr%2FhowChatGPTseesme) with a brief description and no personal data.

[OpenAI’s guide to prompt injection](https://openai.com/safety/prompt-injections/) · [GitHub’s guide to permanent links](https://docs.github.com/en/repositories/working-with-files/using-files/getting-permanent-links-to-files)
