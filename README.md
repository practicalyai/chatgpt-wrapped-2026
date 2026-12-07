# ChatGPT Wrapped 2026

Make a short visual retrospective of what you did with ChatGPT. Start with the conversation in front of you. Add a ChatGPT export when you want to count prompts, busiest months and streaks across your saved chats.

![Three example story cards rendered from fictional conversations](preview.png)

## Paste the GitHub link to install

In **local Claude Code or Codex**, paste this request into a chat with file access:

> Install the chatgpt-wrapped skill from https://github.com/practicalyai/chatgpt-wrapped-2026 in my personal skills directory. Then make my 2026 context edition from the conversation we have available. I want a private HTML story I can open locally.

Claude Code uses `~/.claude/skills/chatgpt-wrapped/`. Codex uses `~/.agents/skills/chatgpt-wrapped/`. The repository root contains the skill. After installation, use `/chatgpt-wrapped` in Claude Code or `$chatgpt-wrapped` in Codex. Open a new session if discovery needs a refresh. The local command-line renderer uses Node.js 18 or newer.

**Using regular ChatGPT?** Open a conversation you want included and paste the [ready-to-use Wrapped prompt](PROMPT.md). It makes a context edition directly in that chat. Pasting the repo URL alone does not install software in a regular chat or unlock your complete account history.

## Pick your edition

| | Context edition | Export edition |
| --- | --- | --- |
| What you provide | An existing conversation, or a few highlights you choose | Your ChatGPT export ZIP or conversation JSON |
| What you get | Specific highlights, decisions, and a private reflection | Prompt counts, monthly rhythm, busiest hour, longest streak, and a private look at your first prompt and deepest thread |
| What the result covers | Only the material available to the agent | Dated messages in the selected export and calendar year |

## Try the visual demo

[Download the standalone HTML](https://github.com/practicalyai/chatgpt-wrapped-2026/raw/refs/heads/main/index.html) and open it in your browser. It starts with a clearly labeled fictional example. Use the arrows to flip through it. **Save this card as PNG** exports a public card at 1080 × 1920. **Save private story** saves a copy you can open offline.

To use your own history, choose the year and select your export. The file picker processes the data in the browser. Scripts, fonts and artwork are embedded in the page. For a ZIP over the browser’s processing limit, extract it locally and select the numbered conversation files together.

## How the counts work

- Each conversation follows its selected message branch. Edits and regenerated alternatives on other branches are excluded. When the selected node is missing, the reader follows the most recent available leaf.
- A chat contributes to the year if it has a dated, visible user message in that year. The reader counts user and assistant text or multimodal messages on the selected branch, including image-only user turns. Hidden messages, tool records, and undated messages are excluded.
- Dates use local time on the machine that processes the export. A streak is consecutive calendar days with at least one user message. The busiest hour groups prompts by the hour of day across the year.
- Missing or deleted history can affect the result. The export has no reliable measure of time spent looking at the screen. Context-only editions make no account-wide numerical claims.

## Run from the command line

```sh
node wrapped.cjs --export "/path/to/chatgpt-export.zip" --year 2026 --out my-wrapped.html
```

The output filename must be new. For your own no-export story, the [skill instructions](SKILL.md) describe the small context JSON accepted by `--context`.

## What stays private

The private story can contain prompt text, chat titles and personal reflections. Keep it, your export and any digest on your own device. The PNG button is disabled on private cards. The browser and command-line reader have no account login or analytics. If you explicitly ask an AI agent to interpret excerpts, those excerpts enter that agent’s conversation.

For exact counts, personal-account users can request their data in **ChatGPT → Settings → Data controls → Export data**. [OpenAI’s export guide](https://help.openai.com/en/articles/7260999-how-do-i-export-my-chatgpt-history-and-data)

Built by PracticalyAI. For more tools you can try yourself, [subscribe to the free PracticalyAI newsletter](https://www.practicaly.ai/subscribe).

Unofficial community project. [MIT license](LICENSE) · [Font and dependency notices](THIRD-PARTY-LICENSES.txt)
