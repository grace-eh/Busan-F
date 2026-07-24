const header = document.querySelector("#site-header");
const menuToggle = document.querySelector(".menu-toggle");
const mainNavigation = document.querySelector(".main-nav");

window.addEventListener("scroll", () => {
  header.classList.toggle("is-scrolled", window.scrollY > 40);
});

menuToggle.addEventListener("click", () => {
  const isOpen = mainNavigation.classList.toggle("is-open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

mainNavigation.addEventListener("click", event => {
  if (event.target.matches("a")) {
    mainNavigation.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
  }
});

/* Life timeline rendered from the uploaded spreadsheet data */
const lifeTimeline = document.querySelector("#life-timeline");

function renderLifeTimeline() {
  if (!lifeTimeline) return;

  const events = Array.isArray(window.lifeTimelineData)
    ? window.lifeTimelineData
    : [];

  if (events.length === 0) {
    lifeTimeline.innerHTML =
      '<p class="timeline-error">연표 데이터를 불러오지 못했습니다.</p>';
    return;
  }

  lifeTimeline.innerHTML = events
    .map(
      event => `
        <article class="life-event ${event.emphasis ? "is-emphasis" : ""}">
          <time class="life-event-year">${event.year}</time>
          <span class="life-event-marker" aria-hidden="true"></span>
          <div class="life-event-content">
            <h4>${event.title}</h4>
            <p>${event.description}</p>
          </div>
        </article>
      `
    )
    .join("");
}

renderLifeTimeline();



/* Archive map rendered from the uploaded spreadsheet */
const archiveData = window.mapArchiveData || { meta: {}, places: [] };
const archivePlaces = Array.isArray(archiveData.places) ? archiveData.places : [];

const map = L.map("map", {
  scrollWheelZoom: true,
  zoomControl: true,
  minZoom: 10
}).setView([35.13, 129.035], 12);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: "&copy; OpenStreetMap contributors"
}).addTo(map);

const mapElements = {
  recordsMetric: document.querySelector("#metric-records"),
  placesMetric: document.querySelector("#metric-places"),
  periodMetric: document.querySelector("#metric-period"),
  placeSelect: document.querySelector("#place-select"),
  placeCount: document.querySelector("#place-count"),
  placeName: document.querySelector("#place-name"),
  placeDescription: document.querySelector("#place-description"),
  placeType: document.querySelector("#place-type"),
  placePeriod: document.querySelector("#place-period"),
  placeKeywords: document.querySelector("#place-keywords"),
  placeVisual: document.querySelector("#place-visual"),
  recordsRange: document.querySelector("#records-range"),
  recordCardList: document.querySelector("#record-card-list"),
  coordinateNote: document.querySelector("#coordinate-note")
};


const archiveLightbox = document.querySelector("#archive-lightbox");

if (!archiveLightbox) {
  console.error("대표 사진 확대창 요소를 찾지 못했습니다.");
}

const archiveLightboxImage = document.querySelector("#archive-lightbox-image");
const archiveLightboxPlace = document.querySelector("#archive-lightbox-place");
const archiveLightboxMeta = document.querySelector("#archive-lightbox-meta");
const archiveLightboxPrev = document.querySelector("#archive-lightbox-prev");
const archiveLightboxNext = document.querySelector("#archive-lightbox-next");

let lightboxReturnFocus = null;
let lightboxGalleryItems = [];
let lightboxGalleryIndex = -1;

function updateArchiveLightboxNavigation() {
  const canMove = lightboxGalleryItems.length > 1;
  if (archiveLightboxPrev) archiveLightboxPrev.hidden = !canMove;
  if (archiveLightboxNext) archiveLightboxNext.hidden = !canMove;
}

function showArchiveLightboxItem(item) {
  if (!archiveLightboxImage || !item?.src) return;

  archiveLightboxImage.src = item.src;
  archiveLightboxImage.alt = item.alt || "";
  archiveLightboxPlace.textContent = item.place || "대표 작품";

  const position =
    lightboxGalleryItems.length > 1 && lightboxGalleryIndex >= 0
      ? `${lightboxGalleryIndex + 1} / ${lightboxGalleryItems.length}`
      : "";

  archiveLightboxMeta.textContent = [
    item.year ? `${item.year}년` : "",
    item.workNo ? `작품 ${item.workNo}` : "작품번호 미상",
    position
  ].filter(Boolean).join(" · ");
}

function moveArchiveLightbox(direction) {
  if (lightboxGalleryItems.length <= 1) return;

  lightboxGalleryIndex =
    (lightboxGalleryIndex + direction + lightboxGalleryItems.length) %
    lightboxGalleryItems.length;

  showArchiveLightboxItem(lightboxGalleryItems[lightboxGalleryIndex]);
}

function openArchiveLightbox({
  src,
  alt,
  place,
  year,
  workNo,
  galleryItems = [],
  galleryIndex = -1
}) {
  if (!archiveLightbox || !archiveLightboxImage || !src) return;

  lightboxReturnFocus = document.activeElement;
  lightboxGalleryItems = Array.isArray(galleryItems) ? galleryItems : [];
  lightboxGalleryIndex =
    lightboxGalleryItems.length && galleryIndex >= 0
      ? galleryIndex
      : -1;

  showArchiveLightboxItem(
    lightboxGalleryIndex >= 0
      ? lightboxGalleryItems[lightboxGalleryIndex]
      : { src, alt, place, year, workNo }
  );

  updateArchiveLightboxNavigation();
  archiveLightbox.hidden = false;
  document.body.classList.add("is-lightbox-open");
  archiveLightbox.querySelector(".archive-lightbox-close")?.focus();
}

function closeArchiveLightbox() {
  if (!archiveLightbox || archiveLightbox.hidden) return;

  archiveLightbox.hidden = true;
  archiveLightboxImage.src = "";
  lightboxGalleryItems = [];
  lightboxGalleryIndex = -1;
  updateArchiveLightboxNavigation();
  document.body.classList.remove("is-lightbox-open");

  if (lightboxReturnFocus instanceof HTMLElement) {
    lightboxReturnFocus.focus();
  }
}

archiveLightbox?.querySelectorAll("[data-lightbox-close]").forEach(button => {
  button.addEventListener("click", closeArchiveLightbox);
});

archiveLightboxPrev?.addEventListener("click", () => {
  moveArchiveLightbox(-1);
});

archiveLightboxNext?.addEventListener("click", () => {
  moveArchiveLightbox(1);
});

document.addEventListener("keydown", event => {
  if (!archiveLightbox || archiveLightbox.hidden) return;

  if (event.key === "Escape") {
    closeArchiveLightbox();
    return;
  }

  if (event.key === "ArrowRight" && lightboxGalleryItems.length > 1) {
    event.preventDefault();
    moveArchiveLightbox(1);
  }

  if (event.key === "ArrowLeft" && lightboxGalleryItems.length > 1) {
    event.preventDefault();
    moveArchiveLightbox(-1);
  }
});

const markerByPlace = new Map();
let activeDecade = "all";
let selectedPlaceId = archivePlaces[0]?.id || null;

function escapeHtml(value = "") {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function recordsForDecade(place, decade = activeDecade) {
  if (decade === "all") return place.records;
  const start = Number(decade);
  return place.records.filter(record => record.year >= start && record.year <= start + 9);
}

function markerSizeClass(count) {
  if (count >= 6) return "is-large";
  if (count >= 3) return "is-medium";
  return "is-small";
}

function createMarkerIcon(place, count, selected = false) {
  const size = count >= 6 ? 54 : count >= 3 ? 44 : 36;
  return L.divIcon({
    className: "",
    html: `
      <div class="archive-marker ${markerSizeClass(count)} ${selected ? "is-selected" : ""}">
        ${count}
      </div>
    `,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2]
  });
}

function renderPlaceOptions(visiblePlaces) {
  mapElements.placeSelect.innerHTML = visiblePlaces
    .map(place => `<option value="${place.id}">${place.name} · ${recordsForDecade(place).length}</option>`)
    .join("");

  if (selectedPlaceId) {
    mapElements.placeSelect.value = selectedPlaceId;
  }
}

function representativeRecords(records) {
  if (records.length <= 3) return records;
  const middle = Math.floor((records.length - 1) / 2);
  return [records[0], records[middle], records[records.length - 1]];
}

function updateSelectedPhoto(record, placeName) {
  if (record?.image) {
    mapElements.placeVisual.innerHTML = `
      <figure class="selected-record-figure">
        <button
          class="selected-record-image-button"
          type="button"
          aria-label="${escapeHtml(placeName)} ${record.year}년 대표 사진 크게 보기"
          data-lightbox-image="${record.image}"
          data-lightbox-place="${escapeHtml(placeName)}"
          data-lightbox-year="${record.year}"
          data-lightbox-work="${record.workNo ? escapeHtml(record.workNo) : ""}"
        >
          <img src="${record.image}" alt="${escapeHtml(placeName)} ${record.year}년 작품 이미지" />
        </button>
        <figcaption>
          <span>${record.year}</span>
          <strong>${record.workNo ? `작품 ${escapeHtml(record.workNo)}` : "작품번호 미상"}</strong>
        </figcaption>
      </figure>
    `;

    const imageButton = mapElements.placeVisual.querySelector(
      ".selected-record-image-button"
    );

    imageButton?.addEventListener("click", () => {
      openArchiveLightbox({
        src: imageButton.dataset.lightboxImage,
        alt: imageButton.querySelector("img")?.alt || "",
        place: imageButton.dataset.lightboxPlace || placeName,
        year: imageButton.dataset.lightboxYear || "",
        workNo: imageButton.dataset.lightboxWork || ""
      });
    });
  } else {
    mapElements.placeVisual.innerHTML = `
      <div class="visual-placeholder">
        <span>${escapeHtml(placeName).toUpperCase()}</span>
      </div>
    `;
  }
}

function renderRecordCards(records, placeName) {
  const representatives = representativeRecords(records);

  mapElements.recordCardList.innerHTML = representatives
    .map((record, index) => `
      <button class="record-card ${index === 0 ? "is-active" : ""}" type="button" data-record-index="${index}">
        <span class="record-thumb">
          ${record.image
            ? `<img src="${record.image}" alt="${escapeHtml(placeName)} ${record.year}년 작품 썸네일" />`
            : `<span class="record-thumb-fallback">${record.year}</span>`}
        </span>
        <time>${record.year}</time>
        <strong>${record.workNo ? `작품 ${escapeHtml(record.workNo)}` : "작품번호 미상"}</strong>
        <span class="record-excerpt">${escapeHtml(record.excerpt || "설명이 기록되지 않았습니다.")}</span>
      </button>
    `)
    .join("");

  if (representatives.length > 0) {
    const detail = document.createElement("div");
    detail.className = "record-detail";
    detail.id = "record-detail";
    detail.textContent = representatives[0].description || representatives[0].excerpt;
    mapElements.recordCardList.appendChild(detail);

    updateSelectedPhoto(representatives[0], placeName);

    mapElements.recordCardList.querySelectorAll(".record-card").forEach(button => {
      button.addEventListener("click", () => {
        const index = Number(button.dataset.recordIndex);
        const record = representatives[index];

        mapElements.recordCardList
          .querySelectorAll(".record-card")
          .forEach(card => card.classList.remove("is-active"));

        button.classList.add("is-active");
        detail.textContent = record.description || record.excerpt;
        updateSelectedPhoto(record, placeName);
      });
    });
  } else {
    mapElements.recordCardList.innerHTML =
      '<p class="coordinate-note">해당 시기의 기록이 없습니다.</p>';
    mapElements.placeVisual.innerHTML = `
      <div class="visual-placeholder">
        <span>${escapeHtml(placeName).toUpperCase()}</span>
      </div>
    `;
  }
}

function selectArchivePlace(placeId, pan = true) {
  const place = archivePlaces.find(item => item.id === placeId);
  if (!place) return;

  const filteredRecords = recordsForDecade(place);
  if (filteredRecords.length === 0) return;

  selectedPlaceId = place.id;

  archivePlaces.forEach(item => {
    const marker = markerByPlace.get(item.id);
    const count = recordsForDecade(item).length;
    if (!marker || count === 0) return;
    marker.setIcon(createMarkerIcon(item, count, item.id === selectedPlaceId));
  });

  if (pan) {
    map.flyTo([place.lat, place.lng], Math.max(map.getZoom(), 13), {
      duration: 0.7
    });
  }

  mapElements.placeSelect.value = place.id;
  mapElements.placeCount.textContent = filteredRecords.length;
  mapElements.placeName.textContent = place.name;
  mapElements.placeDescription.textContent = place.summary;
  mapElements.placeType.textContent = place.type;

  const years = filteredRecords.map(record => record.year);
  const startYear = Math.min(...years);
  const endYear = Math.max(...years);
  mapElements.placePeriod.textContent =
    startYear === endYear ? `${startYear}` : `${startYear} — ${endYear}`;
  mapElements.recordsRange.textContent =
    startYear === endYear ? `${startYear}` : `${startYear}–${endYear}`;

  mapElements.placeKeywords.innerHTML = place.keywords
    .map(keyword => `<span class="keyword-chip">#${escapeHtml(keyword)}</span>`)
    .join("");

  renderRecordCards(filteredRecords, place.name);
}

function updateMap(decade = "all") {
  activeDecade = decade;

  markerByPlace.forEach(marker => marker.remove());
  markerByPlace.clear();

  const visiblePlaces = archivePlaces.filter(place => recordsForDecade(place).length > 0);
  const visibleRecords = visiblePlaces.reduce(
    (sum, place) => sum + recordsForDecade(place).length,
    0
  );

  mapElements.recordsMetric.textContent = visibleRecords;
  mapElements.placesMetric.textContent = visiblePlaces.length;

  const visibleYears = visiblePlaces.flatMap(place =>
    recordsForDecade(place).map(record => record.year)
  );
  mapElements.periodMetric.textContent =
    visibleYears.length > 0
      ? `${Math.min(...visibleYears)}–${Math.max(...visibleYears)}`
      : "—";

  visiblePlaces.forEach(place => {
    const filteredRecords = recordsForDecade(place);
    const count = filteredRecords.length;
    const preview = filteredRecords.find(record => record.image);

    const marker = L.marker([place.lat, place.lng], {
      icon: createMarkerIcon(place, count, place.id === selectedPlaceId),
      title: `${place.name} ${count}건`
    }).addTo(map);

    marker.bindPopup(`
      <div class="archive-popup">
        ${preview?.image
          ? `<img class="popup-thumb" src="${preview.image}" alt="${escapeHtml(place.name)} 대표 작품" />`
          : ""}
        <div class="map-popup-label">ARCHIVE PLACE</div>
        <div class="map-popup-title">${escapeHtml(place.name)}</div>
        <div class="map-popup-meta">${count}건 · ${escapeHtml(place.type)}</div>
      </div>
    `);

    marker.on("click", () => selectArchivePlace(place.id, false));
    markerByPlace.set(place.id, marker);
  });

  renderPlaceOptions(visiblePlaces);

  if (!visiblePlaces.some(place => place.id === selectedPlaceId)) {
    selectedPlaceId = visiblePlaces[0]?.id || null;
  }

  if (selectedPlaceId) {
    selectArchivePlace(selectedPlaceId, false);
  }

  if (visiblePlaces.length > 0) {
    const bounds = L.latLngBounds(
      visiblePlaces.map(place => [place.lat, place.lng])
    );
    map.fitBounds(bounds, {
      padding: [42, 42],
      maxZoom: 13
    });
  }

  mapElements.coordinateNote.textContent =
    `${archiveData.meta.coordinateNote || ""} 엑셀에 삽입된 사진 ${archiveData.meta.embeddedImages || 0}장을 연결했습니다.`;
}

document.querySelectorAll(".decade-filter").forEach(button => {
  button.addEventListener("click", () => {
    document
      .querySelectorAll(".decade-filter")
      .forEach(item => item.classList.remove("is-active"));

    button.classList.add("is-active");
    updateMap(button.dataset.decade);
  });
});

mapElements.placeSelect.addEventListener("change", event => {
  selectArchivePlace(event.target.value);
});

updateMap();



/* Interactive ontology relation network */
const relationData = window.relationNetworkData || {
  meta: {},
  nodes: [],
  edges: []
};

const relationContainer = document.querySelector("#relation-network");
const relationLoading = document.querySelector("#network-loading");
const relationDetailType = document.querySelector("#network-detail-type");
const relationDetailName = document.querySelector("#network-detail-name");
const relationDetailDescription = document.querySelector("#network-detail-description");
const relationConnectedList = document.querySelector("#network-connected-list");

const relationTypeLabels = {
  class: "대분류",
  subclass: "세부 분류",
  place: "장소군",
};

const relationGroupOptions = {
  class: {
    shape: "dot",
    color: {
      background: "#9b4938",
      border: "#743425",
      highlight: { background: "#b7503a", border: "#4d2119" }
    },
    font: { color: "#26221e", size: 15, face: "Pretendard" },
    size: 29
  },
  subclass: {
    shape: "dot",
    color: {
      background: "#c18032",
      border: "#8e5b1d",
      highlight: { background: "#d39443", border: "#6c4315" }
    },
    font: { color: "#26221e", size: 13, face: "Pretendard" },
    size: 21
  },
  place: {
    shape: "dot",
    color: {
      background: "#405462",
      border: "#263944",
      highlight: { background: "#58707f", border: "#17252d" }
    },
    font: { color: "#26221e", size: 13, face: "Pretendard" },
    size: 20
  }
};

let relationNetwork = null;
let relationNodes = null;
let relationEdges = null;
let currentNetworkView = "all";

function relationVisibleTypes(view) {
  if (view === "classification") {
    return new Set(["class", "subclass"]);
  }
  if (view === "place") {
    return new Set(["subclass", "place"]);
  }
  return new Set(["class", "subclass", "place"]);
}

function updateRelationVisibility() {
  const visibleTypes = relationVisibleTypes(currentNetworkView);

  relationNodes.update(
    relationData.nodes.map(node => ({
      id: node.id,
      hidden: !visibleTypes.has(node.type)
    }))
  );

  relationEdges.update(
    relationData.edges.map(edge => {
      const fromNode = relationData.nodes.find(node => node.id === edge.from);
      const toNode = relationData.nodes.find(node => node.id === edge.to);
      const visible =
        fromNode &&
        toNode &&
        visibleTypes.has(fromNode.type) &&
        visibleTypes.has(toNode.type);

      return {
        id: edge.id,
        hidden: !visible,
        label: ""
      };
    })
  );

  relationNetwork.fit({
    animation: {
      duration: 280,
      easingFunction: "easeInOutQuad"
    }
  });
}

function relationConnectedNodes(nodeId) {
  const connectedIds = new Set();
  relationData.edges.forEach(edge => {
    if (edge.from === nodeId) connectedIds.add(edge.to);
    if (edge.to === nodeId) connectedIds.add(edge.from);
  });

  return [...connectedIds]
    .map(id => relationData.nodes.find(node => node.id === id))
    .filter(Boolean);
}

function renderRelationNodeDetail(nodeId) {
  const node = relationData.nodes.find(item => item.id === nodeId);
  if (!node) return;

  const connected = relationConnectedNodes(nodeId);
  relationDetailType.textContent =
    `${relationTypeLabels[node.type] || "노드"} · 직접 연결 ${connected.length}개`;
  relationDetailName.textContent = node.name;
  relationDetailDescription.textContent = node.description || "";

  relationConnectedList.innerHTML = connected
    .slice(0, 20)
    .map(item => `
      <span class="connected-node-chip">
        ${escapeHtml(relationTypeLabels[item.type] || "")} · ${escapeHtml(item.name)}
      </span>
    `)
    .join("");

  const selectedIds = new Set([nodeId, ...connected.map(item => item.id)]);
  relationNetwork.selectNodes([nodeId]);
  relationNodes.update(
    relationData.nodes.map(item => ({
      id: item.id,
      opacity: selectedIds.has(item.id) ? 1 : 0.18
    }))
  );
  relationEdges.update(
    relationData.edges.map(edge => ({
      id: edge.id,
      color:
        edge.from === nodeId || edge.to === nodeId
          ? { color: "#b7503a", opacity: 1 }
          : { color: "#b8b2a9", opacity: 0.12 }
    }))
  );
}

function resetRelationHighlight() {
  relationNodes.update(
    relationData.nodes.map(node => ({ id: node.id, opacity: 1 }))
  );
  relationEdges.update(
    relationData.edges.map(edge => ({
      id: edge.id,
      color: {
        color: edge.type === "related" ? "#8a8278" : "#beb7ad",
        opacity: edge.type === "related" ? 0.78 : 0.55
      }
    }))
  );
}

function initializeRelationNetwork() {
  if (!relationContainer || !window.vis || !Array.isArray(relationData.nodes)) {
    if (relationLoading) {
      relationLoading.textContent = "관계망 라이브러리를 불러오지 못했습니다.";
    }
    return;
  }

  relationNodes = new vis.DataSet(
    relationData.nodes.map(node => ({
      id: node.id,
      label: node.label,
      group: node.type,
      title: `${relationTypeLabels[node.type] || ""}: ${node.name}`,
      value: Math.max(2, node.count || 1),
      borderWidth: 1.5
    }))
  );

  relationEdges = new vis.DataSet(
    relationData.edges.map(edge => ({
      id: edge.id,
      from: edge.from,
      to: edge.to,
      arrows: { to: { enabled: true, scaleFactor: 0.28 } },
      dashes: edge.type === "related",
      color: {
        color: edge.type === "related" ? "#8a8278" : "#beb7ad",
        opacity: edge.type === "related" ? 0.78 : 0.55
      },
      width: edge.type === "related" ? 1.4 : 0.8,
      label: ""
    }))
  );

  relationNetwork = new vis.Network(
    relationContainer,
    { nodes: relationNodes, edges: relationEdges },
    {
      autoResize: true,
      groups: relationGroupOptions,
      interaction: {
        zoomView: false,
        zoomSpeed: 0.65,
        dragView: false,
        hover: false,
        tooltipDelay: 120,
        navigationButtons: false,
        keyboard: true,
        multiselect: false,
        hideEdgesOnDrag: true,
        hideEdgesOnZoom: true
      },
      nodes: {
        borderWidthSelected: 3,
        scaling: {
          min: 8,
          max: 34,
          label: { enabled: false }
        }
      },
      edges: {
        smooth: false,
        font: {
          color: "#77716a",
          size: 8,
          align: "middle",
          background: "rgba(255,255,255,0.75)"
        }
      },
      physics: {
        enabled: true,
        adaptiveTimestep: true,
        barnesHut: {
          gravitationalConstant: -7200,
          centralGravity: 0.14,
          springLength: 105,
          springConstant: 0.03,
          damping: 0.32,
          avoidOverlap: 0.35
        },
        stabilization: {
          enabled: true,
          iterations: 320,
          updateInterval: 35,
          fit: true
        },
        minVelocity: 0.75,
        maxVelocity: 18
      },
      layout: {
        improvedLayout: true,
        randomSeed: 26
      }
    }
  );

  // 휠 확대를 한 가지 방식으로만 처리합니다.
  // 이전 버전은 vis-network 기본 확대와 사용자 정의 확대가 동시에 실행되어
  // 화면이 튀고 끊겨 보이는 문제가 있었습니다.
  let wheelZoomFrame = null;
  let targetWheelScale = null;
  let wheelZoomCenter = null;
  let lastWheelInputAt = 0;

  function normalizeWheelDelta(event) {
    if (event.deltaMode === 1) return event.deltaY * 16;
    if (event.deltaMode === 2) return event.deltaY * relationContainer.clientHeight;
    return event.deltaY;
  }

  function runSmoothWheelZoom() {
    if (!relationNetwork || targetWheelScale === null || !wheelZoomCenter) {
      wheelZoomFrame = null;
      return;
    }

    const currentScale = relationNetwork.getScale();
    const distance = targetWheelScale - currentScale;

    // 현재 배율과 목표 배율 사이를 조금씩 이동시켜 부드럽게 확대합니다.
    const nextScale =
      Math.abs(distance) < 0.001
        ? targetWheelScale
        : currentScale + distance * 0.24;

    relationNetwork.moveTo({
      position: wheelZoomCenter,
      scale: nextScale,
      animation: false
    });

    if (Math.abs(targetWheelScale - nextScale) > 0.001) {
      wheelZoomFrame = requestAnimationFrame(runSmoothWheelZoom);
      return;
    }

    wheelZoomFrame = null;
  }

  relationContainer.addEventListener(
    "wheel",
    event => {
      event.preventDefault();
      event.stopPropagation();

      const now = performance.now();
      const currentScale = relationNetwork.getScale();

      // 새로운 휠 동작이 시작되면 현재 화면 중심을 확대 기준점으로 고정합니다.
      if (
        targetWheelScale === null ||
        wheelZoomCenter === null ||
        now - lastWheelInputAt > 180
      ) {
        targetWheelScale = currentScale;
        wheelZoomCenter = relationNetwork.getViewPosition();
      }

      const normalizedDelta = Math.max(
        -120,
        Math.min(120, normalizeWheelDelta(event))
      );

      const zoomFactor = Math.exp(-normalizedDelta * 0.00145);
      targetWheelScale = Math.max(
        0.2,
        Math.min(3.1, targetWheelScale * zoomFactor)
      );
      lastWheelInputAt = now;

      if (wheelZoomFrame === null) {
        wheelZoomFrame = requestAnimationFrame(runSmoothWheelZoom);
      }
    },
    { passive: false }
  );

  // 빈 배경 드래그 이동
  // 노드를 누른 경우에는 기존 노드 선택/드래그 동작을 유지하고,
  // 아무것도 없는 배경을 누른 경우에만 화면 전체를 이동합니다.
  let backgroundPan = null;
  let suppressNextNetworkClick = false;

  function relationPointerPosition(event) {
    const bounds = relationContainer.getBoundingClientRect();
    return {
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top
    };
  }

  relationContainer.addEventListener("pointerdown", event => {
    if (event.button !== 0 || !relationNetwork) return;

    const pointer = relationPointerPosition(event);
    const selectedNode = relationNetwork.getNodeAt(pointer);

    // 노드 위에서는 화면 이동을 시작하지 않습니다.
    if (selectedNode !== undefined) return;

    if (wheelZoomFrame !== null) {
      cancelAnimationFrame(wheelZoomFrame);
      wheelZoomFrame = null;
    }

    targetWheelScale = relationNetwork.getScale();
    wheelZoomCenter = relationNetwork.getViewPosition();

    backgroundPan = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startView: relationNetwork.getViewPosition(),
      scale: relationNetwork.getScale(),
      moved: false
    };

    relationContainer.classList.add("is-panning");
    relationContainer.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  });

  relationContainer.addEventListener("pointermove", event => {
    if (
      !backgroundPan ||
      backgroundPan.pointerId !== event.pointerId ||
      !relationNetwork
    ) {
      return;
    }

    const deltaX = event.clientX - backgroundPan.startX;
    const deltaY = event.clientY - backgroundPan.startY;

    if (!backgroundPan.moved && Math.hypot(deltaX, deltaY) > 3) {
      backgroundPan.moved = true;
      suppressNextNetworkClick = true;
    }

    relationNetwork.moveTo({
      position: {
        x: backgroundPan.startView.x - deltaX / backgroundPan.scale,
        y: backgroundPan.startView.y - deltaY / backgroundPan.scale
      },
      scale: backgroundPan.scale,
      animation: false
    });

    event.preventDefault();
  });

  function finishBackgroundPan(event) {
    if (!backgroundPan || backgroundPan.pointerId !== event.pointerId) return;

    relationContainer.releasePointerCapture?.(event.pointerId);
    relationContainer.classList.remove("is-panning");
    backgroundPan = null;

    targetWheelScale = relationNetwork.getScale();
    wheelZoomCenter = relationNetwork.getViewPosition();
  }

  relationContainer.addEventListener("pointerup", finishBackgroundPan);
  relationContainer.addEventListener("pointercancel", finishBackgroundPan);
  relationContainer.addEventListener("lostpointercapture", event => {
    if (backgroundPan?.pointerId === event.pointerId) {
      relationContainer.classList.remove("is-panning");
      backgroundPan = null;
    }
  });

  relationNetwork.once("stabilizationIterationsDone", () => {
    relationNetwork.setOptions({ physics: false });
    relationLoading?.remove();
    relationNetwork.fit({
      animation: {
        duration: 350,
        easingFunction: "easeInOutQuad"
      }
    });
  });

  relationNetwork.on("click", params => {
    if (suppressNextNetworkClick) {
      suppressNextNetworkClick = false;
      return;
    }

    if (params.nodes.length > 0) {
      renderRelationNodeDetail(params.nodes[0]);
    } else {
      resetRelationHighlight();
      relationDetailType.textContent = "NODE INFORMATION";
      relationDetailName.textContent = "노드를 선택해 주세요";
      relationDetailDescription.textContent =
        "노드를 클릭하면 유형, 연결 수, 직접 연결된 분류와 장소를 확인할 수 있습니다.";
      relationConnectedList.innerHTML = "";
    }
  });

  relationNetwork.on("doubleClick", params => {
    if (params.nodes.length > 0) {
      relationNetwork.focus(params.nodes[0], {
        scale: 1.25,
        animation: {
          duration: 450,
          easingFunction: "easeInOutQuad"
        }
      });
    }
  });

  updateRelationVisibility();
}

