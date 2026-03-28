const API_URL = "https://flatpricepredictback-1.onrender.com/predict";

export async function predictPrice(data) {
    const response = await fetch(API_URL, {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify(data)

    });

    const result = await response.json();

    return result;
}