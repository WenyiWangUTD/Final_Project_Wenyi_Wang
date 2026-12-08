require([
  "esri/Map",
  "esri/views/MapView",
  "esri/layers/FeatureLayer",
  "esri/widgets/Home",
  "esri/widgets/Legend",
  "esri/widgets/LayerList",
  "esri/widgets/Expand",
  "esri/widgets/Bookmarks",
  "esri/webmap/Bookmark",
  "esri/geometry/Extent",
  "esri/widgets/TimeSlider",
  "esri/widgets/FeatureTable"
], (
  Map, MapView, FeatureLayer, Home, Legend, LayerList, Expand, Bookmarks, Bookmark,
  Extent, TimeSlider, FeatureTable
) => {
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const allowedCategories = Array.from($("categorySelect").options).map(option => option.value);
  const requestedCategory = params.get("category");
  const requestedYear = Number(params.get("year"));
  const inlineRows = window.IC3_INLINE_DATA?.rows ?? [];
  const state = {
    year: requestedYear >= 2016 && requestedYear <= 2024 ? requestedYear : 2024,
    category: allowedCategories.includes(requestedCategory) ? requestedCategory : "All Core 8",
    summaries: {},
    selectedStateAbb: null,
    selectedStateName: null,
    trendMetric: "rate"
  };
  $("categorySelect").value = state.category;

  const overviewPopupTemplate = {
    title: "{STATE_NAME} · {year}",
    content: [{
      type: "fields",
      fieldInfos: [
        { fieldName: "core8_count", label: "Complaints", format: { digitSeparator: true, places: 0 } },
        { fieldName: "core8_rate_100k", label: "Rate per 100,000", format: { digitSeparator: true, places: 1 } },
        { fieldName: "core8_loss", label: "Reported loss", format: { digitSeparator: true, places: 0 } },
        { fieldName: "core8_loss_average", label: "Average loss per complaint", format: { digitSeparator: true, places: 0 } },
        { fieldName: "population_1", label: "Population", format: { digitSeparator: true, places: 0 } }
      ]
    }]
  };

  const typePopupTemplate = {
    title: "{STATE_NAME} · {year}",
    content: [{
      type: "fields",
      fieldInfos: [
        { fieldName: "crime_type", label: "Category" },
        { fieldName: "complaints", label: "Complaints", format: { digitSeparator: true, places: 0 } },
        { fieldName: "rate_100k", label: "Rate per 100,000", format: { digitSeparator: true, places: 1 } },
        { fieldName: "loss_usd", label: "Reported loss", format: { digitSeparator: true, places: 0 } },
        { fieldName: "population_1", label: "Population", format: { digitSeparator: true, places: 0 } }
      ]
    }]
  };

  const fillSymbol = color => ({
    type: "simple-fill",
    color,
    outline: { color: [120, 120, 120, 0.5], width: 0.6 }
  });

  function classBreakRenderer(field, breaks) {
    return {
      type: "class-breaks",
      field,
      defaultSymbol: fillSymbol([220, 220, 220, 0.7]),
      defaultLabel: "No data",
      classBreakInfos: breaks.map((item, index) => ({
        minValue: index === 0 ? 0 : breaks[index - 1].max,
        maxValue: item.max,
        label: item.label,
        symbol: fillSymbol(item.color)
      }))
    };
  }

  const overviewRenderer = classBreakRenderer("core8_rate_100k", [
    { max: 34.29065668, label: "15 – 34", color: [251, 233, 189, 1] },
    { max: 46.56201977, label: "> 34 – 46.5", color: [238, 177, 119, 1] },
    { max: 72.31393588, label: "> 46.5 – 72", color: [229, 139, 72, 1] },
    { max: 148.14184103, label: "> 72 – 148", color: [195, 93, 48, 1] },
    { max: 371.78859609, label: "> 148 – 371", color: [161, 47, 25, 1] }
  ]);

  const typeRenderer = classBreakRenderer("rate_100k", [
    { max: 4.41578522, label: "0 – 4.4", color: [239, 243, 255, 1] },
    { max: 10.05562732, label: "> 4.4 – 10", color: [189, 215, 231, 1] },
    { max: 23.88728006, label: "> 10 – 23.8", color: [107, 174, 214, 1] },
    { max: 122.56716668, label: "> 23.8 – 122", color: [49, 130, 189, 1] },
    { max: 287.9779236, label: "> 122 – 287", color: [8, 81, 156, 1] }
  ]);

  const overviewLayer = new FeatureLayer({
    url: "https://services2.arcgis.com/VNo0ht0YPXJoI4oE/arcgis/rest/services/IC3%20Core8%20Overview%20StateYear/FeatureServer/0",
    title: "All Core 8 complaints per 100,000",
    copyright: "FBI IC3 annual reports and U.S. Census population estimates",
    outFields: ["*"],
    definitionExpression: `year = ${state.year}`,
    renderer: overviewRenderer,
    popupTemplate: overviewPopupTemplate,
    visible: state.category === "All Core 8"
  });

  const typeLayer = new FeatureLayer({
    url: "https://services2.arcgis.com/VNo0ht0YPXJoI4oE/arcgis/rest/services/IC3%20Core8%20Type%20StateYear/FeatureServer/0",
    title: "Crime-type complaints per 100,000",
    copyright: "FBI IC3 annual reports and U.S. Census population estimates",
    outFields: ["*"],
    definitionExpression: `year = ${state.year} AND crime_type = '${state.category}'`,
    renderer: typeRenderer,
    popupTemplate: typePopupTemplate,
    visible: state.category !== "All Core 8"
  });

  const activeLayer = () => state.category === "All Core 8" ? overviewLayer : typeLayer;
  const map = new Map({ basemap: "gray-vector", layers: [overviewLayer, typeLayer] });
  const view = new MapView({
    container: "viewDiv",
    map,
    center: [-98.5, 39.5],
    zoom: 4,
    constraints: { minZoom: 3 },
    popup: { dockEnabled: true, dockOptions: { position: "top-right", breakpoint: false } },
    highlightOptions: { color: "#00b6ad", haloOpacity: 0.9, fillOpacity: 0.18 }
  });

  const home = new Home({ view });
  const legend = new Legend({ view, style: "card" });
  const layerList = new LayerList({ view });
  const bookmarks = new Bookmarks({
    view,
    bookmarks: [
      new Bookmark({ name: "Contiguous United States", extent: new Extent({ xmin:-13800000, ymin:2600000, xmax:-7300000, ymax:6500000, spatialReference:{ wkid:102100 } }) }),
      new Bookmark({ name: "West", extent: new Extent({ xmin:-14100000, ymin:3600000, xmax:-11100000, ymax:6500000, spatialReference:{ wkid:102100 } }) }),
      new Bookmark({ name: "Central", extent: new Extent({ xmin:-11400000, ymin:3000000, xmax:-9200000, ymax:6400000, spatialReference:{ wkid:102100 } }) }),
      new Bookmark({ name: "East", extent: new Extent({ xmin:-9600000, ymin:3000000, xmax:-7400000, ymax:6100000, spatialReference:{ wkid:102100 } }) })
    ]
  });
  view.ui.add(home, "top-left");
  view.ui.add(new Expand({ view, content: legend, group: "top-right", expandTooltip: "Legend" }), "top-right");
  view.ui.add(new Expand({ view, content: layerList, group: "top-right", expandTooltip: "Layers" }), "top-right");
  view.ui.add(new Expand({ view, content: bookmarks, group: "top-right", expandTooltip: "Bookmarks" }), "top-right");

  const timeSlider = new TimeSlider({
    container: "timeSlider",
    mode: "instant",
    fullTimeExtent: { start: new Date(2016, 0, 1), end: new Date(2024, 0, 1) },
    timeExtent: { start: new Date(state.year, 0, 1), end: new Date(state.year, 0, 1) },
    stops: { interval: { value: 1, unit: "years" } },
    playRate: 1100,
    loop: true
  });
  view.ui.add(timeSlider, "bottom-left");

  const featureTable = new FeatureTable({
    view,
    layer: activeLayer(),
    container: "tableDiv",
    visibleElements: { menu: true, selectionColumn: true },
    fieldConfigs: [
      { name: "STATE_NAME", label: "State" },
      { name: "core8_count", label: "Complaints", direction: "descending" },
      { name: "core8_rate_100k", label: "Rate per 100,000" },
      { name: "core8_loss", label: "Reported loss" },
      { name: "core8_loss_average", label: "Average loss" }
    ]
  });

  const overviewTableFields = [
    { name: "STATE_NAME", label: "State" },
    { name: "core8_count", label: "Complaints", direction: "descending" },
    { name: "core8_rate_100k", label: "Rate per 100,000" },
    { name: "core8_loss", label: "Reported loss" },
    { name: "core8_loss_average", label: "Average loss" }
  ];
  const typeTableFields = [
    { name: "STATE_NAME", label: "State" },
    { name: "complaints", label: "Complaints", direction: "descending" },
    { name: "rate_100k", label: "Rate per 100,000" },
    { name: "loss_usd", label: "Reported loss" }
  ];

  function escapeSql(value) { return String(value).replaceAll("'", "''"); }
  function setFilter() {
    const isOverview = state.category === "All Core 8";
    overviewLayer.definitionExpression = `year = ${state.year}`;
    typeLayer.definitionExpression = `year = ${state.year} AND crime_type = '${escapeSql(state.category)}'`;
    overviewLayer.visible = isOverview;
    typeLayer.visible = !isOverview;
    featureTable.highlightIds.removeAll();
    featureTable.layer = activeLayer();
    featureTable.fieldConfigs = isOverview ? overviewTableFields : typeTableFields;
    featureTable.refresh();
    $("tableTitle").textContent = `${state.category}, ${state.year}`;
    updateSummary();
    updateTrend();
  }

  function compactNumber(value) {
    return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(value);
  }
  function money(value) {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", notation: "compact", maximumFractionDigits: 1 }).format(value);
  }
  function updateSummary() {
    const summary = state.summaries[`${state.category}|${state.year}`];
    $("selectedYear").textContent = state.year;
    if (!summary) return;
    $("complaintsKpi").textContent = compactNumber(summary.complaints);
    $("lossKpi").textContent = money(summary.loss_usd);
    const top = summary.states[0];
    $("topStateKpi").textContent = top.state;
    $("topStateDetail").textContent = `${top.rate.toFixed(1)} complaints per 100,000`;
    const max = top.rate || 1;
    $("rankingChart").innerHTML = summary.states.slice(0, 5).map((item, index) => `
      <button class="rank-row" type="button" data-state="${item.abb}" aria-label="View ${item.state} trend">
        <span class="rank">${index + 1}</span>
        <strong>${item.abb}</strong>
        <span class="bar-track"><span class="bar-fill" style="width:${Math.max(4, item.rate / max * 100)}%"></span></span>
        <span class="value">${item.rate.toFixed(1)}</span>
      </button>`).join("");
  }

  const trendMetrics = {
    rate: { index: 6, label: "Complaints per 100,000", shortLabel: "Rate" },
    complaints: { index: 5, label: "Complaint count", shortLabel: "Complaints" },
    loss: { index: 7, label: "Reported loss", shortLabel: "Loss" }
  };

  function escapeXml(value) {
    return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
  }

  function formatTrendValue(value, metric, compact = false) {
    if (metric === "loss") {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        notation: compact ? "compact" : "standard",
        maximumFractionDigits: compact ? 1 : 0
      }).format(value);
    }
    if (metric === "rate") return new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 }).format(value);
    return new Intl.NumberFormat("en-US", {
      notation: compact ? "compact" : "standard",
      maximumFractionDigits: compact ? 1 : 0
    }).format(value);
  }

  function selectState(abb, name) {
    if (!abb) return;
    state.selectedStateAbb = abb;
    state.selectedStateName = name || inlineRows.find(row => row[0] === abb)?.[1] || abb;
    updateTrend();
  }

  function updateTrend() {
    const chart = $("trendChart");
    if (!state.selectedStateAbb) {
      $("trendHeading").textContent = "Select a state";
      $("trendContext").textContent = "Click a state on the map or in the table.";
      chart.innerHTML = '<p class="trend-empty">The chart will show 2016–2024 values for the selected state and complaint category.</p>';
      return;
    }

    const metric = trendMetrics[state.trendMetric];
    const rows = inlineRows
      .filter(row => row[0] === state.selectedStateAbb && row[3] === state.category)
      .sort((a, b) => a[2] - b[2]);
    if (!rows.length) {
      chart.innerHTML = '<p class="trend-empty">No trend data are available for this selection.</p>';
      return;
    }

    $("trendHeading").textContent = state.selectedStateName;
    $("trendContext").textContent = `${state.category}, ${metric.label}, 2016–2024`;

    const width = 286;
    const height = 178;
    const margin = { top: 18, right: 8, bottom: 30, left: 42 };
    const plotWidth = width - margin.left - margin.right;
    const plotHeight = height - margin.top - margin.bottom;
    const values = rows.map(row => Number(row[metric.index]) || 0);
    const maxValue = Math.max(...values, 1);
    const yMax = maxValue * 1.12;
    const x = index => margin.left + index * (plotWidth / Math.max(rows.length - 1, 1));
    const y = value => margin.top + plotHeight - (value / yMax) * plotHeight;
    const points = rows.map((row, index) => ({ year: row[2], value: values[index], x: x(index), y: y(values[index]) }));
    const path = points.map((point, index) => `${index ? "L" : "M"}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(" ");
    const selectedPoint = points.find(point => point.year === state.year);
    const yTicks = [0, yMax / 2, yMax];
    const yearLabels = points.filter((point, index) => index % 2 === 0 || index === points.length - 1);

    chart.innerHTML = `
      <svg viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(state.selectedStateName)}, ${escapeXml(state.category)}, ${escapeXml(metric.label)}, 2016 through 2024">
        ${yTicks.map(value => `<line class="trend-grid-line" x1="${margin.left}" x2="${width - margin.right}" y1="${y(value)}" y2="${y(value)}"></line>`).join("")}
        ${selectedPoint ? `<line class="trend-selected-line" x1="${selectedPoint.x}" x2="${selectedPoint.x}" y1="${margin.top}" y2="${margin.top + plotHeight}"></line>` : ""}
        ${yTicks.map(value => `<text class="trend-axis-label" x="${margin.left - 6}" y="${y(value) + 3}" text-anchor="end">${escapeXml(formatTrendValue(value, state.trendMetric, true))}</text>`).join("")}
        ${yearLabels.map(point => `<text class="trend-axis-label" x="${point.x}" y="${height - 8}" text-anchor="middle">${point.year}</text>`).join("")}
        <path class="trend-line" d="${path}"></path>
        ${points.map(point => `
          <circle class="trend-point${point.year === state.year ? " is-selected" : ""}" data-trend-year="${point.year}" cx="${point.x}" cy="${point.y}" r="${point.year === state.year ? 4.8 : 3.5}">
            <title>${point.year}: ${escapeXml(formatTrendValue(point.value, state.trendMetric))}</title>
          </circle>`).join("")}
        ${selectedPoint ? `<text class="trend-value-label" x="${selectedPoint.x}" y="${Math.max(11, selectedPoint.y - 9)}" text-anchor="middle">${escapeXml(formatTrendValue(selectedPoint.value, state.trendMetric, true))}</text>` : ""}
      </svg>`;

    chart.querySelectorAll("[data-trend-year]").forEach(point => {
      point.addEventListener("click", () => {
        const year = Number(point.dataset.trendYear);
        timeSlider.timeExtent = { start: new Date(year, 0, 1), end: new Date(year, 0, 1) };
      });
    });
  }

  if (window.IC3_INLINE_DATA?.summaries) {
    state.summaries = window.IC3_INLINE_DATA.summaries;
    updateSummary();
  } else {
    $("rankingChart").textContent = "Summary data could not be loaded.";
  }

  $("categorySelect").addEventListener("change", event => { state.category = event.target.value; setFilter(); });
  $("rankingChart").addEventListener("click", event => {
    const row = event.target.closest("[data-state]");
    if (!row) return;
    const match = state.summaries[`${state.category}|${state.year}`]?.states.find(item => item.abb === row.dataset.state);
    selectState(row.dataset.state, match?.state);
  });
  document.querySelectorAll("[data-trend-metric]").forEach(button => {
    button.addEventListener("click", () => {
      state.trendMetric = button.dataset.trendMetric;
      document.querySelectorAll("[data-trend-metric]").forEach(candidate => {
        const active = candidate === button;
        candidate.classList.toggle("is-active", active);
        candidate.setAttribute("aria-pressed", String(active));
      });
      updateTrend();
    });
  });
  timeSlider.watch("timeExtent", extent => {
    const nextYear = extent?.start?.getFullYear();
    if (nextYear && nextYear !== state.year) { state.year = nextYear; setFilter(); }
  });

  $("tableToggle").addEventListener("click", () => { $("tablePanel").hidden = false; $("tableToggle").hidden = true; featureTable.refresh(); });
  $("closeTable").addEventListener("click", () => { $("tablePanel").hidden = true; $("tableToggle").hidden = false; });
  $("aboutButton").addEventListener("click", () => $("aboutDialog").showModal());
  $("closeAbout").addEventListener("click", () => $("aboutDialog").close());
  $("aboutDialog").addEventListener("click", event => { if (event.target === $("aboutDialog")) $("aboutDialog").close(); });

  view.on("pointer-move", event => {
    view.hitTest(event, { include: [overviewLayer, typeLayer] }).then(result => {
      view.container.style.cursor = result.results.length ? "pointer" : "default";
    });
  });
  view.on("click", event => {
    view.hitTest(event, { include: [overviewLayer, typeLayer] }).then(result => {
      const hit = result.results.find(item => item.graphic?.attributes?.STATE_ABBR);
      if (hit) selectState(hit.graphic.attributes.STATE_ABBR, hit.graphic.attributes.STATE_NAME);
    });
  });
  featureTable.highlightIds.on("change", event => {
    if (event.added.length) {
      activeLayer().queryFeatures({ objectIds: event.added, returnGeometry: true }).then(result => {
        if (result.features[0]) {
          const feature = result.features[0];
          selectState(feature.attributes.STATE_ABBR, feature.attributes.STATE_NAME);
          view.goTo(feature.geometry, { zoom: 6 });
        }
      });
    }
  });
});