document.querySelectorAll(".network-view-button").forEach(button => {
  button.addEventListener("click", () => {
    currentNetworkView = button.dataset.networkView;
    document.querySelectorAll(".network-view-button").forEach(item => {
      item.classList.toggle("is-active", item === button);
    });
    resetRelationHighlight();
    updateRelationVisibility();
  });
});


initializeRelationNetwork();

/* Past and present image comparison */
const comparisonData = Array.isArray(window.placeComparisonData)
  ? window.placeComparisonData
  : [];

const comparisonElements = {
  tabs: document.querySelector("#comparison-place-tabs"),
  stage: document.querySelector("#comparison-stage"),
  range: document.querySelector("#comparison-range"),
  pastImage: document.querySelector("#comparison-past-image"),
  currentImage: document.querySelector("#comparison-current-image"),
  pastPeriod: document.querySelector("#comparison-past-period"),
  currentPeriod: document.querySelector("#comparison-current-period"),
  recordIndex: document.querySelector("#comparison-record-index"),
  placeName: document.querySelector("#comparison-place-name"),
  pastDescription: document.querySelector("#comparison-past-description"),
  currentDescription: document.querySelector("#comparison-current-description"),
  significance: document.querySelector("#comparison-significance"),
  source: document.querySelector("#comparison-source"),
  previous: document.querySelector("#comparison-prev"),
  next: document.querySelector("#comparison-next")
};

