
const GEOCODING_API_URL = "https://geocoding-api.open-meteo.com/v1/search";

export async function searchCities(query) {
    const cityName = query.trim();

    if (cityName.length < 2) {
        return [];
    }

    const url = `${GEOCODING_API_URL}?name=${encodeURIComponent(cityName)}&count=5&language=ru&format=json`;

    try {
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error("Не удалось выполнить поиск городов");
        }

        const data = await response.json();

        if (!data.results) {
            return [];
        }

        return data.results.map(city => ({
            name: city.name,
            country: city.country,
            latitude: city.latitude,
            longitude: city.longitude
        }));

    } catch (error) {
        console.error("Ошибка поиска города:", error);
        throw error;
    }
}

export function getCityLabel(city) {
    return city.country
        ? `${city.name}, ${city.country}`
        : city.name;
}

export function getCityId(city) {
    return `${city.name}_${city.country}_${city.latitude}_${city.longitude}`;
}

export function renderCitySuggestions(suggestions, onSelect) {
    const suggestionsList = document.getElementById("city-suggestions");

    suggestionsList.innerHTML = "";

    if (suggestions.length === 0) {
        suggestionsList.hidden = true;
        return;
    }

    suggestions.forEach(city => {
        const item = document.createElement("li");
        const button = document.createElement("button");

        button.type = "button";
        button.textContent = getCityLabel(city);

        button.addEventListener("click", () => {
            onSelect(city);
            suggestionsList.hidden = true;
        });

        item.appendChild(button);
        suggestionsList.appendChild(item);
    });

    suggestionsList.hidden = false;
}

export function renderCities(cities, selectedCity, onSelect) {
    const citiesList = document.getElementById("cities-list");

    citiesList.innerHTML = "";

    cities.forEach(city => {
        const button = document.createElement("button");

        button.type = "button";
        button.className = "city-button";
        button.textContent = getCityLabel(city);

        if (selectedCity === getCityId(city)) {
            button.classList.add("active");
        }

        button.addEventListener("click", () => {
            onSelect(city);
        });

        citiesList.appendChild(button);
    });
}
