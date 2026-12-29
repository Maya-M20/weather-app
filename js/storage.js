const STORAGE_KEY = "weatherAppData";

export function loadData() {
    const savedData = localStorage.getItem(STORAGE_KEY);

    if (savedData) {
        return JSON.parse(savedData);
    }

    return {
        primaryCity: null,
        cities: [],
        selectedCity: null
    };
}

export function saveData(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}
