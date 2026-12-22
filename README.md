# ConvoEd

[ConvoEd](https://www.convoed.com/) helps teachers run conversational learning activities across their classes, from guided practice to oral assessments and discussions of student work. Teachers design the activity and set the learning goals. ConvoEd uses AI to guide each student through a one-on-one conversation by voice or text, then summarizes the student’s responses for the teacher.

## Run locally

1. Install Node.js 24 LTS with npm and start Docker Desktop (Linux containers). On Linux, Docker Engine also works. Allow space for the Supabase images.
2. Create a [Google AI API key](https://aistudio.google.com/apikey) with Gemini Live access. Model calls can incur charges. No hosted Supabase project, Firebase setup or Google OAuth client is needed.
3. From the repository root, run these commands in PowerShell, macOS Terminal or a Linux shell.

```sh
npm ci
npm run setup:local
npm run dev
```

Paste the key at the hidden prompt. Alternatively set `GOOGLE_GENERATIVE_AI_API_KEY` or `GEMINI_API_KEY` in `.env.local` before setup. The first run downloads Docker images, applies the committed migrations, creates demo data, saves local configuration and imports provider keys into the encrypted platform catalog. Keep `.env.local` private.

Open the [conversation calculator](http://localhost:3000/tools/conversation-calculator) to compare estimated class costs for text, recorded audio and real-time voice. It works without signing in or making AI requests. Copy the URL to share the selected values, for example `?students=60&conversations=5&exchanges=10`.

## Try the activity

1. [Sign in as a student](http://localhost:3000/student/login) with **student@example.com** and **password123**.
2. [Open Why Do We Forget?](http://localhost:3000/student/classes/seedc001/activity/demoa001) in **Introduction to AI-Assisted Learning**. Click **Start Activity**.
3. Allow microphone access, speak and send your answer, or type it. Select **Finish & Evaluate** for feedback. Use **Finish & Mark Complete** to complete the activity.

For ungraded practice, turn off **Generate feedback and scores** under **Evaluation & feedback** in a multimodal activity template. New activities inherit this choice, and teachers can change it per activity. Completed conversations still count toward completion.

To share an activity without requiring sign-in, enable public access in activity settings and confirm. The link appears below the checkbox and copies immediately, even before the first save. Save your changes and publish the activity to activate the link.

Audio goes to Google for processing. Local setup saves transcripts and grades in Supabase. Recording uploads are automatic when Firebase storage is configured, unless explicitly disabled. [Configure recording storage](dev-docs/guides/development-setup.md#optional-recording-storage).

Use separate browser profiles or sign out between roles. All three local accounts start with the same password above.

| Role | Login | What to open |
| --- | --- | --- |
| Student | [student@example.com](http://localhost:3000/student/login) | [Demo activity](http://localhost:3000/student/classes/seedc001/activity/demoa001) |
| Teacher | [teacher@example.com](http://localhost:3000/teacher/login) | [Submissions and transcripts](http://localhost:3000/teacher/classes/seedc001/activity/demoa001?tab=submissions) |
| Administrator | [admin@example.com](http://localhost:3000/teacher/login) | [Platform AI settings](http://localhost:3000/platform) |

Keep the local stack private. It contains known passwords and can use your paid AI account.

## Next time

Run `npx supabase start` and `npm run dev`. Stop the app with Ctrl+C and stop the database with `npx supabase stop`. Rerun `npm run setup:local` after pulling migrations. **`npm run reset:local` deletes all local database data** and rebuilds the demo.

See [development setup](dev-docs/guides/development-setup.md) for optional services, key changes and troubleshooting, and [Supabase setup](dev-docs/guides/supabase-setup.md) for independent local clones and hosted projects.

## Automated checks

Run `npm run check:commit` for changed files and related tests. Preview the selection with `npm run check:commit -- --dry-run`. Before merging into `main`, follow the [testing guide](dev-docs/agents/testing.md) to run `npm run check:merge` with local Supabase and the local app running.

Agents [hand off changes](dev-docs/agents/deployment.md) by sharing an open pull request against `main` and the check results. The developer handles review, merge and release.
