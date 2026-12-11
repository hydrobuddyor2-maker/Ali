import profiles from "./crop_profile_metadata.js";

const crops = [...new Set(Object.values(profiles).map(profile => profile.crop).filter(Boolean))];

// Field identification only, not a bank of nutrient prescriptions.
const fieldCrops = {
 wheat:["Wheat","گندم","Weizen","Trigo","Tarwe","小麦"],
 barley:["Barley","جو","Gerste","Cebada","Gerst","大麦"],
 maize:["Maize","ذرت","Mais","Maíz","Maïs","玉米"],
 rice:["Rice","برنج","Reis","Arroz","Rijst","水稻"],
 cotton:["Cotton","پنبه","Baumwolle","Algodón","Katoen","棉花"],
 potato:["Potato","سیب‌زمینی","Kartoffel","Patata","Aardappel","马铃薯"],
 onion:["Onion","پیاز","Zwiebel","Cebolla","Ui","洋葱"],
 pistachio:["Pistachio","پسته","Pistazie","Pistacho","Pistache","开心果"],
 datePalm:["Date palm","نخل خرما","Dattelpalme","Palmera datilera","Dadelpalm","海枣"],
 citrus:["Citrus","مرکبات","Zitrusfrüchte","Cítricos","Citrus","柑橘"],
 grape:["Grape","انگور","Weintraube","Uva","Druif","葡萄"],
 apple:["Apple","سیب","Apfel","Manzana","Appel","苹果"],
 pomegranate:["Pomegranate","انار","Granatapfel","Granada","Granaatappel","石榴"],
 olive:["Olive","زیتون","Olive","Oliva","Olijf","橄榄"],
 saffron:["Saffron","زعفران","Safran","Azafrán","Saffraan","藏红花"],
 alfalfa:["Alfalfa","یونجه","Luzerne","Alfalfa","Luzerne","苜蓿"],
 chickpea:["Chickpea","نخود","Kichererbse","Garbanzo","Kikkererwt","鹰嘴豆"],
 lentil:["Lentil","عدس","Linse","Lenteja","Linze","扁豆"],
 sunflower:["Sunflower","آفتابگردان","Sonnenblume","Girasol","Zonnebloem","向日葵"],
 rapeseed:["Rapeseed","کلزا","Raps","Colza","Koolzaad","油菜"],
 watermelon:["Watermelon","هندوانه","Wassermelone","Sandía","Watermeloen","西瓜"],
 sugarBeet:["Sugar beet","چغندرقند","Zuckerrübe","Remolacha azucarera","Suikerbiet","甜菜"],
};
const locales=["en","fa","de","es","nl","zh"];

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
      input.value = picker.selectedOptions[0].textContent;
      input.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
    input.addEventListener("input", () => {
      picker.value = [...picker.options].find(o=>o.value===input.value||o.textContent===input.value)?.value || "";
      if (!picker.value) picker.selectedIndex = 0;
    });
  }
  function refresh() {
    const locale = i18n.getLocale();
    const values = picker ? [...bank(), ...Object.keys(fieldCrops)] : bank();
    const labels = [...new Set(values)].map(value => {
      const key = "cropFilter.value." + value;
      const title = i18n.t(key);
      const fieldTitle=picker&&fieldCrops[value]?.[Math.max(0,locales.indexOf(locale))];
      return [value, fieldTitle || (title === key ? value : title)];
    });
    labels.sort((a, b) => a[1].localeCompare(b[1], locale));
    list.replaceChildren(...labels.map(([value, label]) => new window.Option(label, value)));
    if (picker) {
      picker.setAttribute("aria-label", i18n.t("science.crop"));
      picker.replaceChildren(new window.Option(i18n.t("stock.choose"), ""),
        ...labels.map(([value, label]) => new window.Option(label, value)));
      picker.value = [...picker.options].find(o=>o.value===input.value||o.textContent===input.value)?.value || "";
      if (!picker.value) picker.selectedIndex = 0;
    }
  }
  refresh();
  i18n.onLocaleChange(refresh);
  return refresh;
}
