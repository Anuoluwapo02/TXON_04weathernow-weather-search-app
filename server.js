
const express = require("express");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(__dirname));

function getWeatherDescription(code) {
    const conditions = {
        0: "Clear Sky",
        1: "Mainly Clear",
        2: "Partly Cloudy",
        3: "Overcast",
        45: "Foggy",
        48: "Rime Fog",
        51: "Light Drizzle",
        53: "Moderate Drizzle",
        55: "Heavy Drizzle",
        61: "Slight Rain",
        63: "Moderate Rain",
        65: "Heavy Rain",
        71: "Slight Snow",
        73: "Moderate Snow",
        75: "Heavy Snow",
        80: "Rain Showers",
        81: "Moderate Rain Showers",
        82: "Heavy Rain Showers",
        95: "Thunderstorm",
        96: "Thunderstorm with Hail",
        99: "Heavy Thunderstorm with Hail"
    };

    return conditions[code] || "Unknown Weather";
}

app.get("/api/weather", async (req, res) => {
    try {
        const city = req.query.city;

        if (!city || !city.trim()) {
            return res.status(400).json({
                error: "Please enter a city name."
            });
        }

        const geoURL = new URL(
            "https://geocoding-api.open-meteo.com/v1/search"
        );

        geoURL.searchParams.set("name", city.trim());
        geoURL.searchParams.set("count", "1");
        geoURL.searchParams.set("language", "en");
        geoURL.searchParams.set("format", "json");

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("City lookup failed.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            return res.status(404).json({
                error: "City Not Found. Please enter a valid city name."
            });
        }

        const location = geoData.results[0];

        const weatherURL = new URL(
            "https://api.open-meteo.com/v1/forecast"
        );

        weatherURL.searchParams.set("latitude", location.latitude);
        weatherURL.searchParams.set("longitude", location.longitude);

        weatherURL.searchParams.set(
            "current",
            "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m"
        );

        weatherURL.searchParams.set("timezone", "auto");

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Weather request failed.");
        }

        const weatherData = await weatherResponse.json();
        const current = weatherData.current;

        res.json({
            city: location.name,
            country: location.country,
            region: location.admin1 || "",
            temperature: current.temperature_2m,
            feelsLike: current.apparent_temperature,
            humidity: current.relative_humidity_2m,
            windSpeed: current.wind_speed_10m,
            precipitation: current.precipitation,
            weatherCode: current.weather_code,
            description: getWeatherDescription(current.weather_code),
            isDay: current.is_day,
            timezone: weatherData.timezone,
            updatedAt: current.time
        });

    } catch (error) {
        console.error(error.message);

        res.status(500).json({
            error: "Unable to fetch weather. Please try again."
        });
    }
});

app.listen(PORT, () => {
    console.log(`WeatherNow server running at http://localhost:${PORT}`);
});
