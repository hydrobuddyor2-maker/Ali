import { storageGet, storageSet } from "./storage.js";

// Keep provisional form text separate from saved samples and scientific results.
export function bindFormDraft(key, root, controls, { onFailure = () => {} } = {}) {
  const fields = () => Object.entries(typeof controls === "function" ? controls() : controls);
  const saved = storageGet(key, null);
  let failed = false;

  function restore(name) {
    const field = fields().find(([key]) => key === name)?.[1];
    const value = saved?.[name];
    if (!field || typeof value !== "string") return;
    if (field.tagName === "SELECT" && !Array.from(field.options).some(option => option.value === value)) return;
    field.value = value;
  }

  function save() {
    const values = Object.fromEntries(fields().map(([name, input]) => [name, input.value]));
    const savedSuccessfully = storageSet(key, values);
    if (!savedSuccessfully && !failed) onFailure();
    failed = !savedSuccessfully;
  }

  for (const [name] of fields()) restore(name);
  function onEdit(event) {
    if (fields().some(([, input]) => input === event.target)) save();
  }
  root.addEventListener("input", onEdit);
  root.addEventListener("change", onEdit);
  return { restore, save };
}

export function draftFields(ids) {
  return Object.fromEntries(ids.map(id => [id, document.getElementById(id)]));
}
