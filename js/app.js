import { getWeather, getWeatherDescription } from "./weather.js";

import { getCurrentLocation } from "./geolocation.js";

import { loadData, saveData } from "./storage.js";

import {
    searchCities,
    getCityLabel,
    getCityId,
    renderCitySuggestions,
    renderCities
} from "./cities.js";


const locationLabel = document.getElementById("location-label");
const currentCity = document.getElementById("current-city");
const weatherStatus = document.getElementById("weather-status");

const temperature = document.getElementById("temperature");
const weatherDescription = document.getElementById("weather-description");

const feelsLike = document.getElementById("feels-like");
const windSpeed = document.getElementById("wind-speed");
const humidity = document.getElementById("humidity");

const forecastList = document.getElementById("forecast-list");

const cityForm = document.getElementById("city-form");
const cityInput = document.getElementById("city-input");
const cityError = document.getElementById("city-error");

const refreshButton = document.getElementById("refresh-button");

let appData = loadData();
let searchTimeout = null;


function renderCurrentWeather(data) {
    const current = data.current;

    temperature.textContent = `${Math.round(current.temperature_2m)}°C`;

    weatherDescription.textContent =
        getWeatherDescription(current.weather_code);

    feelsLike.textContent =
        `${Math.round(current.apparent_temperature)}°C`;

    windSpeed.textContent =
        `${Math.round(current.wind_speed_10m)} км/ч`;

    humidity.textContent =
        `${current.relative_humidity_2m}%`;
}


function renderForecast(data) {
    const daily = data.daily;

    forecastList.innerHTML = "";

    daily.time.forEach((date, index) => {
        const card = document.createElement("div");
        card.className = "forecast-card";

        const day = document.createElement("p");
        day.className = "forecast-day";

        const dateObject = new Date(`${date}T00:00:00`);

        day.textContent = dateObject.toLocaleDateString("en-US", {
            weekday: "long",
            day: "numeric",
            month: "long"
        });

        const description = document.createElement("p");
        description.className = "forecast-description";
        description.textContent =
            getWeatherDescription(daily.weather_code[index]);

        const temperatureRange = document.createElement("p");
        temperatureRange.className = "forecast-temperature";

        temperatureRange.textContent =
            `${Math.round(daily.temperature_2m_min[index])}° / ` +
            `${Math.round(daily.temperature_2m_max[index])}°`;

        card.append(day, description, temperatureRange);
        forecastList.appendChild(card);
    });
}


async function loadWeather(city) {
    weatherStatus.textContent = "Loading weather...";
    weatherStatus.hidden = false;

    try {
        const data = await getWeather(
            city.latitude,
            city.longitude
        );

        renderCurrentWeather(data);
        renderForecast(data);

        currentCity.textContent = city.name;

        locationLabel.textContent = city.isCurrentLocation
            ? "Current location"
            : "Selected city";

        weatherStatus.textContent = "";
        weatherStatus.hidden = true;

    } catch (error) {
        console.error(error);

        weatherStatus.textContent =
            "Could not load the weather. Try reloading data.";

        weatherStatus.hidden = false;
    }
}

function getSelectedCity() {
    const allCities = [
        appData.primaryCity,
        ...appData.cities
    ].filter(Boolean);

    return allCities.find(city =>
        getCityId(city) === appData.selectedCity
    );
}

function selectCity(city) {
    appData.selectedCity = getCityId(city);

    saveData(appData);
    updateCitiesList();

    loadWeather(city);
}

function deleteCity(city) {
    const cityId = getCityId(city);

    appData.cities = appData.cities.filter(
        item => getCityId(item) !== cityId
    );

    if (appData.selectedCity === cityId) {
        appData.selectedCity = getCityId(appData.primaryCity);

        loadWeather(appData.primaryCity);
    }

    saveData(appData);

    updateCitiesList();
}

function updateCitiesList() {
    renderCities(
        appData.cities,
        appData.selectedCity,
        selectCity,
        deleteCity
    );
}

function addCity(city) {
    const cityId = getCityId(city);

    const allCities = [
        appData.primaryCity,
        ...appData.cities
    ].filter(Boolean);

    const existingCity = allCities.find(
        item => getCityId(item) === cityId
    );

    if (existingCity) {
        selectCity(existingCity);
        cityInput.value = "";
        cityError.textContent = "";
        return;
    }

    if (!appData.primaryCity) {
        appData.primaryCity = city;
    } else {
        appData.cities.push(city);
    }

    appData.selectedCity = cityId;

    saveData(appData);
    updateCitiesList();
    loadWeather(city);

    cityInput.value = "";
    cityError.textContent = "";

    document.getElementById("city-suggestions").hidden = true;
}


cityInput.addEventListener("input", () => {
    clearTimeout(searchTimeout);

    const query = cityInput.value.trim();

    cityError.textContent = "";

    if (query.length < 2) {
        document.getElementById("city-suggestions").hidden = true;
        return;
    }

    searchTimeout = setTimeout(async () => {
        try {
            const suggestions = await searchCities(query);

            renderCitySuggestions(suggestions, addCity);

        } catch (error) {
            cityError.textContent = "Error while finding. Try again.";
        }
    }, 300);
});


cityForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const query = cityInput.value.trim();

    if (query.length < 2) {
        cityError.textContent = "Insert city name.";
        return;
    }

    try {
        const suggestions = await searchCities(query);

        if (suggestions.length === 0) {
            cityError.textContent = "The city is not found.";
            return;
        }

        if (suggestions.length === 1) {
            addCity(suggestions[0]);
            return;
        }

        renderCitySuggestions(suggestions, addCity);

    } catch (error) {
        cityError.textContent = "Could not make a city search.";
    }
});


refreshButton.addEventListener("click", () => {
    const city = getSelectedCity();

    if (city) {
        loadWeather(city);
    }
});

async function initApp() {
    if (!appData.primaryCity) {
        try {
            const location = await getCurrentLocation();

            appData.primaryCity = {
                name: "Current location",
                latitude: location.latitude,
                longitude: location.longitude,
                isCurrentLocation: true
            };

        } catch (error) {
            console.warn("Location is not available:", error.message);

            weatherStatus.textContent =
                "ould not get your location. Insert the city name.";

            weatherStatus.hidden = false;
        }
    }

    if (!appData.primaryCity && appData.cities.length > 0) {
        appData.primaryCity = appData.cities.shift();
    }

    if (!appData.selectedCity && appData.primaryCity) {
        appData.selectedCity = getCityId(appData.primaryCity);
    }

    saveData(appData);

    updateCitiesList();

    const selectedCity = getSelectedCity();

    if (selectedCity) {
        await loadWeather(selectedCity);
    }
}

initApp();






