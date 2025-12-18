const input = document.getElementById('input');
const btn = document.getElementById('btn');
const apiKey = 'e3a46268fdc2475cb63214712240202';
const cityName = document.getElementById('city-name');
const dateTime = document.getElementById('date-time');
const condition2 = document.getElementById('condition2');
const temp = document.getElementById('temp');
const humidity = document.getElementById('humidity');
const countryy = document.getElementById('country');
const locat = document.getElementById('getlocation');
const cities = document.getElementsByClassName('city');
const bgImage = document.getElementById('bgImage');

const fetchData = async (url) => {
  try {
    const data = await fetch(url);
    if (!data.ok) throw new Error(data.statusText);
    return data.json();
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const updateWeatherInfo = (result) => {
  const { error, location, current } = result;
  if (error) {
    cityName.innerText = `Error: ${error.message}`;
    [countryy, dateTime, temp, humidity, condition2].forEach((elem) => {
      elem.innerText = '';
    });
    bgImage.src = '';
  } else {
    const { name, country, localtime } = location;
    cityName.innerText = name;
    countryy.innerText = country;
    dateTime.innerText = localtime;
    temp.innerText = `${current.temp_c} °C`;
    humidity.innerText = `${current.humidity} %`;
    condition2.innerText = current.condition.text;

    const isDay = current.is_day === 1 ? 'day' : 'night';
    const codes = [
      [1000], // clear
      [1003, 1006, 1009], // cloudy
      [1180, 1183, 1186, 1189, 1192, 1195, 1240, 1243, 1246], // rainy
      [1210, 1213, 1216, 1219, 1222, 1225, 1255, 1258], // snowy
    ];

    const imageUrls = [
      `./Videos/${isDay}/clear.jpg`,
      `./Videos/${isDay}/cloudy.jpg`,
      `./Videos/${isDay}/rainy.jpg`,
      `./Videos/${isDay}/snowy.jpg`,
    ];

    for (let i = 0; i < codes.length; i++) {
      if (codes[i].includes(current.condition.code)) {
        bgImage.src = imageUrls[i];
        break;
      }
    }
  }
};

const getData = async (cityName) => {
  try {
    const result = await fetchData(
      `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${cityName}&aqi=no`,
    );
    return result;
  } catch (error) {
    return {
      error: { message: 'Failed to fetch data. Please try again later.' },
    };
  }
};

const getlocation = async (lat, long) => fetchData(
  `https://api.weatherapi.com/v1/current.json?key=${apiKey}&q=${lat},${long}&aqi=no`,
);

const gotlocation = async (position) => {
  try {
    const result = await getlocation(
      position.coords.latitude,
      position.coords.longitude,
    );
    updateWeatherInfo(result);
  } catch (error) {
    cityName.innerText = 'Error fetching weather based on location';
  }
};

const failedlocation = () => console.log('failed to locate location');

btn.addEventListener('click', async (e) => {
  e.preventDefault();
  if (input.value.length === 0) {
    alert('Please type a city name');
    return;
  }
  try {
    const result = await getData(input.value);
    updateWeatherInfo(result);
  } catch (error) {
    cityName.innerText = 'Error to fetch weather';
  }
});

locat.addEventListener('click', () =>
  navigator.geolocation.getCurrentPosition(gotlocation, failedlocation)
);

[...cities].forEach((element) => {
  element.addEventListener('click', async () => {
    const cityName = element.innerText;
    const result = await getData(cityName);
    updateWeatherInfo(result);
  });
});

window.addEventListener('load', async () => {
  navigator.geolocation.getCurrentPosition(gotlocation, failedlocation);
});
