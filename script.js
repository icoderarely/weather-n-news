// Light/Dark mode toggle JS placeholder (you'll implement actual logic)
const themeSwitch = document.getElementById('themeSwitch');
themeSwitch.addEventListener('click', () => {
    document.body.classList.toggle('dark');
});

// Weather Info

const inputBox = document.querySelector('#cityInput');

function renderWeatherData({
    city,
    country,
    iconCode,
    temp,
    desc,
    feelsLike,
    humidity,
    wind,
    pressure,
    sunrise,
    sunset,
}) {
    // Target container
    const weatherCard = document.getElementById('weatherCard');

    // Clear existing content (optional)
    weatherCard.innerHTML = '';

    // City and weather summary container
    const cityName = document.createElement('h2');
    cityName.classList.add('weather-city');
    cityName.textContent = `${city}, ${country}`; // placeholder

    const weatherSummary = document.createElement('div');
    weatherSummary.classList.add('weather-summary');

    const weatherIcon = document.createElement('img');
    weatherIcon.classList.add('weather-icon');
    weatherIcon.src = `https://openweathermap.org/img/wn/${iconCode}@2x.png`; // placeholder for icon URL
    weatherIcon.alt = 'Weather Icon';

    const weatherTemp = document.createElement('span');
    weatherTemp.classList.add('weather-temp');
    weatherTemp.textContent = `${temp}°C`; // placeholder

    const weatherDesc = document.createElement('span');
    weatherDesc.classList.add('weather-desc');
    weatherDesc.textContent = desc; // placeholder

    weatherSummary.appendChild(weatherIcon);
    weatherSummary.appendChild(weatherTemp);
    weatherSummary.appendChild(weatherDesc);

    // Details grid
    const weatherDetails = document.createElement('div');
    weatherDetails.classList.add('weather-details');

    const detailsData = [
        {label: 'Feels like', value: `${feelsLike}°C`},
        {label: 'Humidity', value: `${humidity}%`},
        {label: 'Wind', value: `${wind} km/h`},
        {label: 'Pressure', value: `${pressure} hPa`},
        {label: 'Sunrise', value: `${sunrise}`},
        {label: 'Sunset', value: `${sunset}`},
    ];

    detailsData.forEach((detail) => {
        const detailItem = document.createElement('div');
        detailItem.classList.add('weather-detail-item');

        const detailLabel = document.createElement('span');
        detailLabel.classList.add('detail-label');
        detailLabel.textContent = detail.label;

        const detailValue = document.createElement('span');
        detailValue.classList.add('detail-value');
        detailValue.textContent = detail.value;

        detailItem.appendChild(detailLabel);
        detailItem.appendChild(detailValue);
        weatherDetails.appendChild(detailItem);
    });

    // Append all to weatherCard
    weatherCard.appendChild(cityName);
    weatherCard.appendChild(weatherSummary);
    weatherCard.appendChild(weatherDetails);
}

async function fetchGeocoding(userInput) {
    try {
        const city = userInput;
        const response = await fetch(
            `${window.env.GEO_API_URL}?q=${city}&limit=5&appid=${window.env.API_KEY}`,
        );
        if (!response.ok)
            throw new Error(`HTTP error! status: ${response.status}`);
        const data = await response.json();
        // console.log(data[0]);
        // const [lat, lon] = [data[0].lat, data[0].lon, data[0].name];
        // console.log(lon, lat);
        // return [lat, lon];
        return [data[0].lat, data[0].lon, data[0].name];
    } catch (error) {
        console.log(error);
    }
}

function toLocalAmPm(unixSeconds, timezoneOffsetSeconds) {
    if (!unixSeconds || typeof timezoneOffsetSeconds !== 'number') return null;
    // Convert to milliseconds and apply location's timezone offset
    const localTimestamp = (unixSeconds + timezoneOffsetSeconds) * 1000;
    return new Date(localTimestamp).toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
        timeZone: 'UTC',
    });
}

async function fetchWeatherData([lat, lon, name]) {
    const response = await fetch(
        `${window.env.WEATHER_API_URL}?lat=${lat}&lon=${lon}&appid=${window.env.API_KEY}&units=metric`,
    );
    const data = await response.json();
    // console.log('i am here', lat, lon, 'more data: ', data);
    const timezoneOffset = data.timezone;
    return {
        city: name,
        country: data.sys?.country,
        iconCode: data.weather[0]?.icon,
        temp: Math.floor(data.main?.temp),
        desc: data.weather[0]?.description,
        feelsLike: Math.floor(data.main?.feels_like),
        humidity: data.main?.humidity,
        wind: Math.round(data.wind?.speed * 3.6),
        pressure: data.main?.pressure,
        sunrise: toLocalAmPm(data.sys?.sunrise, timezoneOffset),
        sunset: toLocalAmPm(data.sys?.sunset, timezoneOffset),
    };
}

async function fetchData() {
    const userInput = inputBox.value;
    inputBox.value = '';
    // const [lat, lon] = await fetchGeocoding(userInput);
    const cityDetails = await fetchGeocoding(userInput);
    // other way around
    // fetchGeocoding(userInput).then(([lon, lat]) => {
    //     fetchWeatherData(lon, lat);
    // });
    const weatherData = await fetchWeatherData(cityDetails);
    console.log(weatherData);
    renderWeatherData(weatherData);
}

document.querySelector('#searchBtn').addEventListener('click', fetchData);
