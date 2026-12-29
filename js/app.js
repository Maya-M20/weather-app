import { loadData, saveData } from "./storage.js";

const testData = {
    primaryCity: {
        name: "Amsterdam",
        latitude: 52.3676,
        longitude: 4.9041
    },
    cities: [],
    selectedCity: "Amsterdam"
};

saveData(testData);

const loadedData = loadData();

console.log(loadedData);