let activeComparisonIndex = 0;

function setComparisonPosition(value) {
  const safeValue = Math.max(0, Math.min(100, Number(value) || 0));
  comparisonElements.stage?.style.setProperty(
    "--comparison-position",
    `${safeValue}%`
  );
  if (comparisonElements.range) {
    comparisonElements.range.value = String(safeValue);
  }
}

function renderComparisonTabs() {
  if (!comparisonElements.tabs) return;

  comparisonElements.tabs.innerHTML = comparisonData
    .map((record, index) => `
      <button
        class="comparison-place-tab${index === activeComparisonIndex ? " is-active" : ""}"
        type="button"
        role="tab"
        aria-selected="${index === activeComparisonIndex}"
        data-comparison-index="${index}"
      >
        ${escapeHtml(record.place)}
      </button>
    `)
    .join("");

  comparisonElements.tabs
    .querySelectorAll(".comparison-place-tab")
    .forEach(button => {
      button.addEventListener("click", () => {
        renderComparison(Number(button.dataset.comparisonIndex));
      });
    });
}

function renderComparison(index) {
  if (!comparisonData.length || !comparisonElements.stage) return;

  activeComparisonIndex =
    (index + comparisonData.length) % comparisonData.length;
  const record = comparisonData[activeComparisonIndex];

  comparisonElements.pastImage.src = record.pastImage;
  comparisonElements.pastImage.alt =
    `${record.place}의 ${record.pastPeriod} 과거 모습`;
  comparisonElements.currentImage.src = record.currentImage;
  comparisonElements.currentImage.alt =
    `${record.place}의 현재 모습`;

  comparisonElements.pastPeriod.textContent = record.pastPeriod;
  if (comparisonElements.currentPeriod) {
    comparisonElements.currentPeriod.textContent = record.currentPeriod;
  }
  comparisonElements.recordIndex.textContent =
    `${String(activeComparisonIndex + 1).padStart(2, "0")} / ${String(comparisonData.length).padStart(2, "0")}`;
  comparisonElements.placeName.textContent = record.place;
  comparisonElements.pastDescription.textContent = record.pastDescription;
  comparisonElements.currentDescription.textContent = record.currentDescription;
  comparisonElements.significance.textContent = record.significance;
  comparisonElements.source.textContent = `사진 출처 · ${record.source}`;

  setComparisonPosition(50);
  renderComparisonTabs();

  const activeTab = comparisonElements.tabs?.querySelector(
    `[data-comparison-index="${activeComparisonIndex}"]`
  );
  activeTab?.scrollIntoView({
    behavior: "smooth",
    block: "nearest",
    inline: "center"
  });
}

