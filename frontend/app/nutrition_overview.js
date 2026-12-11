import { downloadFarmerText } from "./farmer_report.js";
import { workspaceHelp } from "./workspace_help.js";
const words = {
  en: ["Nutrition Engine","Manual nutrition · Fertilizer recipes","Recipe workspace","Not calculated","Calculation available","Water & treatment","Water analysis","Enter or load sample","RO & mixing","Not configured","Crop & growth profile","Cultivation","Substrate","Crop","Growth stage","Formula & fertilizer","Formula bank","matching formulas","Fertilizer bank","fertilizers","Solution & preparation","Final volume","Acid & pH","Water temperature","Preparation method","Direct / A/B / multi","Nutrient targets","Edit","Calculate","Report","Checks","Recipe history","No current calculation. Calculate first.","Preparation checks","Analytical uncertainty","Advanced chemistry","Nutrient comparison","Preparation plan","Copy report","Close","Calculating…"],
  fa: ["موتور تغذیه","تغذیه دستی · نسخه کودی","میز کار نسخه","محاسبه نشده","نتیجه محاسبه موجود است","آب و تصفیه","آزمایش آب","ورود یا بارگذاری نمونه","اسمز معکوس و اختلاط","تنظیم نشده","کشت و مرحله رشد","نوع کشت","بستر","گیاه","مرحله رشد","فرمول و کود","بانک فرمول","فرمول منطبق","بانک کود","کود","محلول و آماده‌سازی","حجم نهایی","اسید و pH","دمای آب","روش آماده‌سازی","مستقیم / A/B / چندمخزنی","اهداف عناصر","ویرایش","محاسبه","گزارش","کنترل‌ها","تاریخچه نسخه","ابتدا محاسبه را انجام دهید.","کنترل آماده‌سازی","عدم قطعیت تحلیلی","شیمی پیشرفته","مقایسه عناصر","برنامه آماده‌سازی","کپی گزارش","بستن","در حال محاسبه…"],
  de: ["Nährstoffmotor","Manuelle Ernährung · Düngerrezepte","Rezeptarbeitsplatz","Nicht berechnet","Berechnung vorhanden","Wasser & Aufbereitung","Wasseranalyse","Probe eingeben oder laden","RO & Mischung","Nicht konfiguriert","Kultur & Wachstum","Anbau","Substrat","Pflanze","Wachstumsphase","Formel & Dünger","Formelbank","passende Formeln","Düngerbank","Dünger","Lösung & Vorbereitung","Endvolumen","Säure & pH","Wassertemperatur","Vorbereitungsmethode","Direkt / A/B / Multi","Nährstoffziele","Bearbeiten","Berechnen","Bericht","Prüfungen","Rezeptverlauf","Zuerst berechnen.","Vorbereitungsprüfung","Messunsicherheit","Erweiterte Chemie","Nährstoffvergleich","Vorbereitungsplan","Bericht kopieren","Schließen","Berechnung…"],
  es: ["Motor de nutrición","Nutrición manual · Recetas de fertilizantes","Área de receta","Sin calcular","Cálculo disponible","Agua y tratamiento","Análisis de agua","Introducir o cargar muestra","RO y mezcla","Sin configurar","Cultivo y crecimiento","Cultivo","Sustrato","Planta","Etapa de crecimiento","Fórmula y fertilizante","Banco de fórmulas","fórmulas coincidentes","Banco de fertilizantes","fertilizantes","Solución y preparación","Volumen final","Ácido y pH","Temperatura del agua","Método de preparación","Directo / A/B / multi","Objetivos de nutrientes","Editar","Calcular","Informe","Controles","Historial de recetas","Calcule primero.","Control de preparación","Incertidumbre analítica","Química avanzada","Comparación de nutrientes","Plan de preparación","Copiar informe","Cerrar","Calculando…"],
  nl: ["Voedingsmotor","Handmatige voeding · Mestrecepten","Receptwerkruimte","Niet berekend","Berekening beschikbaar","Water en behandeling","Wateranalyse","Monster invoeren of laden","RO en mengen","Niet ingesteld","Teelt en groei","Teelt","Substraat","Gewas","Groeifase","Formule en meststof","Formulebank","passende formules","Meststoffenbank","meststoffen","Oplossing en bereiding","Eindvolume","Zuur en pH","Watertemperatuur","Bereidingsmethode","Direct / A/B / multi","Voedingsdoelen","Bewerken","Berekenen","Rapport","Controles","Receptgeschiedenis","Bereken eerst.","Bereidingscontrole","Meetonzekerheid","Geavanceerde chemie","Voedingsvergelijking","Bereidingsplan","Rapport kopiëren","Sluiten","Berekenen…"],
  zh: ["营养引擎","手动营养 · 肥料配方","配方工作区","尚未计算","计算结果可用","水质与处理","水质分析","输入或加载样本","反渗透与混合","未配置","作物与生长","种植方式","基质","作物","生长阶段","配方与肥料","配方库","匹配配方","肥料库","肥料","溶液与配制","最终体积","酸与 pH","水温","配制方式","直接 / A/B / 多罐","营养目标","编辑","计算","报告","检查","配方历史","请先计算。","配制检查","分析不确定性","高级化学","营养比较","配制计划","复制报告","关闭","正在计算…"],
};
const names = ["title","subtitle","workspace","uncalculated","calculated","waterGroup","water","waterHint","ro","notConfigured","cropGroup","cultivation","substrates","crop","stage","formulaGroup","formula","matching","fertilizer","fertilizers","solutionGroup","volume","acid","temperature","method","methods","targets","edit","calculate","report","checks","history","noResult","prepChecks","inventory","chemistry","comparison","prepPlan","copy","close","calculating"];
const elements = ["N_total","P","K","Ca","Mg","S","Fe","Mn","Zn","Cu","B","Mo"];
const cropKeys = ["cultivation","substrates","crop","stage"];
const q = id => document.getElementById(id);
const node = (tag, cls, value) => {
  const result = document.createElement(tag);
  if (cls) result.className = cls;
  if (value != null) result.textContent = value;
  return result;
};
function icon(symbol) {
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "dash-icon");
  svg.setAttribute("aria-hidden", "true");
  const use = document.createElementNS(svg.namespaceURI, "use");
  use.setAttribute("href", "#" + symbol);
  svg.append(use);
  return svg;
}
const extraWords = {
 en:["Advanced options","No matching documented formula. Change filters or enter targets manually.","Load a formula or enter nutrient targets first.","Select available fertilizers first.","Volume presets","Confirm volume"],
 fa:["تنظیمات تخصصی","فرمول مستند منطبق موجود نیست؛ فیلترها را تغییر دهید یا اهداف را دستی وارد کنید.","ابتدا فرمول را بارگذاری کنید یا اهداف عناصر را وارد کنید.","ابتدا کودهای موجود خود را انتخاب کنید.","حجم‌های پیشنهادی","تأیید حجم"],
 de:["Erweiterte Optionen","Keine passende Formel. Filter ändern oder Ziele eingeben.","Zuerst Formel laden oder Ziele eingeben.","Zuerst verfügbare Dünger wählen.","Volumenvorgaben","Volumen bestätigen"],
 es:["Opciones avanzadas","No hay fórmula compatible. Cambie filtros o introduzca objetivos.","Cargue una fórmula o introduzca objetivos.","Seleccione fertilizantes disponibles.","Volúmenes sugeridos","Confirmar volumen"],
 nl:["Geavanceerde opties","Geen passende formule. Wijzig filters of voer doelen in.","Laad een formule of voer doelen in.","Kies beschikbare meststoffen.","Volumevoorstellen","Volume bevestigen"],
 zh:["高级选项","无匹配配方，请更改筛选或手动输入目标。","先载入配方或输入目标。","先选择可用肥料。","预设体积","确认体积"],
};
export function mountNutritionOverview({ i18n, shell, solver, water, stocks, profiles, units, notifications, onLabIndustrialReview }) {
  const root = q("nutritionOverview");
  const sectionRoot = q("nutritionSections");
  const dialog = q("nutritionDetailDialog");
  const body = q("nutritionDetailBody");
  const t = key => (words[i18n.getLocale()] || words.en)[names.indexOf(key)] || key;
  const ex = i => (extraWords[i18n.getLocale()] || extraWords.en)[i];
  let moved = [];
  let cleanup = [];
  let returnPosition = null;
  let running = false;
  let scheduled = false;
  let reportRevision = 0;
  function section(number, title) {
    const panel = node("section", "nutrition-panel");
    const heading = node("h3");
    heading.append(node("span","nutrition-number",number),node("span","nutrition-text",t(title)));
    const grid = node("div","nutrition-grid");
    panel.append(heading,grid);
    sectionRoot.append(panel);
    return { heading, grid };
  }
  function tile(grid, key, tone, symbol, summary) {
    const button = node("button","nutrition-tile nutrition-" + tone);
    button.type = "button";
    button.dataset.nutritionAction = key;
    const badge = node("span","nutrition-icon");
    badge.append(icon(symbol));
    const labels = node("span","nutrition-label");
    labels.append(node("strong","nutrition-text",t(key)),node("small","nutrition-text",summary));
    button.append(badge,labels,node("span","nutrition-chevron","›"));
    grid.append(button);
  }
  function renderCrop(crop) {
    for (const [index,key] of cropKeys.entries()) {
      const source = q("cropFilter-" + key);
      const label = node("label","nutrition-choice nutrition-" + ["green","gold","green","purple"][index]);
      const badge = node("span","nutrition-icon");
      badge.append(icon(["home-sprout","home-layers","home-leaf","home-thermal"][index]));
      const content = node("span","nutrition-label");
      const select = node("select");
      select.id = "nutrition-" + key;
      select.dataset.nutritionCrop = key;
      select.setAttribute("aria-label",t(key));
      if (source) {
        select.replaceChildren(...Array.from(source.options, item => item.cloneNode(true)));
        select.value = source.value;
      }
      select.disabled = !source || source.options.length === 0;
      select.addEventListener("change",() => {
        source.value = select.value;
        source.dispatchEvent(new window.Event("change",{ bubbles: true }));
        refresh();
      });
      content.append(node("strong","nutrition-text",t(key)),select);
      label.append(badge,content);
      crop.append(label);
    }
  }
  function renderSolution() {
    const solution = section("04","solutionGroup").grid;
    const setup = (() => { try { return stocks.attachment; } catch { return null; } })();
    tile(solution,"volume","blue","home-drop",units.formatVolumeValue(units.litersToDisplayVolume(units.liters)) + " " + units.getVolumeUnitDefinition().symbol);
    tile(solution,"acid","purple","home-flask",setup?.irrigation_acid?.target_ph ?? "—");
    const waterTemperature=setup?.carrier_temperature?.temperature_c ?? setup?.irrigation_acid?.water_temperature_c;
    tile(solution,"temperature","gold","home-thermal",waterTemperature == null ? "— °C" : waterTemperature + " °C");
    const mode = q("stockDeliveryMode");
    tile(solution,"method","aqua","home-modules",setup?.mode ? mode.selectedOptions[0]?.textContent : t("methods"));
  }
  function refresh() {
    if (!shell.isActive("nutrition") && !dialog.open) return;
    root.querySelectorAll("[data-nutrition-text]").forEach(el => { el.textContent = t(el.dataset.nutritionText); });
    root.querySelectorAll("[data-nutrition-label]").forEach(el => el.setAttribute("aria-label",t(el.dataset.nutritionLabel)));
    root.querySelector("[data-nutrition-status]").textContent = t("workspace") + " · " + t(running ? "calculating" : solver.lastResult ? "calculated" : "uncalculated");
    root.querySelector('[data-nutrition-action="calculate"]').disabled = running;
    const active = document.activeElement;
    // A running selection must not lose focus when the live table refreshes.
    const activeCrop = active?.dataset?.nutritionCrop;
    sectionRoot.replaceChildren();
    const first = section("01","waterGroup").grid;
    const waterSelect = q("waterProfileSelect");
    const waterName = water.selectedProfile ? waterSelect.selectedOptions[0]?.textContent : "";
    tile(first,"water","blue","home-drop",waterName || t("waterHint"));
    tile(first,"ro","aqua","home-drop",water.osmosisPercent == null ? "—" : String(water.osmosisPercent) + "% RO");
    renderCrop(section("02","cropGroup").grid);
    const formula = section("03","formulaGroup").grid;
    const matching = Array.from(q("profileSelect").options).filter(o => o.value).length;
    tile(formula,"formula","green","icon-recipe",profiles.loadedSolutionName || matching + " " + t("matching"));
    tile(formula,"fertilizer","gold","home-flask",solver.allowedFertilizers.length + " / " + solver.fertilizerCount + " " + t("fertilizers"));
    renderSolution();
    const target = section("05","targets");
    target.heading.append(node("small","nutrition-unit","mg/L"));
    const edit = node("button","nutrition-edit",t("edit") + " ›");
    edit.type = "button";
    edit.dataset.nutritionAction = "targets";
    target.heading.append(edit);
    target.grid.classList.add("nutrition-targets");
    for (const [index,key] of elements.entries()) {
      const card = node("div","nutrition-target nutrition-target-" + index % 6);
      const input = q("solverTargetsTable").querySelector('input[data-target-key="' + key + '"]');
      const value = input?.getAttribute("aria-invalid") === "true" ? null : (input ? input.value.trim() || null : solver.targets[key]);
      card.append(node("b","",key === "N_total" ? "N" : key),node("strong","",value ?? "—"));
      target.grid.append(card);
    }
    if (activeCrop) sectionRoot.querySelector('[data-nutrition-crop="' + activeCrop + '"]')?.focus({ preventScroll: true });
  }
  function restore() {
    for (const reset of cleanup.splice(0).reverse()) reset();
    for (const { element, placeholder, hidden } of moved.reverse()) {
      placeholder.replaceWith(element);
      if (hidden) element.classList.add("is-hidden");
    }
    moved = [];
    body.replaceChildren();
  }
  function transfer(element, destination = body) {
    if (!element || moved.some(entry => entry.element === element)) return;
    const placeholder = document.createComment("nutrition original position");
    const hidden = element.classList.contains("is-hidden");
    element.before(placeholder);
    element.classList.remove("is-hidden");
    destination.append(element);
    moved.push({ element, placeholder, hidden });
  }
  function advanced(parent=body) {
    const details=node("details","nutrition-advanced");
    details.append(node("summary","",ex(0)));parent.append(details);return details;
  }
  function open(key, notice="") {
    if(!dialog.open) returnPosition=[document.scrollingElement,document.querySelector(".workspace"),document.body].filter(Boolean).map(el=>[el,el.scrollTop]);
    restore();
    const revision = ++reportRevision;
    dialog.dataset.navigationKey = key;
    q("nutritionDetailTitle").textContent = t(key);
    if(notice)body.append(node("p","nutrition-notice",notice));
    if(key==="formula"){
      const section=q("profileSection");transfer(section);
      const select=q("profileSelect"),originalSize=select.getAttribute("size");
      const note=node("p","hint");select.before(note);
      const update=()=>{note.textContent=Array.from(select.options).some(o=>o.value)?"":ex(1);select.size=Math.min(7,Math.max(2,select.options.length));};
      update();const watch=new window.MutationObserver(update);watch.observe(select,{childList:true});
      cleanup.push(()=>{watch.disconnect();note.remove();if(originalSize===null)select.removeAttribute("size");else select.setAttribute("size",originalSize);});
      const options=advanced(section);
      transfer(q("cropProfileFilters"),options);
      transfer(q("profileName").closest(".water-control-group"),options);
      transfer(q("solverProfileActions"),options);
    }else if(key==="fertilizer"){
      const panel=q("solverAllowedFertilizers").closest(".solver-panel");transfer(panel);
      const options=advanced(panel);
      for(const id of ["solverRecommend","solverAutoRecommend","solverAllowedFromRecipe"]){
        const element=q(id);transfer(element.closest("label")||element,options);
      }
    }
    else if (key === "targets") transfer(q("solverTargetsTable").closest(".solver-panel"));
    else if(key==="volume"){
      transfer(q("configLitersStatus"));transfer(q("configVolumeUnit").closest("label"));
      const presets=node("div","nutrition-volume-presets");presets.append(node("p","",ex(4)));
      for(const liters of [100,500,1000,2000,5000]){
        const button=node("button","btn btn--outline",String(liters)+" L");button.type="button";
        button.addEventListener("click",()=>{const input=q("configLiters");input.value=units.formatVolumeValue(units.litersToDisplayVolume(liters));input.dispatchEvent(new Event("input",{bubbles:true}));});
        presets.append(button);
      }
      const done=node("button","btn btn--solver-primary",ex(5));done.type="button";
      done.addEventListener("click",()=>{const input=q("configLiters");if(units.displayVolumeToLiters(input.value)>0){input.dispatchEvent(new Event("change",{bubbles:true}));dialog.close();}else input.focus();});
      body.append(presets,done);
    }
    else if (["acid","temperature","method"].includes(key)) {
      for (const element of stocks.manualSetupNodes(key)) transfer(element);
      if(key==="temperature")body.querySelectorAll(".stock-temperature-advanced,#stockExplicitPoints").forEach(d=>d.open=false);
    } else if (key === "report") {
      if (!solver.lastResult) {
        body.append(node("p","hint",t("noResult")));
        const calculate=node("button","btn btn--solver-primary",t("calculate"));calculate.type="button";
        calculate.addEventListener("click",()=>{dialog.close();restore();root.querySelector('[data-nutrition-action="calculate"]').click();});body.append(calculate);
      } else {
        const result = solver.lastResult;
        const output = node("pre","nutrition-printable",t("calculating"));
        body.append(output);
        solver.buildPrintableReport().then(text => {
          if (revision !== reportRevision || !dialog.open || solver.lastResult !== result) return;
          output.textContent = text || t("noResult");
          if (!text) return;
          const copy = node("button","btn btn--outline",t("copy"));
          copy.type = "button";
          copy.addEventListener("click",() => { if (solver.lastResult === result) void notifications.copyText(text); });
          const download = node("button","btn btn--outline",i18n.t("tissue.manualDownload"));
          download.type = "button";
          download.addEventListener("click", () => { if (solver.lastResult === result) downloadFarmerText(text, "nutrition"); });
          const comparison = node("button", "btn btn--outline", t("comparison"));
          comparison.type = "button";
          comparison.addEventListener("click", () => {
            open("comparison");
          });
          const commands = node("div", "nutrition-report-actions");
          commands.append(download, copy, comparison);
          body.insertBefore(commands, output);
          if (solver.canReviewLabResult) {
            const review = node("button","btn btn--outline",i18n.t("tissue.industrialReview"));
            review.type = "button";
            review.addEventListener("click", () => { if (solver.lastResult === result) { dialog.close(); restore(); void onLabIndustrialReview(); } });
            commands.append(review);
          }
        }).catch(error => {
          if (revision === reportRevision && dialog.open) {
            output.textContent = String(error.message || error);
            notifications.reportError(error,i18n.t("errors.copyFailed"));
          }
        });
      }
    } else if(key==="comparison"){
      transfer(q("solverTargetsResultsTable").closest(".solver-panel"));
    } else if(key==="inventory"||key==="chemistry"){
      const section=q(key==="inventory"?"solverInventory":"solverSolutionChemistry");
      const wasOpen=section.open;transfer(section);section.open=true;cleanup.push(()=>{section.open=wasOpen;});
    } else if (key === "checks") {
      const choices = [["comparison",()=>open("comparison")],["inventory",()=>open("inventory")],["chemistry",()=>open("chemistry")],["prepPlan",()=>q("makeSolverStocks").click()]];
      for (const [label,action] of choices) {
        const button = node("button","btn btn--outline",t(label));
        button.type = "button";
        if (label === "prepPlan") button.disabled = !solver.canApplyResult;
        if(label==="comparison"&&!solver.lastResult)button.disabled=true;
        button.addEventListener("click",()=>{if(label==="prepPlan"){dialog.close();restore();}action();});
        body.append(button);
      }
      if (!solver.lastResult) body.append(node("p","hint",t("noResult")));
    }
    workspaceHelp(body, "nutrition." + (["acid","temperature","method"].includes(key) ? "preparation" : key), i18n.getLocale(), { inside: true });
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop=0;body.scrollTop=0;
    dialog.querySelector("header button")?.focus({preventScroll:true});
    window.requestAnimationFrame(()=>{if(dialog.open&&revision===reportRevision){dialog.scrollTop=0;body.scrollTop=0;}});
  }
  dialog.addEventListener("close",() => {
    if (dialog.open) return;
    reportRevision++;
    restore();
    refresh();
    const position=returnPosition;returnPosition=null;
    if(shell.isActive('nutrition')&&position)window.requestAnimationFrame(()=>{if(!dialog.open)for(const [el,top] of position)el.scrollTop=top;});
  });
  dialog.addEventListener("agrinest:dialog-replay",event => {
    event.preventDefault();
    open(event.detail);
  });
  root.addEventListener("click",async event => {
    const key = event.target.closest("[data-nutrition-action]")?.dataset.nutritionAction;
    if (!key) return;
    if (key === "history") shell.show("reports");
    else if (key === "water" || key === "ro") {
      shell.show("water");
      if (key === "ro") window.setTimeout(()=>q("osmosisPercent").focus(),0);
    } else if (key === "calculate") {
      if (running) return;
      if(!solver.hasWueDraft&&!Object.entries(solver.targets).some(([k,v])=>!["Na","Cl"].includes(k)&&Number.isFinite(v))){open("formula",ex(2));return;}
      if(!solver.allowedFertilizers.length){open("fertilizer",ex(3));return;}
      running = true;
      refresh();
      let result;
      try { result = await solver.runSolve({ allowAutoApply:false }); }
      finally { running = false; refresh(); }
      if (result && result === solver.lastResult && shell.isActive("nutrition")) open("report");
    } else open(key);
  });
  function queueRefresh() {
    if (scheduled || (!shell.isActive("nutrition") && !dialog.open)) return;
    scheduled = true;
    window.requestAnimationFrame(()=>{ scheduled = false; refresh(); });
  }
  const observer = new window.MutationObserver(queueRefresh);
  for (const id of ["profileSelect","solverTargetsTable","solverAllowedCount","solverTargetsResultsTable","profileName","cropProfileFilters"]) {
    observer.observe(q(id),{ childList:true,subtree:true,characterData:true });
  }
  document.addEventListener("input",event => { if (!root.contains(event.target)) queueRefresh(); });
  document.addEventListener("change",event => { if (!root.contains(event.target)) queueRefresh(); });
  i18n.onLocaleChange(() => {
    if (!dialog.open) return;
    const key = dialog.dataset.navigationKey;
    q("nutritionDetailTitle").textContent = t(key);
    workspaceHelp(body, "nutrition." + (["acid","temperature","method"].includes(key) ? "preparation" : key), i18n.getLocale(), { inside: true });
  });
  return { refresh };
}
