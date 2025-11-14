// -------------------------
// INITIALIZE ON DOM READY
// -------------------------
document.addEventListener("DOMContentLoaded", () => {
  // Set up main button event listeners
  document.getElementById("generateBtn").addEventListener("click", generateItinerary);
  document.getElementById("exploreBtn").addEventListener("click", showMap);
  
  // Set up VR modal close button
  const closeVRBtn = document.getElementById("closeVR");
  if (closeVRBtn) {
    closeVRBtn.addEventListener("click", closeVRModal);
  }
  
  // Close modal when clicking outside
  const vrModal = document.getElementById("vrModal");
  if (vrModal) {
    vrModal.addEventListener("click", (e) => {
      if (e.target.id === "vrModal") {
        closeVRModal();
      }
    });
  }
});

// Close VR modal function
function closeVRModal() {
  const vrModal = document.getElementById("vrModal");
  if (vrModal) {
    vrModal.classList.remove("show");
    vrModal.classList.add("hidden");
    // Restore body scroll
    document.body.style.overflow = "";
  }
}

// Close modal with Escape key
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    const vrModal = document.getElementById("vrModal");
    if (vrModal && vrModal.classList.contains("show")) {
      closeVRModal();
    }
  }
});

function generateItinerary() {
  const loading = document.getElementById("loading");
  const itineraryContainer = document.getElementById("itinerary");
  loading.classList.remove("hidden");
  itineraryContainer.innerHTML = "";

  // Mock AI delay + demo data
  setTimeout(() => {
    loading.classList.add("hidden");

    const sampleData = [
      {
        name: "Mysore Palace",
        description: "A stunning royal residence with Indo-Saracenic architecture.",
        weather: "28°C, Sunny",
        travelTime: "2h 30m from Bangalore",
        streetView: "https://www.google.com/maps/embed?pb=!4v1699538888888!6m8!1m7!1sCAoSLEFGMVFpcE1iR1FBZk1qQ1pKTm8zWElqVVpqQmVibVlDZm1VN1RkQkNNcGdu!2m2!1d12.305163!2d76.655208!3f0!4f0!5f0.7820865974627469"
      },
      {
        name: "Coorg Hills",
        description: "Lush green hills and coffee plantations — a nature lover's paradise.",
        weather: "22°C, Misty",
        travelTime: "3h from Mysore",
        streetView: "https://www.google.com/maps/embed?pb=!4v1699538777777!6m8!1m7!1sCAoSLEFGMVFpcE5MQm90QlB6NmlnUWx4MGVka2VwUDFhQ2lZb2YxSVl5NGVrNUtM!2m2!1d12.4208!2d75.7397!3f0!4f0!5f0.7820865974627469"
      },
      {
        name: "Hampi Temples",
        description: "UNESCO World Heritage site showcasing Vijayanagara empire ruins.",
        weather: "30°C, Clear",
        travelTime: "6h from Bangalore",
        streetView: "https://www.google.com/maps/embed?pb=!4v1699538666666!6m8!1m7!1sCAoSLEFGMVFpcE5hMV8zTVZ4NjZqakgxZ1pHdk9nSmxNTE1pZXp1VjZzc1Z6MmtP!2m2!1d15.335!2d76.46!3f0!4f0!5f0.7820865974627469"
      }
    ];

    sampleData.forEach(place => {
      const card = document.createElement("div");
      card.className = "place-card";
      card.innerHTML = `
        <h3>${place.name}</h3>
        <p>${place.description}</p>
        <div class="meta">
          <small>🌦️ ${place.weather}</small> | 
          <small>🚗 ${place.travelTime}</small>
        </div>
        <button class="viewVRBtn">View in VR</button>
      `;
      card.querySelector(".viewVRBtn").addEventListener("click", () => openVR(place));
      itineraryContainer.appendChild(card);
    });
  }, 1500);
}

function showMap() {
  const mapSection = document.getElementById("mapSection");
  mapSection.classList.remove("hidden");

  setTimeout(() => {
    mapSection.scrollIntoView({ behavior: "smooth" });

    if (!mapInitialized) {
      initMap();
      mapInitialized = true;
    } else {
      google.maps.event.trigger(map, 'resize');
      map.setCenter({ lat: 12.9716, lng: 77.5946 });
    }
  }, 200);
}