comparisonElements.range?.addEventListener("input", event => {
  setComparisonPosition(event.currentTarget.value);
});

comparisonElements.previous?.addEventListener("click", () => {
  renderComparison(activeComparisonIndex - 1);
});

comparisonElements.next?.addEventListener("click", () => {
  renderComparison(activeComparisonIndex + 1);
});

renderComparison(0);

/* Word-frequency views generated from the uploaded Excel data */
const wordFrequencyData = window.wordFrequencyData || {
  meta: {},
  categories: [],
  cloud: [],
  bars: [],
  heatmap: { words: [], rows: [] }
};

const wordElements = {
  method: document.querySelector("#word-analysis-method"),
  summary: document.querySelector("#word-analysis-summary"),
  cloud: document.querySelector("#word-cloud-svg"),
  bars: document.querySelector("#word-bar-chart"),
  heatmap: document.querySelector("#word-heatmap"),
  legend: document.querySelector("#word-category-legend"),
  tooltip: document.querySelector("#word-tooltip")
};

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16)
  ];
}

function showWordTooltip(event, lines) {
  if (!wordElements.tooltip) return;

  wordElements.tooltip.innerHTML = lines
    .map((line, index) =>
      index === 0 ? `<strong>${escapeHtml(line)}</strong>` : escapeHtml(line)
    )
    .join("<br />");

  wordElements.tooltip.classList.add("is-visible");
  moveWordTooltip(event);
}

