function toggleDarkMode()
{
document.body.classList.toggle("dark");
}

let historyList=[];

function getWeather()
{

let city=document.getElementById("cityInput").value;

if(city==="")
{
alert("Enter city name");
return;
}

/* Save history */

historyList.push(city);
updateHistory();

/* Get location */

fetch("https://geocoding-api.open-meteo.com/v1/search?name="+city)

.then(res=>res.json())

.then(data=>{

let lat=data.results[0].latitude;
let lon=data.results[0].longitude;

/* Weather API */

return fetch(
"https://api.open-meteo.com/v1/forecast?latitude="+lat+
"&longitude="+lon+
"&current_weather=true"+
"&hourly=relativehumidity_2m");

})

.then(res=>res.json())

.then(weather=>{

let temp=weather.current_weather.temperature;
let wind=weather.current_weather.windspeed;

document.getElementById("temp").innerHTML=temp+" °C";
document.getElementById("wind").innerHTML=wind+" km/h";

/* Temperature color */

let tempBox=document.getElementById("temp");

if(temp <= 0)
{
tempBox.className = "temp-cold";
document.getElementById("condition").innerHTML = "Freezing";
}

else if(temp > 0 && temp <= 10)
{
tempBox.className = "temp-cold";
document.getElementById("condition").innerHTML = "Very Cold";
}

else if(temp > 10 && temp <= 20)
{
tempBox.className = "temp-normal";
document.getElementById("condition").innerHTML = "Cool";
}

else if(temp > 20 && temp <= 30)
{
tempBox.className = "temp-normal";
document.getElementById("condition").innerHTML = "Normal";
}

else if(temp > 30 && temp <= 38)
{
tempBox.className = "temp-hot";
document.getElementById("condition").innerHTML = "Hot";
}

else if(temp > 38 && temp <= 45)
{
tempBox.className = "temp-hot";
document.getElementById("condition").innerHTML = "Very Hot";
}

else
{
tempBox.className = "temp-hot";
document.getElementById("condition").innerHTML = "Extremely Hot";
}

/* Humidity */

let humidity=weather.hourly.relativehumidity_2m[0];

document.getElementById("humidity").innerHTML=humidity+" %";

/* Air quality (dummy scale) */

if(humidity<40)
document.getElementById("air").innerHTML="Moderate";

else if(humidity<70)
document.getElementById("air").innerHTML="Good";

else
document.getElementById("air").innerHTML="Good";

});

}

/* History function */

function updateHistory()
{

let list=document.getElementById("historyList");

list.innerHTML="";

historyList.slice(-5).forEach(city=>{

let li=document.createElement("li");

li.textContent=city;

list.appendChild(li);

});

}