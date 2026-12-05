# Grow Hub

Grow Hub is a small-business support website with a Node.js backend and SQLite database. The backend uses Node's built-in SQLite module; Capacitor packages are used only to build the Android app.

## Run locally

Use Node.js 22.5 or newer. To enable generated AI replies locally, get a Groq API key from [GroqCloud](https://console.groq.com/keys), then set it in PowerShell before starting the app:

```powershell
$env:GROWHUB_AI_MODE = "external"
$env:GROQ_API_KEY = "YOUR_GROQ_API_KEY"
$env:GROQ_MODEL = "llama-3.3-70b-versatile"
npm start
```

Open <http://127.0.0.1:8000>. Keep the terminal running while you use the site. Stop the server with Ctrl+C. Do not open HTML files directly with `file://`; registration, directory and support-data pages use the local API.

The floating Grow Hub Local AI assistant appears on every page and is the default. It needs no API key, provider account, or internet connection to an AI service. It searches the public page text and current SQLite schemes/bank catalogue, ranks relevant matches using the current question and recent conversation, and returns relevant official links and next steps in English or Hindi. This is a local retrieval assistant rather than a general-purpose language model; it answers from site data and asks for business details when they are needed to narrow recommendations. `/api/assistant/status` reports local mode by default. To opt into external generated AI, set `GROWHUB_AI_MODE=external` and configure a provider key: Groq (`GROQ_API_KEY`, default model `llama-3.3-70b-versatile`), Gemini (`GEMINI_API_KEY`, default model `gemini-3.8-flash`), or OpenAI (`OPENAI_API_KEY`, default model `gpt-4.1-mini`). Groq is tried first, followed by Gemini and OpenAI; the local assistant is used automatically if configured providers fail. External provider availability, usage limits, and any charges are controlled by the provider account. Do not include passwords, Aadhaar, bank details, or other sensitive information. Chat history is not saved by Grow Hub, and local mode does not send messages to external AI providers. The assistant does not receive member profiles or contact details and must direct users to official sources for changing terms.

SQLite is created at `data/growhub.sqlite3` on first run. Existing Grow Hub SQLite files are migrated in place. Set `GROWHUB_DB_PATH` to use another database.

## Android app

The Android app packages the existing static HTML, CSS and JavaScript locally; there is no separate frontend compilation step. The Node.js server and SQLite database stay hosted separately and are not included in the APK.

The app is configured to use `https://grow-hub-w58g.onrender.com` through `window.GROWHUB_API_BASE_URL` in `frontend/growhub-api.js`. The live service has been verified to allow credentialed requests from the exact Capacitor origin `https://localhost`; health, schemes, banks, promotions and assistant requests responded successfully. The assistant currently uses Grow Hub Local AI; no external AI provider is configured. Keep `GROWHUB_ALLOWED_ORIGINS=https://localhost` set in the Render service and store any optional provider keys there, never in the app.

Requirements: Node.js 22.5–24, JDK 21, Android Studio, Android SDK Platform 35 or newer, and Android SDK Build-Tools. Set Android Studio's **Gradle JDK** to JDK 21 before building. Install dependencies and synchronize the local web assets/plugins:

```powershell
npm ci
npx cap sync android
npx cap open android
```

In Android Studio, build with **Build → Build Bundle(s) / APK(s) → Build APK(s)**. The debug APK is written to `android/app/build/outputs/apk/debug/app-debug.apk`. To build and install from PowerShell instead:

```powershell
$env:JAVA_HOME = "C:\Path\To\jdk-21"
$env:PATH = "$env:JAVA_HOME\bin;$env:PATH"
Push-Location android
.\gradlew.bat assembleDebug
Pop-Location
adb install -r .\android\app\build\outputs\apk\debug\app-debug.apk
```

The Android project uses package ID `com.growhub.app`. Run `npx cap sync android` again after changing the frontend or Capacitor configuration. Android Studio and an SDK are required to produce/install the APK; an APK is not checked into this repository.

## Render demo deployment

This repository includes a free Render Blueprint in `render.yaml`. Push the project to a GitHub repository, create a Render account, choose **New → Blueprint**, connect the repository, and deploy the `grow-hub` web service. Render builds it by running the test suite, starts it with `npm start`, and checks `/api/health`. After deployment, Render provides an `https://...onrender.com` URL. Free services can take about a minute to wake after inactivity.

**Demo only:** Render Free uses an ephemeral filesystem. The SQLite database, including accounts, business profiles and messages, can be erased whenever the service restarts, spins down or redeploys. Do not enter real personal or business data and do not rely on this demo to retain registrations or messages. Use test information only until persistent storage and production account/privacy protections are set up. Grow Hub Local AI works on Render without provider keys. External generated AI is optional: set `GROWHUB_AI_MODE=external` and add a provider key such as `GROQ_API_KEY` as a Render secret, then redeploy. Never put provider keys in frontend code, this repository, or chat messages.

## Business registration

The detailed registration creates a Grow Hub account and business profile together. It captures business and owner name, email, password, Indian mobile, legal structure, business sector and stage, establishment year, Udyam and GSTIN identifiers, address, city, state/UT, PIN code, website, employee band, turnover band, initial investment band, description and profile/privacy consent. Passwords are stored as scrypt hashes; the session token is stored hashed in SQLite and sent to the browser only in an HttpOnly, SameSite=Strict cookie. Passwords must be 12–128 characters. Sign in at the Community page after creating the account.

The member-only business directory lists business name, sector, city, state and description for each account-linked profile. Email, mobile, street address, tax IDs and financial bands are excluded from directory and messaging API responses. Members contact each other with private in-app messages and can reply from their conversation inbox. Contact details are never published. The former anonymous registration endpoints return `410 Gone`; create an account through the business registration form.

The schemes page lists eight official government programme/resource records, and the credit page shows programme links plus nine public/private bank websites from SQLite. Search and category/programme filters are interactive. Live interest rates and loan approvals are not represented; verify current scheme requirements, eligibility and lender terms on each official portal.

The PMMY and PMEGP cards link to the myScheme homepage because their scheme-specific detail URLs currently return an error; search for the programme on myScheme after opening it.

All pages include a shared dark/light appearance switch and English/Hindi language selector. Theme and language preferences are saved in the visitor's browser; Hindi is applied to the main navigation, common headings, form labels, scheme and bank cards, and interface messages. Scheme search accepts both English and Hindi terms.

The Other Opportunities cards open official destinations in the current tab instead of pop-up windows. Government tenders link to the Government of India eProcurement system; Market Expansion links to DGFT Trade Connect; training links to Skill India Digital Hub; digital commerce links to ONDC; exhibitions link to ITPO. Funding discovery links to myScheme, where visitors can search for suitable schemes. External sites may still be unavailable on some networks.

## Tests

```powershell
npm test
```

## Deployment and privacy

This is a local development starter, not a public production deployment. The app binds to `127.0.0.1` by default. Account email is not verified and password reset, account deletion, admin moderation, encryption at rest, and automated message-retention controls are not implemented. Login attempts are rate-limited in process memory; limits reset when the server restarts. Configure `GEMINI_API_KEY` and any optional `OPENAI_API_KEY` as server-side secrets; never place them in frontend code or commit them. Do not collect real customer data before adding persistent storage, persistent rate limiting, email verification/recovery, backups, moderation/reporting, and a data-retention policy.