function moveWordTooltip(event) {
  if (!wordElements.tooltip) return;

  const offset = 14;
  const width = wordElements.tooltip.offsetWidth || 180;
  const height = wordElements.tooltip.offsetHeight || 60;
  const maxX = window.innerWidth - width - 10;
  const maxY = window.innerHeight - height - 10;

  wordElements.tooltip.style.left =
    `${Math.min(maxX, event.clientX + offset)}px`;
  wordElements.tooltip.style.top =
    `${Math.min(maxY, event.clientY + offset)}px`;
}

function hideWordTooltip() {
  wordElements.tooltip?.classList.remove("is-visible");
}

function renderWordCloud() {
  if (!wordElements.cloud) return;

  const namespace = "http://www.w3.org/2000/svg";
  wordElements.cloud.innerHTML = "";

  wordFrequencyData.cloud.forEach(word => {
    const text = document.createElementNS(namespace, "text");
    text.setAttribute("class", "cloud-word");
    text.setAttribute("x", word.x);
    text.setAttribute("y", word.y);
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("dominant-baseline", "middle");
    text.setAttribute("fill", word.color);
    text.setAttribute("font-size", word.fontSize);
    text.setAttribute(
      "transform",
      `rotate(${word.rotate || 0} ${word.x} ${word.y})`
    );
    text.textContent = word.text;

    text.addEventListener("mouseenter", event => {
      showWordTooltip(event, [
        word.text,
        `작품 수 · ${word.count}개`,
        `대분류 · ${word.category}`,
        `사진 속 세부분류 · ${word.photoDescription}`
      ]);
    });
    text.addEventListener("mousemove", moveWordTooltip);
    text.addEventListener("mouseleave", hideWordTooltip);

    wordElements.cloud.appendChild(text);
  });
}

