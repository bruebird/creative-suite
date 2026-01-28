# creative-suite# creative-suite# creative-suite 

Bruebird Creative Suite - Hosting Guide. This is a professional-grade React/TypeScript frontend application. You can host it on your own server or any static hosting provider.

## 1. Prerequisites
- **Google Workspace Account**: To use direct sync features.
- **Google Cloud Project**: You need to create a project at [Google Cloud Console](https://console.cloud.google.com/).
  - Enable **Google Sheets API** and **Google Calendar API**.
  - Configure the **OAuth Consent Screen** (Internal for Workspace, or External for Gmail).
  - Create **OAuth 2.0 Client IDs** (Web application type).

## 2. Security & Hosting Requirements
- **SSL (HTTPS)**: Google's OAuth 2.0 (GIS) **requires** the app to be served over HTTPS. You must use an SSL certificate (e.g., Let's Encrypt).
- **Authorized Origins**: In the Google Cloud Console, add your domain (e.g., `https://your-suite.com`) to the "Authorized JavaScript origins" list.

## 3. How to Deploy
### Option A: Manual (Nginx/Apache)
1. Run `npm run build` (or your build command).
2. Upload the contents of the `/dist` or `/build` folder to your server's web root.
3. Configure your server to handle SPA routing (redirect all 404s to `index.html`).

### Option B: Docker (Recommended for Private Servers)
Use the provided `Dockerfile` to build a containerized version of the app:
```bash
docker build -t bruebird-suite .
docker run -d -p 80:80 bruebird-suite
```

## 4. Environment Variables
Ensure the following are configured during your build process:
- `process.env.API_KEY`: Your Google Gemini API Key.
- Update `services/googleAuthService.ts` with your **Google Client ID**.
