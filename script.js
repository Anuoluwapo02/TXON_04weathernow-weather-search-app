
const weatherForm = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const message = document.getElementById("message");
const weatherResult = document.getElementById("weatherResult");

function getWeatherIcon(code, isDay) {
    if (code === 0) return isDay ? "☀️" : "🌙";
    if (code === 1 || code === 2) return isDay ? "🌤️" : "☁️";
    if (code === 3) return "☁️";
    if ([45, 48].includes(code)) return "🌫️";
    if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return "🌧️";
    if ([71, 73, 75].includes(code)) return "❄️";
    if ([95, 96, 99].includes(code)) return "⛈️";

    return "🌡️";
}

weatherForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter a city name.";
        message.className = "message";
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Searching...";
    message.textContent = "Fetching weather information...";
    message.className = "message";
    weatherResult.classList.add("hidden");

    try {
        const response = await fetch(
            `/api/weather?city=${encodeURIComponent(city)}`
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || "Unable to get weather.");
        }

        document.getElementById("cityName").textContent = data.city;
        document.getElementById("countryName").textContent =
            [data.region, data.country].filter(Boolean).join(", ");

        document.getElementById("temperature").textContent =
            Math.round(data.temperature);

        document.getElementById("description").textContent =
            data.description;

        document.getElementById("feelsLike").textContent =
            Math.round(data.feelsLike);

        document.getElementById("humidity").textContent =
            `${data.humidity}%`;

        document.getElementById("windSpeed").textContent =
            `${data.windSpeed} km/h`;

        document.getElementById("precipitation").textContent =
            `${data.precipitation} mm`;

        document.getElementById("weatherIcon").textContent =
            getWeatherIcon(data.weatherCode, data.isDay);

        document.getElementById("updatedAt").textContent =
            `Last updated: ${data.updatedAt.replace("T", " ")} (${data.timezone})`;

        weatherResult.classList.remove("hidden");

        message.textContent = "Weather information loaded successfully!";
        message.className = "message success";

    } catch (error) {
        message.textContent = error.message;
        message.className = "message";

    } finally {
        searchBtn.disabled = false;
        searchBtn.textContent = "Get Weather";
    }
});