function renderWordBars() {
  if (!wordElements.bars || !wordFrequencyData.bars.length) return;

  const maxCount = Math.max(
    ...wordFrequencyData.bars.map(item => item.count),
    1
  );

  wordElements.bars.innerHTML = wordFrequencyData.bars
    .map(item => `
      <div
        class="word-bar-row"
        data-word="${escapeHtml(item.text)}"
        data-count="${item.count}"
        data-category="${escapeHtml(item.category)}"
        data-description="${escapeHtml(item.photoDescription)}"
      >
        <span class="word-bar-label">${escapeHtml(item.text)}</span>
        <span class="word-bar-track">
          <i
            class="word-bar-fill"
            style="width: ${(item.count / maxCount) * 100}%; background: ${item.color};"
          ></i>
        </span>
        <span class="word-bar-count">${item.count}개</span>
      </div>
    `)
    .join("");

  wordElements.bars.querySelectorAll(".word-bar-row").forEach(row => {
    row.addEventListener("mouseenter", event => {
      showWordTooltip(event, [
        row.dataset.word,
        `작품 수 · ${row.dataset.count}개`,
        `대분류 · ${row.dataset.category}`,
        `사진 속 세부분류 · ${row.dataset.description}`
      ]);
    });
    row.addEventListener("mousemove", moveWordTooltip);
    row.addEventListener("mouseleave", hideWordTooltip);
  });
}

