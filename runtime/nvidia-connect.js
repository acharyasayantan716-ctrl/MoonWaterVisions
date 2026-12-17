// NVIDIA NIM connector. NVIDIA has no browser sign-in, so the visitor pastes a key.
// Calls go through this site's relay (api/nvidia.mjs) because NVIDIA blocks browser requests.
const ORIGIN = globalThis.location?.origin && globalThis.location.origin !== "null" ? globalThis.location.origin : "";

export class NvidiaConnect {
  static NAME = "NVIDIA NIM";
  static ROUTER = `${ORIGIN}/api/nvidia/v1`;
  static MODEL = "nvidia/nemotron-3.5-lightning-30b-a3b";
  static KEY_PREFIX = "nvapi-";
  static KEYS_PAGE_URL = "https://build.nvidia.com/settings/api-keys";

  /** True when the URL points at this site's NVIDIA relay. */
  static isRelay(router) {
    try {
      return new URL(router, ORIGIN || "http://localhost").pathname.replace(/\/+$/, "") === "/api/nvidia/v1";
    } catch {
      return false;
    }
  }
}
