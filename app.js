let currentCountry = "italy";
let isOffline = false;
let map, markerGroup;
let reports = JSON.parse(localStorage.getItem("tss_reports_v2")) || SEED_DATA.initialReports;
let timerHandle = null;
let tapCount = 0;
let tapReset = null;

function addLog(text) {
  const box = document.getElementById("audit-log-box");
  const t = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const line = document.createElement("div");
  line.textContent = `[${t}] ${text}`;
  box.prepend(line);
}

// Initialize Leaflet Map inside Location Services screen
let offlineMapLayer = null;
let onlineTileLayer = null;

function initMap() {
  const c = SEED_DATA.cities[currentCountry];
  map = L.map("map", { zoomControl: false }).setView(c.coords, 14);

  // Esri World Street Map requires no API key and works in local browser tabs
  onlineTileLayer = L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}", {
    attribution: "Tiles &copy; Esri",
    maxZoom: 19
  }).addTo(map);

  markerGroup = L.layerGroup().addTo(map);
  renderAll();
}

function updateMapConnectivityMode() {
  if (!map || !onlineTileLayer) return;
  const mapEl = document.getElementById("map");

  if (isOffline) {
    if (map.hasLayer(onlineTileLayer)) {
      map.removeLayer(onlineTileLayer);
    }
    mapEl.style.background = "#EAE6D7";
    if (!document.getElementById("offline-map-badge")) {
      const badge = document.createElement("div");
      badge.id = "offline-map-badge";
      badge.className = "leaflet-top leaflet-right m-2 bg-amber-100 border border-amber-400 text-amber-900 text-[10px] font-bold px-2 py-1 rounded shadow z-[1000]";
      badge.textContent = "CACHED OFFLINE MAP VIEW";
      mapEl.appendChild(badge);
    }
  } else {
    const badge = document.getElementById("offline-map-badge");
    if (badge) badge.remove();
    mapEl.style.background = "";
    if (!map.hasLayer(onlineTileLayer)) {
      onlineTileLayer.addTo(map);
    }
  }
}

function renderAll() {
  const c = SEED_DATA.cities[currentCountry];

  // Home Header & Scams List (Mockup 1)
  document.getElementById("welcome-header").textContent = c.countryBanner;
  const scamsList = document.getElementById("home-scams-list");
  scamsList.innerHTML = c.scams.map(s => `
    <div class="text-[13.5px] leading-snug text-slate-900">
      <p><strong class="font-bold">${s.title}</strong> - ${s.details}</p>
      <p class="text-[10px] text-slate-500 mt-0.5">Source: ${s.source} • Updated ${s.updated}</p>
    </div>
  `).join("");

  // Emergency Modal Info
  document.getElementById("em-country-name").textContent = c.name;
  document.getElementById("mock-dial-btn").textContent = `CALL ${c.emergencyNumbers.general} NOW`;
  document.getElementById("em-alt-numbers").innerHTML =
    `<span>Police: ${c.emergencyNumbers.police}</span><span>Medical: ${c.emergencyNumbers.medical}</span>`;

  // Map & Safe Havens (Mockup 3)
  map.setView(c.coords, 14);
  markerGroup.clearLayers();
  L.marker(c.coords).bindPopup(`<b>Current Area: ${c.name}</b>`).addTo(markerGroup);

  document.getElementById("safe-havens-list").innerHTML = c.safeHavens.map(h => `
    <div class="flex justify-between items-center text-xs bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-200">
      <div>
        <p class="font-bold text-slate-900">${h.name}</p>
        <p class="text-[10px] text-slate-500">${h.type} • Verified (${h.updated})</p>
      </div>
      <span class="font-bold text-emerald-700">${h.dist}</span>
    </div>
  `).join("");

  // Phrasebook inside Safety Tools
  document.getElementById("tools-phrases-list").innerHTML = c.phrases.map(p => `
    <div class="bg-slate-50 p-2 rounded-lg border border-slate-200">
      <p class="font-bold text-slate-800">${p.en}</p>
      <p class="text-[#1D5BB8] font-semibold">${p.local}</p>
      <p class="text-[10px] italic text-slate-500">${p.phonetic}</p>
    </div>
  `).join("");

  // Community Board (Mockup 4 - Approved Reports Only + Sort Control)
  const sortMode = document.getElementById("forum-sort-select")?.value || "newest";
  const approved = reports
    .filter(r => r.city === currentCountry && r.status === "Approved")
    .sort((a, b) => {
      if (sortMode === "oldest") return a.timestamp.localeCompare(b.timestamp);
      if (sortMode === "alpha") return a.title.localeCompare(b.title);
      return b.timestamp.localeCompare(a.timestamp); // "newest" default
    });

  const board = document.getElementById("community-board-list");
  board.innerHTML = approved.length === 0
    ? `<p class="text-xs text-slate-500">No approved reports for ${c.name} yet.</p>`
    : approved.map(r => `
      <div class="text-[13.5px] leading-snug text-slate-900">
        <p><strong class="font-bold">${r.title}</strong> - ${r.description}</p>
        <p class="text-[10px] text-slate-500 mt-0.5">Community report • ${r.timestamp}</p>
      </div>
    `).join("");

  renderModQueue();
}

