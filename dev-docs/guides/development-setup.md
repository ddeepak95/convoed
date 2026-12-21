# Development setup

Start with the [three-command quick start](../../README.md#run-locally). The main Next.js app works without the documentation and Pipecat server submodules. See [Supabase setup](supabase-setup.md) for database maintenance and independent installations.

## AI configuration

The setup reads shell variables first, then `.env.local`, creating the file from `env.example` if missing. Supply a Google AI key via `GOOGLE_GENERATIVE_AI_API_KEY` or `GEMINI_API_KEY` (in that order). A key entered at the prompt is saved to the ignored file. For automation supply the key before running setup. Optional providers use `OPENAI_API_KEY`, `CARTESIA_API_KEY` and `SARVAM_API_KEY`.

The importer encrypts credentials with `AI_CREDENTIALS_ENCRYPTION_KEY`. Keep that value with your local installation. Changing it makes previously saved keys unreadable. New installations use these platform defaults.

| Function | Catalog ID |
| --- | --- |
| Foundation model, tutoring, evaluation and other inherited text functions | `gemini-3.8-flash` |
| Conversation mode | `gemini-4-live` |
| Speech recognition | `gemini-transcribe-1` |
| Speech synthesis | `gemini-3.8-flash-lite-tts` |

Live handles the demo's voice turns directly. The separate speech models serve workflows that request them. The OpenAI-only Decisions capability remains unbound. Adding optional keys leaves model choices unchanged.

- Add keys to `.env.local` and run `npm run seed:platform-ai` with the local stack running. Existing provider activations and model selections are preserved.
- To replace **all supplied provider keys** and reactivate their providers, use `npm run seed:platform-ai -- --refresh-keys`. Removing an environment entry leaves the stored key intact. Disable it in platform settings.
- Restart Next.js after environment changes. The setup checks Google model metadata without generating content. A metadata response cannot guarantee inference access. For access errors, check API restrictions, model availability, billing and quota in your Google project. Choose another supported model in platform settings if necessary.

## External services

| Integration | When to configure it |
| --- | --- |
| Google AI | Required for the demo. Obtain an [AI Studio key](https://aistudio.google.com/apikey). |
| Supabase | Docker provides local Auth, database and storage services. Hosted deployments need their own project. |
| Google OAuth | Optional Google sign-in. Seeded email login works without it. |
| Firebase Admin / Google Cloud Storage (GCS) | Optional recording persistence, submission files, images, class documents and cloud AI debug logs. |
| Document AI | PDF parsing for class documents. Production processing also uses Cloud Run and Cloud Tasks. |
| Pipecat | Separate voice workflow. Set `PIPECAT_USE_CLOUD=true`, `PIPECAT_API_KEY` and `AGENT_NAME` for a deployed agent, or point `PIPECAT_LOCAL_ENDPOINT` at a separately running local Pipecat server. Test with a Pipecat voice activity. |
| OpenAI, Cartesia, Sarvam | Optional alternatives. Verify their activations in platform AI settings. |

For optional local Google sign-in create an OAuth web client with callback `http://127.0.0.1:54321/auth/v1/callback`. Supply `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` and `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_SECRET` to the Supabase CLI through your shell, enable `[auth.external.google]` in `supabase/config.toml`, and set `NEXT_PUBLIC_LOCAL_GOOGLE_OAUTH=true` in `.env.local`. Stop and restart Supabase and Next.js, then test the Google button. This is separate from Google AI access.

## Live speech recognition

In AI settings choose a **Live** speech recognition model for activities that transcribe recordings. The default Gemini Transcribe 1 remains a batch model. For live recognition with the same provider choose Gemini Transcribe Live 1. Other options include Cartesia Ink Preview, Ink-2 and Ink Whisper, GPT-Live-Transcribe and GPT-4o mini Transcribe, Scribe v3 Live and Saaras v3 and v4. [OpenAI plans to retire GPT-4o mini Transcribe on February 26, 2027](https://developers.openai.com/api/docs/guides/transcription).

Run `npm run dev` and use localhost. The development route opens a single-use WebSocket listener on a random loopback port. Production uses the [Vercel WebSocket upgrade API](https://vercel.com/docs/functions/websockets) at `/api/multimodal/transcribe/stream`. No separate relay deployment or new credentials are required. The relay closes after 285 seconds to leave time for cleanup within the 300-second function limit.

Allow microphone access. Live transcription runs in the background while you speak. The final transcript appears after Send or at the end of a hands-free turn. If a connection fails, Retry replays the recording from memory at normal speed and can incur another charge. Changing the configured model requires a new recording. See [language support](language-support.md#speech-recognition).

The browser also opens `/api/multimodal/turn` during recording to prepare the tutor. Native Gemini Live receives audio while the microphone is active. Send ends the input and allows a reply. Providers can charge for audio already processed. File-only models receive the recording on Send.

For automatic spoken greetings the app prepares the tutor once the attempt and voice settings are available. An unused connection expires after 45 seconds. Start Activity opens supported synthesis connections alongside the conversation reset. The greeting is generated after the reset request settles. Hands-free sessions retain their separate startup path.

In development the browser console reports Start and Send to scheduled playback separately. The greeting also reports the reset interval and an estimate of time from Start to first speech. This estimate uses the first sample above the silence threshold and the browser audio clock. It cannot measure the physical speaker output.

The Send timing measures time to scheduled playback in milliseconds, including the Web Audio scheduling delay. The rolling median and p95 cover up to 100 spoken replies per input, tutor and output model combination on the current page. Audio device latency is excluded.

Ink Preview uses the Ink-2 estimate of three Cartesia credits per second for cost calculations and credit debits. The preview model can change without notice.

### Spoken feedback

The saved assessment arrives first. Live narration plays as audio arrives, without comparing a speech transcript to the written feedback. The spoken wording can differ. Pause or resume during playback, then use the full recording to seek or replay. If native audio is unavailable, the configured feedback voice can stream the written narrative. If playback breaks midway, Retry requests audio without grading again.

## Optional recording storage

If automatic tutor speech fails in an activity or preview, the written reply
stays visible. **Retry audio** requests speech for that reply through the
configured speech service when available. It does not repeat the tutor turn.
If the service remains unreachable, check outbound HTTPS and WebSocket access.
Speech sessions that close before returning audio are recorded as failed.

Local and hosted multimodal activities automatically save recordings when both `FIREBASE_STORAGE_BUCKET` and `FIREBASE_SERVICE_ACCOUNT_BASE64` are configured. Set `AUDIO_RECORDING_STORAGE_ENABLED=false` to opt out even when the app uses Firebase for other files. Setting it to `true` requires both values and reports missing configuration. With neither an explicit flag nor complete credentials, uploads stay off.

Conversation bubbles can replay recorded speech in memory even if storage is off or an upload fails. Historical playback requires a successful upload. Transcripts, scores and feedback remain in Supabase. This switch is independent of file uploads, AI logs, native feedback audio and external Pipecat agents.

Use a private bucket with public access prevention and grant the service account permission to write and read objects. The app authorizes playback before issuing a short-lived signed URL. Existing public recordings retain their original access settings. The Google AI key cannot access the bucket. Store the service account JSON outside the repository. Encode the JSON with the following command in PowerShell or a Unix shell and copy its output privately.

```sh
node -e "console.log(require('node:fs').readFileSync(process.argv[1]).toString('base64'))" /path/to/service-account.json
```

Set these server-side variables in `.env.local` and restart the app.

```dotenv
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_STORAGE_BUCKET=your-bucket-name
FIREBASE_SERVICE_ACCOUNT_BASE64=encoded-service-account-json
AUDIO_RECORDING_STORAGE_ENABLED=true
```

Use the bucket name without a `gs://` prefix. Start a new attempt, speak a test sentence and check the teacher's submission playback. Turning the flag off again stops future uploads and leaves existing objects intact.

## Troubleshooting

- **Docker unavailable** ? Start Docker Desktop and check `docker info`. On port conflicts check `docker ps` before starting a second project.
- **Setup refuses a remote target** ? Use a local checkout with `NEXT_PUBLIC_USE_LOCAL_SUPABASE=true` and a loopback local URL. Leave production credentials out of local setup.
- **Missing activity or migration** ? Run `npm run setup:local` and sign in as the enrolled student. If migration history diverges, back up data before using the destructive reset.
- **Microphone unavailable** ? Use localhost or HTTPS and allow microphone access in the browser and operating system. Text input remains available.
- **Key prompt on every run** ? Check the two supported key names and that the shell or ignored file contains a nonempty value.

## Class PDF document processing

The class document library uses Google Document AI Layout Parser batch processing.
Enable the Document AI API, create a Layout Parser processor in the chosen region,
and set `DOCUMENT_AI_PROCESSOR_ID` and `DOCUMENT_AI_LOCATION` in the app environment.
The default processor version is `pretrained-layout-parser-v1.5-2025-08-25`;
set `DOCUMENT_AI_PROCESSOR_VERSION` to override it. The app uses the service account
in `FIREBASE_SERVICE_ACCOUNT_BASE64` to call Document AI. Grant that account
`roles/documentai.apiUser`. The Document AI service agent also needs access to
read PDFs and write JSON results in `FIREBASE_STORAGE_BUCKET`. If the processor
and bucket are in different projects, grant that service agent bucket access
explicitly. Apply the migration in `supabase/migrations/` before enabling upload.

For batch requests, set a `chunkSize` when using `includeAncestorHeadings`.
Do not set `returnImages` in batch mode: Document AI rejects it. With image
annotation enabled, the batch output still includes figure `blobAssets` and
descriptions for Markdown assembly.

After Document AI extraction, the worker assembles its ordered page blocks
directly into Markdown and a figure manifest for teacher review. There is no
additional LLM reconstruction step. The app accepts PDFs up to 20 MB and 100 pages.

For production, deploy `Dockerfile.class-document-worker` as a private Cloud Run
service with the same Supabase and Firebase/GCS environment as
the app. Create a Cloud Tasks HTTP queue in the same Google project and set:

- `SUPABASE_URL` to the linked project URL and `SUPABASE_SERVICE_ROLE_KEY`
  from Secret Manager (the worker uses these for service-role operations)
- `NEXT_PUBLIC_USE_LOCAL_SUPABASE=false`
- `FIREBASE_SERVICE_ACCOUNT_BASE64` from Secret Manager and `FIREBASE_STORAGE_BUCKET`
- `DOCUMENT_AI_PROCESSOR_ID`, `DOCUMENT_AI_LOCATION`, and optionally
  `DOCUMENT_AI_PROCESSOR_VERSION`
- `CLOUD_TASKS_DOCUMENT_QUEUE=projects/PROJECT/locations/REGION/queues/QUEUE`
- `CLASS_DOCUMENT_WORKER_URL=https://WORKER.run.app/api/internal/class-document-worker`
- `CLASS_DOCUMENT_WORKER_AUDIENCE` to the Cloud Run service base URL (without
  `/api/internal/class-document-worker`); this is the OIDC audience
- `CLASS_DOCUMENT_TASK_INVOKER` to a dedicated service account email with
  Cloud Run Invoker permission on the worker service

The production Vercel app also needs the four queue settings and the Document AI
processor settings. Store worker credentials in Secret Manager and bind them to
the Cloud Run service; do not put credentials in the container image. PDF
conversion does not require the AI catalog encryption key.

Build the image with `gcloud builds submit --project PROJECT --config
cloudbuild.class-document-worker.yaml .`. The build tags the image with its
Cloud Build ID under `REGION-docker.pkg.dev/PROJECT/REPOSITORY/class-document-worker`;
the region and Artifact Registry repository can be set with the `_REGION` and
`_REPOSITORY` build substitutions. Deploy that image to the private Cloud Run
service with a 900-second timeout, 2 GiB memory, and concurrency 1. The Vercel build requires
the internal route's `maxDuration` to stay at or below 300 seconds; the actual
conversion task runs on Cloud Run with its separate 900-second request timeout.

The app's Firebase service account needs Cloud Tasks Enqueuer permission on
that queue. Tasks use the dedicated account's OIDC token; the worker verifies
its email and audience. Configure the queue for at least five retries and a
request deadline that permits Document AI result assembly. The app refuses new
production conversions when this queue is not configured. Locally, leave
these variables empty: opening a processing document polls and assembles the
Document AI result using the same processing code.

The GCS run prefix holds Document AI output and ordered layout blocks. Original
page screenshots are rendered and cached in GCS when a teacher opens a page
preview. Supabase holds only the processing stage and
completed-page count. The teacher reviews page screenshots, Markdown, and
figure labels, captions, descriptions, and panels before approving an
immutable version. Check a searchable PDF, scanned PDF, multi-column page,
table, and multi-panel figure before regular use.

The PDF, approved and draft Markdown, retrieval index, and separate figure images
are private GCS objects. Each version's `index.json` holds page-linked chunk
offsets and figure metadata; Supabase stores document title, tags, status, GCS
version pointers, and activity attachments. The class library searches title
and tags. `source_labels` such as `Figure 50.3A` live in the GCS index. A panel
label also includes the parent `Figure 50.3`, so all selected images in the
figure can be shown together. Teachers verify and correct labels in the editor.

Apply the migrations in their recorded order using the Supabase CLI. The
historical content tables are removed by the GCS migration sequence; the final
schema stores document content in GCS only. Run `npm run test:class-documents`
to verify page assembly, figure validation, caption edits, and retrieval index offsets.

The platform `Document-guided learning` template is hidden from classes by
default. A class enables it in its template library; teachers attach ready
documents when creating activities. Student turns retrieve a small set of
passages from approved GCS versions. The `display_content` action uses stable
figure references and an attempt-authorized image route, including public
activity attempts.



## Running hands-free multimodal conversations

Start the Next.js app. Select a Live model in AI settings and enable **Realtime conversation** in the activity's interaction settings. The app authorizes the attempt and issues a short-lived, single-use Gemini credential with a server-defined session configuration. The browser connects directly to Google's constrained Live WebSocket and sends completed transcript turns, tool requests and usage summaries to the app over HTTPS. The configured Google provider key remains on the server. Browser network policies must allow WebSocket connections to `generativelanguage.googleapis.com`.

When the screen wakes, the app checks the current connection. It attempts to reconnect using Gemini session resumption or the saved conversation when possible. If the browser stopped the microphone, select **Reconnect** to start it again. The same tab can retry unfinished usage reporting and release its previous connection immediately. A different active tab still owns its connection until it closes or the server lease expires. Pending cleanup uses tab session storage for identifiers and usage counts only.

## Reviewing AI requests and responses locally

Set `AI_INVOCATION_LOGGING_ENABLED=true` in `.env.local` and restart `npm run dev`.
In development, invocation payloads are saved locally by default:

```text
.local/ai-logs/<invocation-id>/request.json
.local/ai-logs/<invocation-id>/response.json
```

Requests contain the model, context, and serialized SDK request. Responses contain the serialized reply, usage, status, or failure details. Streaming responses are written after generation completes or fails. Existing secret redaction applies to local payloads.

Supabase still holds the `ai_invocations` index and usage metering. Storage-path fields have a `local:` prefix for local files. The `.local/` directory is Git-ignored and is not served by the app.

Set `AI_INVOCATION_LOG_STORAGE=gcs` to use cloud payload storage during development. Production always uses GCS when payload logging is enabled, even if this setting is `local`. Local payload storage does not require Firebase/GCS credentials. Disabling `AI_INVOCATION_LOGGING_ENABLED` stops payload capture without disabling usage metering.
