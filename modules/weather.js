export async function initWeather() {
  const status = document.getElementById('weatherStatus');
  const box = document.getElementById('weatherData');
  status.textContent = 'Getting location…';
  try {
    const { coords } = await new Promise((res, rej) => navigator.geolocation.getCurrentPosition(res, rej, { enableHighAccuracy:true, timeout:8000 }));
    status.textContent = 'Fetching weather…';
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`;
    const r = await fetch(url); const data = await r.json();
    const d0 = data.daily;
    box.innerHTML = `
      <p><strong>Location:</strong> ${coords.latitude.toFixed(2)}, ${coords.longitude.toFixed(2)}</p>
      <p><strong>High / Low:</strong> ${d0.temperature_2m_max[0]}°C / ${d0.temperature_2m_min[0]}°C</p>
      <p><strong>Precipitation:</strong> ${d0.precipitation_sum[0]} mm</p>
      <p><em>Source: Open-Meteo (free)</em></p>
    `;
    status.textContent = 'Today';
  } catch (e) {
    status.textContent = 'Location failed. Please retry.';
  }
}