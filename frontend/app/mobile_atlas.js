import { renderAtlasSoilHistory } from "./soil_atlas_history.js";
import { SOIL_SAMPLE_CHANGE } from "./soil_lab_samples.js";
import { bindViewport, zoomBounds } from "./gestures.js";
export function mountMobileAtlas({ i18n, landAssessment, onSelection = () => {} }) {
  const byId = id => document.getElementById(id);
  const picker = byId("atlasRecords");
  const frame = byId("atlasMapFrame");
  const viewport = byId("atlasViewport");
  const image = byId("atlasMapImage");
  const source = byId("atlasMapSource");
  const status = byId("atlasStatus");
  const zoomIn = byId("atlasZoomIn");
  const zoomOut = byId("atlasZoomOut");
  const maxZoom = 3;
  let fields = [];
  let allRecords = [];
  let archiveAvailable = true;
  let zoom = 1;

  const selectedField = () => fields.find(record => record.id === picker.value);
  function setZoom(value, point) {
    const next = zoomBounds(value, 1, maxZoom);
    const rect = viewport.getBoundingClientRect();
    const x = point ? point.x - rect.left : viewport.clientWidth / 2;
    const y = point ? point.y - rect.top : viewport.clientHeight / 2;
    const centerX = (viewport.scrollLeft + x) / zoom;
    const centerY = (viewport.scrollTop + y) / zoom;
    zoom = next;
    viewport.dataset.viewportZoomed = zoom > 1 ? "true" : "false";
    image.style.width = `${zoom * 100}%`;
    image.style.height = `${zoom * 100}%`;
    viewport.scrollLeft = centerX * zoom - x;
    viewport.scrollTop = centerY * zoom - y;
    zoomIn.disabled = zoom === maxZoom;
    zoomOut.disabled = zoom === 1;
  }

  function showImage(src, kind, label) {
    if (!src) image.removeAttribute("src");
    else if (image.getAttribute("src") !== src) image.src = src;
    frame.dataset.mapKind = kind;
    source.textContent = label;
  }

  function render() {
    const field = selectedField();
    const map = field?.data?.kind === "worldcover" ? field.data : null;
    const format = new Intl.NumberFormat(i18n.getLocale(), { maximumFractionDigits: 2 });
    byId("atlasFieldCount").textContent = archiveAvailable ? format.format(fields.length) : "—";
    byId("atlasFieldArea").textContent = field ? format.format(field.field.area_ha) + " ha" : "—";
    byId("atlasFieldCrop").textContent = field?.field.crop || "—";
    if (map) showImage(map.image, "field", `${i18n.t("land.world")} · ${map.year}`);
    else showImage(null, "example", i18n.t("home.unavailable"));
    renderAtlasSoilHistory(byId("atlasSoilHistory"), field, allRecords, i18n);
    onSelection(field);
    status.textContent = !archiveAvailable ? i18n.t("land.storageFailed")
      : field ? field.field.name : i18n.t("land.empty");
  }

  function setRecords(records, selectedId) {
    const previous = selectedField();
    allRecords = records ?? [];
    const groups = new Map();
    const fieldKey = ({ field }) => JSON.stringify([field.name, field.box]);
    for (const record of records ?? []) {
      const key = fieldKey(record);
      const candidate = groups.get(key);
      if (!candidate || (candidate.data?.kind !== "worldcover" && record.data?.kind === "worldcover")) {
        groups.set(key, record);
      }
    }
    archiveAvailable = records !== null;
    fields = Array.from(groups.values());
    picker.replaceChildren(...fields.map(record => new window.Option(record.field.name, record.id)));
    picker.disabled = fields.length === 0;
    const chosen = records?.find(record => record.id === selectedId) || previous;
    if (chosen) {
      const matching = groups.get(fieldKey(chosen));
      if (matching) picker.value = matching.id;
    }
    if (previous?.id !== selectedField()?.id) setZoom(1);
    render();
  }

  function markUnavailable() {
    archiveAvailable = false;
    render();
  }

  function openDetails(route) {
    const fieldId = picker.value || undefined;
    const target = {
      "map-layers": "landLayer",
      "map-center": "landLon",
      "map-add": "landName",
      "map-details": "landName",
      "map-report": fieldId ? "landOutput" : "landRecords",
    }[route];
    const newField = route === "map-add";
    void landAssessment.open({ fieldId: newField ? undefined : fieldId, newField, target });
  }

  bindViewport(viewport, {
    enabled: () => frame.dataset.mapKind === "field" && !document.querySelector("dialog[open]"),
    onZoom: (factor, point) => setZoom(zoom * factor, point),
    onPan: (dx, dy) => { viewport.scrollLeft -= dx; viewport.scrollTop -= dy; },
    onHold: () => openDetails("map-details"),
    onReset: () => setZoom(1),
  });
  picker.addEventListener("change", () => { setZoom(1); render(); });
  zoomIn.addEventListener("click", () => setZoom(zoom + 0.5));
  zoomOut.addEventListener("click", () => setZoom(zoom - 0.5));
  byId("atlasRecenter").addEventListener("click", () => setZoom(1));
  image.addEventListener("error", () => {
    if (frame.dataset.mapKind === "field") {
      showImage(null, "example", i18n.t("home.unavailable"));
      status.textContent = i18n.t("land.providerUnavailable");
    }
  });
  window.addEventListener(SOIL_SAMPLE_CHANGE, render);
  setZoom(1);

  return { setRecords, markUnavailable, openDetails, refreshLocale: render };
}