function renderWordHeatmap() {
  if (!wordElements.heatmap) return;

  const allValues = wordFrequencyData.heatmap.rows.flatMap(row => row.values);
  const maxValue = Math.max(...allValues, 1);

  const header = [
    '<div class="heatmap-corner"></div>',
    ...wordFrequencyData.heatmap.words.map(
      word => `<div class="heatmap-column-label">${escapeHtml(word)}</div>`
    )
  ];

  const rows = wordFrequencyData.heatmap.rows.flatMap(row => {
    const rgb = hexToRgb(row.color).join(", ");
    return [
      `<div class="heatmap-row-label" style="--heat-color: ${row.color};">${escapeHtml(row.category)}</div>`,
      ...row.values.map((value, index) => {
        const opacity = value === 0 ? 0.035 : 0.18 + (value / maxValue) * 0.72;
        const word = wordFrequencyData.heatmap.words[index];
        return `
          <div
            class="heatmap-cell"
            style="--heat-rgb: ${rgb}; --heat-opacity: ${opacity};"
            data-word="${escapeHtml(word)}"
            data-category="${escapeHtml(row.category)}"
            data-count="${value}"
          >
            ${value || ""}
          </div>
        `;
      })
    ];
  });

  wordElements.heatmap.innerHTML = [...header, ...rows].join("");

  wordElements.heatmap.querySelectorAll(".heatmap-cell").forEach(cell => {
    cell.addEventListener("mouseenter", event => {
      const wordInfo = (wordFrequencyData.descriptions || {})[cell.dataset.word] || {};
      showWordTooltip(event, [
        cell.dataset.word,
        `${cell.dataset.category} · 작품 수 ${cell.dataset.count}개`,
        `사진 속 세부분류 · ${wordInfo.photoDescription || "-"}`
      ]);
    });
    cell.addEventListener("mousemove", moveWordTooltip);
    cell.addEventListener("mouseleave", hideWordTooltip);
  });
}

function renderWordLegend() {
  if (!wordElements.legend) return;

  wordElements.legend.innerHTML = wordFrequencyData.categories
    .map(category => `
      <span>
        <i style="background: ${category.color};"></i>
        ${escapeHtml(category.name)}
      </span>
    `)
    .join("");
}

document.querySelectorAll(".word-view-tab").forEach(tab => {
  tab.addEventListener("click", () => {
    const selectedView = tab.dataset.wordView;

    document.querySelectorAll(".word-view-tab").forEach(item => {
      const active = item === tab;
      item.classList.toggle("is-active", active);
      item.setAttribute("aria-selected", String(active));
    });

    document.querySelectorAll("[data-word-panel]").forEach(panel => {
      const active = panel.dataset.wordPanel === selectedView;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });

    hideWordTooltip();
  });
});

