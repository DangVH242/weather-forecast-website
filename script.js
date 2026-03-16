const lat = 21.0285
const lon = 105.8542

let weatherData
let airData

async function loadWeather(){

const weather = await fetch(
`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,precipitation,wind_speed_10m,uv_index,weather_code&hourly=temperature_2m,precipitation_probability,wind_speed_10m,uv_index,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code,sunrise,sunset&timezone=auto`
)

const air = await fetch(
`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lat}&longitude=${lon}&hourly=pm2_5`
)

weatherData = await weather.json()
airData = await air.json()

renderCurrent()
renderWeek()
renderHourly("temp")

document.querySelectorAll(".tab").forEach(btn=>{
btn.onclick=()=>{
document.querySelectorAll(".tab").forEach(b=>b.classList.remove("active"))
btn.classList.add("active")
renderHourly(btn.dataset.tab)
}
})

}

function icon(code){

if(code===0)
return "wi-day-sunny"

if(code===1 || code===2)
return "wi-day-cloudy"

if(code===3)
return "wi-cloudy"

if(code>=45 && code<=48)
return "wi-fog"

if(code>=51 && code<=67)
return "wi-rain"

if(code>=71 && code<=77)
return "wi-snow"

if(code>=80 && code<=82)
return "wi-showers"

if(code>=95)
return "wi-thunderstorm"

return "wi-cloudy"
}

function renderCurrent(){

const c = weatherData.current

document.getElementById("temperature").innerText =
Math.round(c.temperature_2m)

document.getElementById("humidity").innerText =
c.relative_humidity_2m

document.getElementById("precip").innerText =
c.precipitation

document.getElementById("wind").innerText =
c.wind_speed_10m

document.getElementById("uv").innerText =
c.uv_index

document.getElementById("mainIcon").className =
"wi " + icon(c.weather_code)

document.getElementById("time").innerText =
"Updated: "+new Date().toLocaleTimeString()

}

function getCurrentHourIndex(){

const now = new Date()

for(let i=0;i<weatherData.hourly.time.length;i++){

const t = new Date(weatherData.hourly.time[i])

if(t.getHours()===now.getHours())
return i

}

return 0

}

function tempIcon(t){

if(t <= 10)
return "wi-snowflake-cold"

if(t <= 20)
return "wi-day-cloudy"

if(t <= 30)
return "wi-day-sunny"

return "wi-hot"

}

function rainIcon(p){

if(p < 20)
return "wi-cloud"

if(p < 50)
return "wi-sprinkle"

if(p < 80)
return "wi-rain"

return "wi-thunderstorm"

}

function windIcon(w){

if(w < 10)
return "wi-wind-beaufort-1"

if(w < 25)
return "wi-wind-beaufort-3"

if(w < 40)
return "wi-wind-beaufort-5"

return "wi-strong-wind"

}

function uvIcon(u){

if(u < 3)
return "wi-day-sunny"

if(u < 6)
return "wi-day-sunny-overcast"

if(u < 8)
return "wi-hot"

return "wi-day-lightning"

}

function airIcon(pm){

if(pm < 12)
return "wi-day-haze"

if(pm < 35)
return "wi-dust"

if(pm < 55)
return "wi-smoke"

return "wi-smog"

}

function renderHourly(type){

const box=document.getElementById("hourly")
box.innerHTML=""

const start=getCurrentHourIndex()

for(let i=0;i<8;i++){

const index=start+i

const time=new Date(weatherData.hourly.time[index])

const code=weatherData.hourly.weather_code[index]

const hour=document.createElement("div")
hour.className="hour"

let value=""

if(type==="temp")
value=Math.round(weatherData.hourly.temperature_2m[index])+"°"

if(type==="precip")
value=weatherData.hourly.precipitation_probability[index]+"%"

if(type==="wind")
value=weatherData.hourly.wind_speed_10m[index]+" km/h"

if(type==="uv")
value=weatherData.hourly.uv_index[index]

if(type==="air")
value=airData.hourly.pm2_5[index]+" PM2.5"

if(type==="sun"){

box.innerHTML=`
<div style="font-size:18px">
Sunrise: ${new Date(weatherData.daily.sunrise[0]).toLocaleTimeString()}
<br>
Sunset: ${new Date(weatherData.daily.sunset[0]).toLocaleTimeString()}
</div>
`
return
}

let iconClass=""

if(type==="temp"){
const t = weatherData.hourly.temperature_2m[index]
iconClass = tempIcon(t)
}

if(type==="precip"){
const p = weatherData.hourly.precipitation_probability[index]
iconClass = rainIcon(p)
}

if(type==="wind"){
const w = weatherData.hourly.wind_speed_10m[index]
iconClass = windIcon(w)
}

if(type==="uv"){
const u = weatherData.hourly.uv_index[index]
iconClass = uvIcon(u)
}

if(type==="air"){
const pm = airData.hourly.pm2_5[index]
iconClass = airIcon(pm)
}

let iconHtml = `<i class="wi ${iconClass}"></i>`

hour.innerHTML=`
<p>${time.getHours()}:00</p>
${iconHtml}
<p>${value}</p>
`

box.appendChild(hour)

}

}

function renderWeek(){

const week=document.getElementById("week")

week.innerHTML=""

for(let i=0;i<7;i++){

const d=document.createElement("div")
d.className="day"

const date = new Date(weatherData.daily.time[i])

let dayLabel

if(i === 0){
    dayLabel = "Today"
}else{
    dayLabel = date.toLocaleDateString("en",{weekday:"short"})
}

const code=weatherData.daily.weather_code[i]

d.innerHTML=`
<p>${dayLabel}</p>
<i class="wi ${icon(code)} weekIcon"></i>
<p>
${Math.round(weatherData.daily.temperature_2m_max[i])}° /
${Math.round(weatherData.daily.temperature_2m_min[i])}°
</p>
`

week.appendChild(d)

}

}

loadWeather()