// 3-Tab Switcher (Public Forum | Home | Location)
function switchTab(tab) {
  ["forum", "home", "location"].forEach(t => {
    document.getElementById(`screen-${t}`).classList.toggle("hidden", t !== tab);
  });
  document.querySelectorAll(".tab-btn").forEach(btn => {
    const active = btn.dataset.tab === tab;
    btn.classList.toggle("font-bold", active);
    btn.classList.toggle("bg-[#C2C6CC]", active);
  });
  if (tab === "location" && map) {
    setTimeout(() => map.invalidateSize(), 100);
  }
}

function switchCountry(key) {
  currentCountry = key;
  renderAll();
  addLog(`Switched destination context to ${SEED_DATA.cities[key].name}.`);
}

// Home Scenario Search ("Ask a question...")
document.getElementById("home-search-btn").addEventListener("click", () => {
  const q = document.getElementById("home-search-input").value.trim().toLowerCase();
  if (!q) return;
  const match = SEED_DATA.scenarios.find(s => s.keywords.some(k => q.includes(k)));
  const card = document.getElementById("scenario-result-card");
  if (match) {
    document.getElementById("scenario-title").textContent = match.title;
    document.getElementById("scenario-steps").innerHTML = match.steps.map(s => `<li>${s}</li>`).join("");
  } else {
    document.getElementById("scenario-title").textContent = "No Exact Scenario Match";
    document.getElementById("scenario-steps").innerHTML =
      "<li>Try asking about 'lost passport' or 'taxi'. Emergency SOS remains available in the top-left bar.</li>";
  }
  card.classList.remove("hidden");
  addLog(`Scenario search queried: "${q}"`);
});

// Location City Search
document.getElementById("city-search-btn").addEventListener("click", () => {
  const q = document.getElementById("city-search-input").value.trim().toLowerCase();
  if (q.includes("rome") || q.includes("italy")) return switchCountry("italy");
  if (q.includes("barcelona") || q.includes("spain")) return switchCountry("spain");
  if (q.includes("geneva") || q.includes("switzerland")) return switchCountry("switzerland");
  alert("Available demo regions: Rome (Italy), Barcelona (Spain), Geneva (Switzerland).");
});

// Offline Pack Download & Toggle
function downloadCurrentOfflinePack() {
  isOffline = true;
  document.getElementById("offline-strip").classList.remove("hidden");
  document.getElementById("offline-dot").classList.remove("hidden");
  updateMapConnectivityMode();
  addLog(`Downloaded offline safety pack for ${SEED_DATA.cities[currentCountry].name}.`);
  alert(`Offline safety pack & map cached for ${SEED_DATA.cities[currentCountry].name}!`);
}

function toggleOfflineMode() {
  isOffline = !isOffline;
  document.getElementById("offline-strip").classList.toggle("hidden", !isOffline);
  document.getElementById("offline-dot").classList.toggle("hidden", !isOffline);
  updateMapConnectivityMode();
  addLog(isOffline ? "Offline mode enabled." : "Online mode restored.");
}
document.getElementById("cloud-download-btn").addEventListener("click", downloadCurrentOfflinePack);