if (wordElements.method) {
  wordElements.method.textContent = wordFrequencyData.meta.method || "";
}
if (wordElements.summary) {
  wordElements.summary.textContent = wordFrequencyData.meta.summary || "";
}

renderWordCloud();
renderWordBars();
renderWordHeatmap();
renderWordLegend();

/* Per-section fullscreen controls */
const fullscreenButtons = document.querySelectorAll(
  ".section-fullscreen-button[data-fullscreen-target]"
);

function getFullscreenElement() {
  return document.fullscreenElement || document.webkitFullscreenElement || null;
}

async function openSectionFullscreen(section) {
  if (section.requestFullscreen) {
    await section.requestFullscreen();
  } else if (section.webkitRequestFullscreen) {
    section.webkitRequestFullscreen();
  } else {
    throw new Error("Fullscreen API is not supported.");
  }
}

async function closeSectionFullscreen() {
  if (document.exitFullscreen) {
    await document.exitFullscreen();
  } else if (document.webkitExitFullscreen) {
    document.webkitExitFullscreen();
  }
}

function resizeFullscreenContent(section) {
  if (!section) return;

  if (section.id === "map-section" && typeof map !== "undefined") {
    window.setTimeout(() => map.invalidateSize(), 160);
  }

  if (
    section.id === "ontology" &&
    typeof relationNetwork !== "undefined" &&
    relationNetwork
  ) {
    window.setTimeout(() => {
      relationNetwork.redraw();
      relationNetwork.fit({
        animation: {
          duration: 320,
          easingFunction: "easeInOutQuad"
        }
      });
    }, 180);
  }
}

function syncFullscreenState() {
  const activeSection = getFullscreenElement();

  fullscreenButtons.forEach(button => {
    const isActive =
      activeSection &&
      activeSection.id === button.dataset.fullscreenTarget;
    button.setAttribute("aria-pressed", String(Boolean(isActive)));
  });

  resizeFullscreenContent(activeSection);
}

fullscreenButtons.forEach(button => {
  button.addEventListener("click", async () => {
    const target = document.getElementById(button.dataset.fullscreenTarget);
    if (!target) return;

    try {
      if (getFullscreenElement() === target) {
        await closeSectionFullscreen();
      } else {
        if (getFullscreenElement()) {
          await closeSectionFullscreen();
        }
        await openSectionFullscreen(target);
      }
    } catch (error) {
      console.error("전체화면 전환 실패:", error);
      window.alert("전체화면 기능을 사용할 수 없습니다. 브라우저 설정을 확인해 주세요.");
    }
  });
});

document.addEventListener("fullscreenchange", syncFullscreenState);
document.addEventListener("webkitfullscreenchange", syncFullscreenState);


// Photo library
const libraryData = window.libraryArchiveData || { meta: {}, records: [] };
const libraryAlbum = document.querySelector("#library-album");

function renderLibraryAlbum() {
  if (!libraryAlbum) return;

  const records = Array.isArray(libraryData.records) ? libraryData.records : [];
  if (!records.length) {
    libraryAlbum.innerHTML = `<p class="library-empty">표시할 작품 사진이 없습니다.</p>`;
    return;
  }

  const grouped = records.reduce((result, record) => {
    const decade = Number(record.decade);
    if (!result[decade]) result[decade] = [];
    result[decade].push(record);
    return result;
  }, {});

  libraryAlbum.innerHTML = Object.keys(grouped)
    .sort((a, b) => Number(a) - Number(b))
    .map(decade => {
      const decadeRecords = grouped[decade]
        .slice()
        .sort((a, b) => a.year - b.year || a.row - b.row);

      return `
        <section class="library-decade" aria-labelledby="library-${decade}">
          <header class="library-decade-label">
            <p>DECADE ARCHIVE</p>
            <h3 id="library-${decade}">${decade}s</h3>
            <span>${decadeRecords.length} PHOTOGRAPHS</span>
          </header>

          <div class="library-photo-grid">
            ${decadeRecords.map(record => `
              <article class="library-photo-card">
                <button
                  class="library-photo-button"
                  type="button"
                  data-library-image="${record.image}"
                  data-library-place="${escapeHtml(record.place)}"
                  data-library-year="${record.year}"
                  data-library-work="${escapeHtml(record.workNo || "")}"
                  aria-label="${record.year}년 ${escapeHtml(record.place)} 작품 크게 보기"
                >
                  <img
                    src="${record.image}"
                    alt="${record.year}년 ${escapeHtml(record.place)}에서 촬영한 최민식 작품"
                    loading="lazy"
                  />
                </button>
                <div class="library-photo-caption">
                  <time datetime="${record.year}">${record.year}</time>
                  <div>
                    <strong>${record.workNo ? `작품 ${escapeHtml(record.workNo)}` : "작품번호 미상"}</strong>
                    <span>${escapeHtml(record.place)}</span>
                  </div>
                </div>
              </article>
            `).join("")}
          </div>
        </section>
      `;
    })
    .join("");

  const libraryButtons = Array.from(
    libraryAlbum.querySelectorAll(".library-photo-button")
  );

  const libraryGalleryItems = libraryButtons.map(button => {
    const image = button.querySelector("img");
    return {
      src: button.dataset.libraryImage || "",
      alt: image?.alt || "",
      place: button.dataset.libraryPlace || "부산",
      year: button.dataset.libraryYear || "",
      workNo: button.dataset.libraryWork || ""
    };
  });

  libraryButtons.forEach((button, index) => {
    button.addEventListener("click", () => {
      const item = libraryGalleryItems[index];

      openArchiveLightbox({
        ...item,
        galleryItems: libraryGalleryItems,
        galleryIndex: index
      });
    });
  });
}

renderLibraryAlbum();
