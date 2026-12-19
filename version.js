export const APP_VERSION = "0.3.177";
export const APP_CHANNEL = "production";

export const BUILD_ID = APP_VERSION;

export function appVersionLabel() {
  return `Version ${BUILD_ID}${APP_CHANNEL === "staging" ? " · Staging" : ""}`;
}
