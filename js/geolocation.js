
export function getCurrentLocation() {
    return new Promise((resolve, reject) => {
        if (!navigator.geolocation) {
            reject(new Error("Your browser could not load your geolocation"));
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const latitude = position.coords.latitude;
                const longitude = position.coords.longitude;

                resolve({
                    latitude,
                    longitude
                });
            },

            (error) => {
                let message;

                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        message = "You denied access to geolocation";
                        break;

                    case error.POSITION_UNAVAILABLE:
                        message = "Could not identify your geolocation";
                        break;

                    default:
                        message = "An error has occured while identifing your geolocation";
                }

                reject(new Error(message));
            },

            {
                enableHighAccuracy: false,
                timeout: 10000,
                maximumAge: 300000
            }
        );
    });
}