// Profile Settings Modal (Mockup 2)
document.getElementById("profile-open-btn").addEventListener("click", () => {
  document.getElementById("profile-modal").classList.remove("hidden");
});
document.getElementById("profile-close-btn").addEventListener("click", () => {
  document.getElementById("profile-modal").classList.add("hidden");
});
document.getElementById("toggle-name-btn").addEventListener("click", (e) => {
  const el = document.getElementById("prof-name");
  const masked = el.textContent.includes("*");
  el.textContent = masked ? "Elena Rostova" : "***** ******";
  e.target.textContent = masked ? "Mask" : "Reveal";
});
document.getElementById("add-contact-btn").addEventListener("click", () => {
  const name = prompt("Enter Trusted Contact Name:");
  if (!name) return;
  const phone = prompt("Enter Phone Number:", "(555) 234 - 5678") || "(555) 234 - 5678";
  const div = document.createElement("div");
  div.className = "bg-white/80 p-2 rounded-lg";
  div.innerHTML = `<p class="font-semibold">Name: ${name}</p><p>Phone Number: ${phone}</p><p>Email: contact@email.com</p>`;
  document.getElementById("contacts-list").appendChild(div);
  addLog(`Added trusted contact: ${name}`);
});

// Vault Lock/Unlock
document.getElementById("vault-unlock-btn").addEventListener("click", () => {
  if (document.getElementById("vault-pin-input").value === "1234") {
    document.getElementById("vault-locked-box").classList.add("hidden");
    document.getElementById("vault-unlocked-box").classList.remove("hidden");
    document.getElementById("vault-pin-input").value = "";
    addLog("Document vault unlocked after PIN reauthentication.");
  } else {
    alert("Invalid PIN (Demo PIN: 1234)");
  }
});
document.getElementById("vault-lock-btn").addEventListener("click", () => {
  document.getElementById("vault-unlocked-box").classList.add("hidden");
  document.getElementById("vault-locked-box").classList.remove("hidden");
});

// SOS Emergency Mode & Mock Dialer
document.getElementById("sos-top-btn").addEventListener("click", () => {
  document.getElementById("emergency-modal").classList.remove("hidden");
  addLog("Emergency Mode opened (1 tap from top bar).");
});
document.getElementById("emergency-close-btn").addEventListener("click", () => {
  document.getElementById("emergency-modal").classList.add("hidden");
});
document.getElementById("mock-dial-btn").addEventListener("click", () => {
  const num = SEED_DATA.cities[currentCountry].emergencyNumbers.general;
  alert(`[MOCK DIALER] Dialing ${num} (Simulated — no real call placed).`);
  addLog(`Mock dialer triggered for ${num}.`);
});
document.getElementById("sos-send-btn").addEventListener("click", () => {
  let s = 3;
  const msg = document.getElementById("sos-status-msg");
  msg.textContent = `Sending SOS in ${s}s...`;
  const iv = setInterval(() => {
    s--;
    if (s > 0) msg.textContent = `Sending SOS in ${s}s...`;
    else {
      clearInterval(iv);
      msg.textContent = "SOS Broadcast Delivered (GPS + 87% Battery)!";
      addLog(`SOS broadcast sent for ${SEED_DATA.cities[currentCountry].name} (Battery: 87%).`);
    }
  }, 1000);
});

// Discreet Triple-Tap on Welcome Banner (Zero sound/popup per NFR-2)
document.getElementById("welcome-header").addEventListener("click", () => {
  tapCount++;
  clearTimeout(tapReset);
  tapReset = setTimeout(() => { tapCount = 0; }, 800);
  if (tapCount === 3) {
    tapCount = 0;
    addLog(`[DISCREET SOS] Silent alert sent with zero screen/audio feedback.`);
  }
});

// Check-In Timer
document.getElementById("home-start-timer").addEventListener("click", () => {
  let sec = 10;
  document.getElementById("home-start-timer").classList.add("hidden");
  document.getElementById("home-safe-btn").classList.remove("hidden");
  document.getElementById("home-timer-readout").textContent = "00:10";
  addLog("10s demo check-in timer started.");
  timerHandle = setInterval(() => {
    sec--;
    document.getElementById("home-timer-readout").textContent = `00:${sec < 10 ? "0" + sec : sec}`;
    if (sec <= 0) {
      clearInterval(timerHandle);
      document.getElementById("home-safe-btn").classList.add("hidden");
      document.getElementById("home-start-timer").classList.remove("hidden");
      document.getElementById("home-timer-readout").textContent = "EXPIRED";
      addLog("CHECK-IN EXPIRED: Auto-alert sent to Alex Rostov with GPS & 87% battery.");
      alert("Check-In Timer expired! Simulated SOS dispatched to trusted contacts.");
    }
  }, 1000);
});
document.getElementById("home-safe-btn").addEventListener("click", () => {
  clearInterval(timerHandle);
  document.getElementById("home-safe-btn").classList.add("hidden");
  document.getElementById("home-start-timer").classList.remove("hidden");
  document.getElementById("home-timer-readout").textContent = "Safe ✓";
  addLog("User tapped 'I'm Safe'. Check-in timer cancelled.");
});

