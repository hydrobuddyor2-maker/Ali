import profiles from "./crop_profile_metadata.js";

const crops = [...new Set(Object.values(profiles).map(profile => profile.crop).filter(Boolean))];

export function bindCropSuggestions(input, i18n, bank = () => crops) {
  const list = document.createElement("datalist");
  list.id = input.id + "-crop-options";
  input.setAttribute("list", list.id);
  input.after(list);
  const picker = input.id === "landCrop" ? document.createElement("select") : null;
  if (picker) {
    picker.id = input.id + "-bank";
    picker.className = "land-crop-bank";
    input.closest("label").append(picker);
    picker.addEventListener("change", () => {
      if (!picker.value) return;
      input.value = picker.value;
      input.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
    input.addEventListener("input", () => {
      picker.value = input.value;
      if (!picker.value) picker.selectedIndex = 0;
    });
  }
  function refresh() {
    const locale = i18n.getLocale();
    const labels = [...new Set(bank())].map(value => {
      const key = "cropFilter.value." + value;
      const title = i18n.t(key);
      return [value, title === key ? value : title];
    });
    labels.sort((a, b) => a[1].localeCompare(b[1], locale));
    list.replaceChildren(...labels.map(([value, label]) => new window.Option(label, value)));
    if (picker) {
      picker.setAttribute("aria-label", i18n.t("science.crop"));
      picker.replaceChildren(new window.Option(i18n.t("stock.choose"), ""),
        ...labels.map(([value, label]) => new window.Option(label, value)));
      picker.value = input.value;
      if (!picker.value) picker.selectedIndex = 0;
    }
  }
  refresh();
  i18n.onLocaleChange(refresh);
  return refresh;
}