function openVR(place) {
  const vrModal = document.getElementById("vrModal");
  const vrContainer = document.getElementById("vrContainer");
  const vrTitle = document.getElementById("vrTitle");
  
  vrTitle.textContent = `${place.name} — 360° Preview`;
  vrContainer.innerHTML = "";

  // Remove hidden class and add show class
  vrModal.classList.remove("hidden");
  vrModal.classList.add("show");

  // Prevent body scroll when modal is open
  document.body.style.overflow = "hidden";

  // Get coordinates for the place
  const coordinates = getCoordinatesForPlace(place.name);
  
  if (coordinates) {
    // Use Google Street View with proper embed URL
    // Try using the provided streetView URL first, then fallback to coordinates
    let streetViewUrl = place.streetView;
    
    if (!streetViewUrl || !streetViewUrl.includes('google.com/maps')) {
      // Build a proper Google Street View embed URL
      streetViewUrl = `https://www.google.com/maps/embed?pb=!4v${Date.now()}!6m8!1m7!1s${coordinates.panoId}!2m2!1d${coordinates.lat}!2d${coordinates.lng}!3f0!4f0!5f0.7820865974627469`;
    }
    
    const iframe = document.createElement("iframe");
    iframe.src = streetViewUrl;
    iframe.style.border = "none";
    iframe.style.width = "100%";
    iframe.style.height = "100%";
    iframe.style.display = "block";
    iframe.allowFullscreen = true;
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    iframe.setAttribute("allow", "fullscreen");
    iframe.setAttribute("frameborder", "0");
    iframe.setAttribute("scrolling", "no");
    
    // Add error handling
    iframe.onerror = () => {
      vrContainer.innerHTML = `
        <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; padding: 2rem; text-align: center;">
          <p style="color: #64748b; font-size: 1.1rem; margin-bottom: 1rem;">Unable to load Street View.</p>
          <a href="https://www.google.com/maps/@${coordinates.lat},${coordinates.lng},3a,75y,0h,90t/data=!3m6!1e1!3m4!1s${coordinates.panoId}!2e0!7i16384!8i8192" 
             target="_blank" 
             style="color: #2563eb; text-decoration: none; font-weight: 600; margin-top: 1rem;">
            Open in Google Street View →
          </a>
        </div>
      `;
    };
    
    vrContainer.appendChild(iframe);
  } else if (place.streetView) {
    // Fallback to provided streetView URL
    const iframe = document.createElement("iframe");
    iframe.src = place.streetView;
    iframe.style.border = "none";
    iframe.style.width = "100%";
    iframe.style.height = "100%";
    iframe.style.display = "block";
    iframe.allowFullscreen = true;
    iframe.loading = "lazy";
    iframe.referrerPolicy = "no-referrer-when-downgrade";
    iframe.setAttribute("allow", "fullscreen");
    iframe.setAttribute("frameborder", "0");
    vrContainer.appendChild(iframe);
  } else {
    vrContainer.innerHTML = `
      <div style="display: flex; flex-direction: column; align-items: center; justify-content: center; height: 100%; padding: 2rem; text-align: center;">
        <p style="color: #64748b; font-size: 1.1rem; margin-bottom: 1rem;">No VR view available for this location.</p>
        <p style="color: #94a3b8; font-size: 0.9rem;">Try searching for "${place.name}" in Google Street View</p>
      </div>
    `;
  }
}

// Helper function to get coordinates for places
function getCoordinatesForPlace(placeName) {
  const placeCoordinates = {
    "Mysore Palace": { lat: 12.305163, lng: 76.655208, panoId: "CAoSLEFGMVFpcE1iR1FBZk1qQ1pKTm8zWElqVVpqQmVibVlDZm1VN1RkQkNNcGdu" },
    "Coorg Hills": { lat: 12.4208, lng: 75.7397, panoId: "CAoSLEFGMVFpcE5MQm90QlB6NmlnUWx4MGVka2VwUDFhQ2lZb2YxSVl5NGVrNUtM" },
    "Hampi Temples": { lat: 15.335, lng: 76.46, panoId: "CAoSLEFGMVFpcE5hMV8zTVZ4NjZqakgxZ1pHdk9nSmxNTE1pZXp1VjZzc1Z6MmtP" }
  };
  
  return placeCoordinates[placeName] || null;
}

// -------------------------
// GOOGLE MAPS INITIALIZATION
// -------------------------
let map;
let mapInitialized = false;

