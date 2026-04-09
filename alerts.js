// Dark Mode
function toggleDarkMode() {
    document.body.classList.toggle("dark");
    localStorage.setItem("darkMode", document.body.classList.contains("dark") ? "enabled" : "disabled");
}

if (localStorage.getItem("darkMode") === "enabled") {
    document.body.classList.add("dark");
    document.getElementById("darkToggle").checked = true;
}

// Main Function
async function checkAlerts() {
    const input = document.getElementById('locationInput').value.trim();
    const errorDiv = document.getElementById('error');
    const currentCard = document.getElementById('currentWeatherCard');
    const alertsGrid = document.getElementById('alertsGrid');

    errorDiv.textContent = '';
    currentCard.innerHTML = '';
    alertsGrid.innerHTML = '<p style="text-align:center; color:#666;">Loading...</p>';

    if (!input) {
        errorDiv.textContent = "Please enter a city name or pincode.";
        return;
    }

    try {
        // Step 1: Get coordinates using Nominatim
        const geoRes = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(input + ", India")}&format=json&limit=1`
        );
        const geoData = await geoRes.json();

        if (geoData.length === 0) throw new Error("Location not found. Try another city/pincode.");

        const { lat, lon, display_name } = geoData[0];
        const placeName = display_name.split(',')[0].trim() || input;

        // Step 2: Get Current Weather + Alerts from WeatherAPI
        const apiKey = "ae9507deb2d64b608c8120728261203";   // Your key
        const url = `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${lat},${lon}&alerts=yes`;

        const res = await fetch(url);
        if (!res.ok) throw new Error("Failed to fetch weather data");

        const data = await res.json();

        // Display Current Weather
        displayCurrentWeather(data, placeName);

        // Display Alerts
        displayAlerts(data.alerts, placeName);

    } catch (err) {
        errorDiv.textContent = err.message;
        alertsGrid.innerHTML = '';
    }
}

function displayCurrentWeather(data, placeName) {
    const current = data.current;
    const card = document.getElementById('currentWeatherCard');

    const time = new Date().toLocaleString('en-IN', {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
        hour: '2-digit', minute: '2-digit'
    });

    card.innerHTML = `
        <div class="current-header">
            <h3>${placeName}</h3>
            <p class="current-time">${time}</p>
        </div>
        <div class="weather-main">
            <div class="big-temp">${Math.round(current.temp_c)}°C</div>
            <div class="feels-like">Feels like ${Math.round(current.feelslike_c)}°C</div>
        </div>
        <div class="weather-details-grid">
            <div class="detail"><i class="fas fa-tint"></i> Humidity: ${current.humidity}%</div>
            <div class="detail"><i class="fas fa-wind"></i> Wind: ${current.wind_kph} km/h ${current.wind_dir}</div>
            <div class="detail"><i class="fas fa-compress-alt"></i> Pressure: ${current.pressure_mb} hPa</div>
            <div class="detail"><i class="fas fa-eye"></i> Visibility: ${current.vis_km} km</div>
            <div class="detail"><i class="fas fa-mountain"></i> Elevation: ${data.location?.elevation || 'N/A'} m above sea level</div>
        </div>
    `;
}

function displayAlerts(alertsData, placeName) {
    const grid = document.getElementById('alertsGrid');

    if (!alertsData || !alertsData.alert || alertsData.alert.length === 0) {
        grid.innerHTML = `
            <div class="no-alert">
                ✅ <strong>No Active Severe Alerts</strong> for ${placeName} right now.<br>
                <small>Stay safe!</small>
            </div>`;
        return;
    }

    let html = '';
    alertsData.alert.forEach(alert => {
        const severity = alert.severity?.toLowerCase() || 'moderate';
        let severityClass = 'moderate';
        if (severity.includes('severe') || severity.includes('extreme')) severityClass = 'severe';
        else if (severity.includes('moderate')) severityClass = 'moderate';
        else severityClass = 'low';

        html += `
            <div class="alert-card ${severityClass}">
                <div class="alert-icon">⚠️</div>
                <div class="alert-content">
                    <h4>${alert.headline || alert.event || "Weather Alert"}</h4>
                    <p>${alert.desc || alert.msg || "Potential threat detected."}</p>
                    <div class="alert-meta">
                        <span>Effective: ${alert.effective || 'Now'}</span><br>
                        <span>Expires: ${alert.expires || 'Until further notice'}</span>
                    </div>
                    <span class="severity-badge ${severityClass}">${alert.severity || 'Moderate'}</span>
                </div>
            </div>`;
    });

    grid.innerHTML = html;
}

// Get User Location
function getUserLocation() {
    if (!navigator.geolocation) {
        alert("Geolocation is not supported by your browser.");
        return;
    }

    navigator.geolocation.getCurrentPosition(async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        try {
            const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
            const data = await res.json();
            const city = data.city || data.locality || "Current Location";

            document.getElementById("locationInput").value = city;
            checkAlerts();
        } catch (e) {
            checkAlerts(); // fallback
        }
    }, () => {
        alert("Unable to get your location. Please enter city manually.");
    });
}

// Auto load default city on page load
document.addEventListener("DOMContentLoaded", () => {
    checkAlerts();
});