// Safety Tools & Temporary Location Share
function openSafetyToolsModal() {
  document.getElementById("tools-modal").classList.remove("hidden");
}
let sharingActive = false;
document.getElementById("loc-share-toggle").addEventListener("click", (e) => {
  sharingActive = !sharingActive;
  document.getElementById("loc-share-label").textContent = sharingActive
    ? "Status: Sharing with Alex Rostov (59 min remaining)"
    : "Status: Revoked / Not Sharing";
  e.target.textContent = sharingActive ? "Stop Sharing Immediately" : "Start 1-Hr Share";
  addLog(sharingActive ? "Temporary location sharing started (1 hr)." : "Location sharing immediately revoked.");
});

// Submit Report & Moderator Approval Flow
document.getElementById("open-submit-report-btn").addEventListener("click", () => {
  document.getElementById("submit-report-modal").classList.remove("hidden");
});
document.getElementById("cancel-report-btn").addEventListener("click", () => {
  document.getElementById("submit-report-modal").classList.add("hidden");
});
document.getElementById("confirm-report-btn").addEventListener("click", () => {
  const title = document.getElementById("rep-title-input").value.trim();
  const desc = document.getElementById("rep-desc-input").value.trim();
  if (!title || !desc) return alert("Please enter both a headline and description.");
  const newRep = {
    id: "R-" + Math.floor(200 + Math.random() * 800),
    city: currentCountry,
    title,
    description: desc,
    anonymous: document.getElementById("rep-anon-check").checked,
    status: "Pending",
    timestamp: new Date().toISOString().slice(0, 16).replace("T", " ") + " UTC"
  };
  reports.unshift(newRep);
  localStorage.setItem("tss_reports_v2", JSON.stringify(reports));
  document.getElementById("submit-report-modal").classList.add("hidden");
  document.getElementById("rep-title-input").value = "";
  document.getElementById("rep-desc-input").value = "";
  renderModQueue();
  addLog(`Report ${newRep.id} submitted (${newRep.anonymous ? "Anonymous" : "Elena R."}) -> Held for Moderator Review.`);
  alert("Report submitted! Open the blue Profile icon in the top-right to approve it in the Moderator Queue.");
});

function renderModQueue() {
  const box = document.getElementById("mod-queue-box");
  const pending = reports.filter(r => r.status === "Pending");
  if (pending.length === 0) {
    box.innerHTML = `<p class="text-slate-500">No pending reports in queue.</p>`;
    return;
  }
  box.innerHTML = pending.map(r => `
    <div class="bg-white p-2 rounded-lg border border-slate-300 space-y-1">
      <p class="font-bold">${r.id}: ${r.title} (${r.city.toUpperCase()})</p>
      <p class="text-slate-700">${r.description}</p>
      <div class="flex gap-2 pt-0.5">
        <button onclick="decideReport('${r.id}', 'Approved')" class="bg-emerald-600 text-white px-2.5 py-0.5 rounded font-semibold">Approve</button>
        <button onclick="decideReport('${r.id}', 'Rejected')" class="bg-red-600 text-white px-2.5 py-0.5 rounded font-semibold">Reject</button>
      </div>
    </div>
  `).join("");
}

function decideReport(id, decision) {
  const r = reports.find(item => item.id === id);
  if (!r) return;
  r.status = decision;
  localStorage.setItem("tss_reports_v2", JSON.stringify(reports));
  renderAll();
  addLog(`AUDIT LOG: Moderator set ${id} -> ${decision}.`);
}

document.getElementById("forum-sort-select").addEventListener("change", (e) => {
  renderAll();
  addLog(`Community Board sorted by: ${e.target.options[e.target.selectedIndex].text.replace(" ≡", "")}.`);
});

window.addEventListener("DOMContentLoaded", initMap);