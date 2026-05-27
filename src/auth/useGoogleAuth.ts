import * as Google from "expo-auth-session/providers/google";
import * as WebBrowser from "expo-web-browser";

WebBrowser.maybeCompleteAuthSession();

const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID;
const androidClientId = process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;
const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID;

export const googleAuthConfigured = Boolean(iosClientId || androidClientId || webClientId);

// Placeholder client IDs so Google.useAuthRequest can initialise even when the
// app is running in mock mode. They are never used to make a real OAuth call —
// callers must check `configured` before invoking `promptAsync()`.
const PLACEHOLDER_CLIENT_ID = "000000000000-placeholder.apps.googleusercontent.com";

export function useGoogleAuth() {
  const [request, response, promptAsync] = Google.useAuthRequest({
    iosClientId: iosClientId || PLACEHOLDER_CLIENT_ID,
    androidClientId: androidClientId || PLACEHOLDER_CLIENT_ID,
    webClientId: webClientId || PLACEHOLDER_CLIENT_ID,
  });
  return { request, response, promptAsync, configured: googleAuthConfigured };
}
