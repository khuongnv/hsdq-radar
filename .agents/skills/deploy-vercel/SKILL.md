---
name: deploy-vercel
description: >-
  Automatically deploys this project to Vercel production at the domain
  hsdq-radar.vercel.app using the Vercel CLI. Use this skill when the user asks
  to deploy, publish, or release changes to Vercel or hsdq-radar.vercel.app.
---

# Deploy to Vercel (`hsdq-radar.vercel.app`)

Follow these steps to deploy the project to production on Vercel using the Vercel CLI.

## Target Configuration

- **Production Domain:** `https://hsdq-radar.vercel.app`
- **Project Name:** `hsdq-radar`
- **Config File:** `vercel.json`

## Steps

### 1. Pre-flight Checks

1. Verify Vercel CLI is available (use `vercel` if installed globally, otherwise `npx vercel`):
   ```powershell
   vercel --version
   ```
2. Verify authentication:
   ```powershell
   vercel whoami
   ```
   - If not logged in, stop and ask the user to authenticate with `vercel login` (or provide `VERCEL_TOKEN`).

### 2. Ensure Project Link

Check if `.vercel/project.json` exists in the workspace root.
- If it does not exist, link the workspace to the `hsdq-radar` project:
  ```powershell
  vercel link --yes --project hsdq-radar
  ```

### 3. Deploy to Production

Run the production deployment from the workspace root:
```powershell
vercel --prod --yes
```

Capture the resulting deployment URL (e.g., `https://hsdq-radar-<hash>.vercel.app`) from the CLI output.

### 4. Verify & Assign Domain Alias

`vercel --prod --yes` automatically assigns the project's production domain. If the output does not confirm `https://hsdq-radar.vercel.app` as the active alias, explicitly assign it:
```powershell
vercel alias set <deployment-url> hsdq-radar.vercel.app
```

### 5. Post-Deploy Verification

Verify the live site responds with HTTP 200:
```powershell
curl.exe -I https://hsdq-radar.vercel.app
```

Report the deployment status, live URL (`https://hsdq-radar.vercel.app`), and specific deployment URL to the user.
