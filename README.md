<p align="center">
  <img src="assets/logo.svg" alt="OwnIt logo: a green name badge with a code prompt on it" width="128">
</p>

<h1 align="center">OwnIt</h1>

<p align="center"><strong>AI wrote it. Now own it.</strong></p>

OwnIt is a Claude Code plugin that helps you understand your own project and practise explaining it.

## The problem

Many people build projects with AI. The project works, but then an interviewer, a client or a teacher asks "How does the login work?" or "Why did you do it this way?", and they can't answer.

OwnIt reads your real code and explains it in simple English, with file paths and line numbers. Then it asks you questions, so you can practise before the real conversation. Its main focus is the project interview.

## Install

You need [Claude Code](https://code.claude.com/docs/en/quickstart). Run these inside Claude Code:

```
/plugin marketplace add NihalAmin/ownit
/plugin install ownit@nihalamin-plugins
```

If the commands don't show up, run `/reload-plugins` or restart Claude Code.

Then open Claude Code in your project folder and start with:

```
/ownit:overview
```

OwnIt contains only skills (instruction files for Claude). It has no server, hooks, database, API key or npm dependencies.

## Commands

| Command | What it does |
| --- | --- |
| `/ownit:changes [commit or range]` | Explains your uncommitted changes, or the last commit if there are none |
| `/ownit:feature <name>` | Follows one feature from the click to the response, with the files in order |
| `/ownit:overview` | Explains what the project does, its tech stack, its folders and how the parts connect |
| `/ownit:concept <name>` | Teaches one concept using your own code |
| `/ownit:why <file or choice>` | Explains why something was done this way, with alternatives and trade-offs |
| `/ownit:diagram [name]` | Draws a Mermaid diagram of the architecture or one feature |
| `/ownit:pitch` | Asks what you did and what AI did, then writes a 30-second and a 2-minute answer to "Tell me about your project" |
| `/ownit:quiz [topic]` | Asks 5 questions, one at a time, and checks your answers against the code |
| `/ownit:interview` | Runs a mock interview with follow-up questions, then gives feedback |
| `/ownit:gaps` | Shows what you know well, what is weak and what you have not practised |

A good order before an interview: `overview`, `feature`, `why`, `quiz`, `gaps`, `pitch`, `interview`.

## Example

This is real, unedited output from `/ownit:why scrypt`, run on a copy of [examples/sample-app](examples/sample-app) with its own Git history. The commit it mentions is from that test copy, not from this repo.

> **What was chosen:** the project hashes passwords with scrypt, using Node's built-in `crypto.scryptSync` (`server.js:9-11`). Hashing turns a password into a value that can't be directly reversed.
>
> - It adds a random 16-byte salt and produces a 64-byte hash (`server.js:10`, `server.js:14-15`). A salt is random data that makes equal passwords produce different hashes.
> - At login, it hashes the typed password again and compares the two with `timingSafeEqual` (`server.js:36`). That comparison doesn't leak where the values differ.
>
> **Why**
>
> - **Found in the project:** it hashes passwords "without adding a dependency" (commit `50c9d3c`). This matches `package.json:10-12`, where Express is the only dependency.
> - **Likely reason (not recorded):** scrypt is slow and memory-heavy on purpose, so guessing stolen passwords costs much more than with a fast hash like SHA-256. The code hashes with a salt instead of storing the plain password (`server.js:15`).
> - **Likely reason (not recorded):** the sync version keeps the code short. This is a tiny demo with one in-memory user (`server.js:13-15`).
>
> Only the first reason is recorded. Replace the likely ones with your real reasons before an interview.
>
> **Alternatives**
>
> - **Argon2id:** a newer memory-heavy hash, and a common first choice for new apps. Better if you accept an extra package.
> - **bcrypt:** better if your team or existing user data already uses it. It uses little memory, and many versions only read the first 72 bytes of a password.
> - **A hosted login service:** better if you also need password reset, social login or multi-factor login.
>
> **Trade-offs**
>
> - **Gains:** there is no extra package to install or update, and the hashes are salted and slow to guess.
> - **Costs:**
>   - `scryptSync` blocks Node's main thread, so other requests wait while a password is checked (`server.js:36`). The async `crypto.scrypt` avoids this.
>   - No cost settings are passed (`server.js:10`), so Node's defaults apply. They are weaker than current OWASP advice (a well-known security guide), so a real app should raise them.
>
> The demo password is also hardcoded at `server.js:13-15`. That is labelled as demo only, but a real app should not keep passwords in code.
>
> I saved this to `.ownit/LEARN.md`. I created `.ownit/` for your study notes. You may want to add it to `.gitignore`.
>
> Next, try `/ownit:concept password hashing` to go deeper.

## How your progress is saved

OwnIt writes only inside a `.ownit/` folder in your project:

- `.ownit/LEARN.md` is a study guide you can read. Running a command again updates its section instead of adding a copy.
- `.ownit/progress.json` stores each topic you practised, its status (`weak`, `ok` or `strong`), the date, and what you missed. Only `quiz` and `interview` write to it.

You may want to add `.ownit/` to your `.gitignore`. OwnIt suggests this but does not change that file. To start again, delete the folder.

## Limitations

- **It can be wrong.** Claude writes the explanations. Open the files it points to and check them, especially before an interview.
- **The rules are instructions, not a lock.** The skills tell Claude not to edit your source code and not to read `.env` files or keys. Claude Code's permission prompts are the real protection, so read them before you accept. You can also [deny access to files](https://code.claude.com/docs/en/permissions) in your settings.
- **"Why" is often unknown.** If no reason was written down, OwnIt gives a likely one and labels it that way. Replace it with your real reason.
- **Quiz and interview results are Claude's judgement.** They are not a prediction of a real interview.
- **Large projects** are covered in part. Ask about one feature at a time.
- **It uses your Claude usage**, like any other Claude Code session.
- **Testing so far** was on Windows, with the small sample app. The commands are written to work on macOS and Linux too, but have not been tested there.

## Contributing

Issues and pull requests are welcome. If an explanation was wrong, please include the command you ran and what the code really does. Remove private code and secrets first.

To try your changes:

```
claude --plugin-dir ./plugins/ownit
claude plugin validate . --strict
claude plugin validate ./plugins/ownit --strict
```

- Each command is one file: `plugins/ownit/skills/<command>/SKILL.md`.
- The shared rules and the progress format are in `scripts/shared-rules.md`. After you change them, run `node scripts/sync-rules.js` to copy them into every skill.
- `examples/sample-app` is only for testing. To run it: `npm install`, then `npm start`. It has one demo account and is not meant for real use.

## License

[MIT](LICENSE)
