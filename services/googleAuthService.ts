/**
 * Google Auth Service
 * Manages OAuth 2.0 tokens and client initialization for Google Workspace.
 */

declare const google: any;

/** 
 * SELF-HOSTING STEP: 
 * Replace this placeholder with the Client ID generated from your 
 * Google Cloud Console (https://console.cloud.google.com/)
 */
const CLIENT_ID = 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com';

const SCOPES = 'https://www.googleapis.com/auth/spreadsheets https://www.googleapis.com/auth/calendar.events';

let tokenClient: any = null;
let accessToken: string | null = null;

export const initGoogleAuth = () => {
  return new Promise<void>((resolve) => {
    if (typeof google === 'undefined') {
      console.warn('Google GIS library not loaded yet.');
      return;
    }

    if (CLIENT_ID === 'YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com') {
      console.warn('Bruebird: Google Client ID is still using the placeholder. Workspace sync will not function.');
    }

    tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: CLIENT_ID,
      scope: SCOPES,
      callback: (response: any) => {
        if (response.error !== undefined) {
          throw response;
        }
        accessToken = response.access_token;
        resolve();
      },
    });
    resolve();
  });
};

export const connectWorkspace = () => {
  return new Promise<string>((resolve, reject) => {
    if (!tokenClient) {
      reject('Google Auth not initialized');
      return;
    }

    tokenClient.callback = (response: any) => {
      if (response.error) {
        reject(response.error);
      } else {
        accessToken = response.access_token;
        resolve(accessToken);
      }
    };

    tokenClient.requestAccessToken({ prompt: 'consent' });
  });
};

export const getAccessToken = () => accessToken;

export const isWorkspaceConnected = () => !!accessToken;
