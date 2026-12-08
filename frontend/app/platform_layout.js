// Presentation selection is independent of locale and the scientific engine.
export function resolvePresentation(platform, narrow) {
  if (platform === "android" || platform === "ios") {
    return { platform, layout: "mobile" };
  }
  return { platform: "web", layout: narrow ? "mobile" : "desktop" };
}

// Keep the existing mobile light chrome and selected desktop palette in sync.
export function syncViewportChrome(document, palette) {
  const mobile = document.documentElement.dataset.uiLayout === "mobile";
  const themeColor = document.querySelector?.('meta[name="theme-color"]');
  const colorScheme = document.querySelector?.('meta[name="color-scheme"]');
  if (themeColor) themeColor.content = mobile ? "#fffefa" : (palette?.getPropertyValue("--app-bg").trim() || "#10172b");
  if (colorScheme) colorScheme.content = mobile ? "light" : (palette?.getPropertyValue("--app-color-scheme").trim() || "dark light");
}

export function installPresentation(host = globalThis) {
  const root = host.document?.documentElement;
  if (!root || typeof host.matchMedia !== "function") return () => {};
  const narrow = host.matchMedia("(max-width: 760px)");
  const native = host.Capacitor?.isNativePlatform?.()
    ? host.Capacitor.getPlatform() : "web";
  const update = () => {
    const view = resolvePresentation(native, narrow.matches);
    root.dataset.uiPlatform = view.platform;
    root.dataset.uiLayout = view.layout;
    const palette = host.document.body && host.getComputedStyle?.(host.document.body);
    syncViewportChrome(host.document, palette);
  };
  update();
  narrow.addEventListener("change", update);
  return () => narrow.removeEventListener("change", update);
}

if (typeof document !== "undefined") installPresentation();