function initMap() {
  const karnataka = { lat: 12.9716, lng: 77.5946 };

  map = new google.maps.Map(document.getElementById("map"), {
    center: karnataka,
    zoom: 7,
  });

  const destinations = [
    { position: { lat: 12.3052, lng: 76.6552 }, title: "Mysore Palace" },
    { position: { lat: 12.4208, lng: 75.7397 }, title: "Coorg Hills" },
    { position: { lat: 15.335, lng: 76.46 }, title: "Hampi Temples" },
  ];

  destinations.forEach(dest => {
    new google.maps.Marker({
      position: dest.position,
      map: map,
      title: dest.title,
    });
  });
}

// -------------------------
// AI TRIP PLANNER SECTION
// -------------------------
document.addEventListener("DOMContentLoaded", () => {
  // Create AI section dynamically (if not in HTML)
  const aiSection = document.createElement("section");
  aiSection.id = "aiSection";
  aiSection.innerHTML = `
    <form id="tripForm">
      <input type="text" id="startPlace" placeholder="Enter your start location..." required />
      <input type="number" id="days" placeholder="Number of travel days" required min="1" />
      <button type="submit">Generate AI Trip</button>
    </form>
    <div id="loadingTrip" class="hidden">🧭 Planning your journey...</div>
    <div id="tripResult" class="hidden"></div>
  `;

  const heroSection = document.querySelector(".hero");
  heroSection.insertAdjacentElement("afterend", aiSection);

  // Handle trip form submit
  document.getElementById("tripForm").addEventListener("submit", async (e) => {
    e.preventDefault();

    const startPlace = document.getElementById("startPlace").value;
    const days = parseInt(document.getElementById("days").value);
    const loading = document.getElementById("loadingTrip");
    const result = document.getElementById("tripResult");

    loading.classList.remove("hidden");
    result.classList.add("hidden");

    try {
      const response = await fetch("/api/plan-trip", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startPlace, days }),
      });

      const data = await response.json();
      loading.classList.add("hidden");
      result.classList.remove("hidden");

      if (data.success) {
        result.innerHTML = `
          <h2>AI Trip Plan from ${data.startPlace}</h2>
          <p><strong>Duration:</strong> ${data.totalDays} days</p>
          <p><strong>Dates:</strong> ${data.startDate} → ${data.endDate}</p>
          <p><strong>Total Cost:</strong> ₹${data.totalCost}</p>
          <p><strong>Fastest Route:</strong> ${data.fastestRoute}</p>
          <h3>📍 Places to Visit:</h3>
          <ul>
            ${data.itinerary
              .map(
                (p) => `
              <li>
                <strong>${p.level}</strong> — ${p.place}<br/>
                🚌 Mode: ${p.travelMode} | 🌤️ ${p.weather} | 💰 ₹${p.cost}
              </li>
            `
              )
              .join("")}
          </ul>
        `;
      } else {
        result.innerHTML = `<p style="color:red;">❌ Unable to generate trip plan.</p>`;
      }
    } catch (error) {
      console.error("Error:", error);
      loading.classList.add("hidden");
      alert("Error generating AI trip plan. Please try again.");
    }
  });
});
document.getElementById("tripForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const startPlace = document.getElementById("startPlace").value;
  const days = parseInt(document.getElementById("days").value);
  const loading = document.getElementById("loadingTrip");
  const result = document.getElementById("tripResult");

  loading.classList.remove("hidden");
  result.classList.add("hidden");

  try {
    const response = await fetch("/api/plan-trip", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ startPlace, days }),
    });

    const data = await response.json();

    loading.classList.add("hidden");
    result.classList.remove("hidden");

    if (data.error) {
      result.innerHTML = `<p style="color:red;">❌ Unable to generate trip plan. Please try again.</p>`;
      return;
    }

    result.innerHTML = `
      <h2>AI Trip Plan from ${data.startPlace}</h2>
      <p><strong>Duration:</strong> ${data.totalDays} days</p>
      <p><strong>Dates:</strong> ${data.startDate} → ${data.endDate}</p>
      <p><strong>Total Cost:</strong> ₹${data.totalCost}</p>
      <p><strong>Fastest Route:</strong> ${data.fastestRoute}</p>

      <h3>📍 Places to Visit:</h3>
      <ul>
        ${data.itinerary
          .map(
            (p) => `
          <li>
            <strong>${p.level}</strong> — ${p.place}<br/>
            🚌 ${p.travelMode} | 🌦️ ${p.weather} | 💰 ₹${p.cost}
          </li>
        `
          )
          .join("")}
      </ul>
    `;
  } catch (err) {
    loading.classList.add("hidden");
    alert("Error generating trip plan. Please check your server connection.");
  }
});
