function toggleDarkMode()
{
document.body.classList.toggle("dark");
}

/* Create Map */

var map = L.map('map').setView([20, 0], 2);

L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{
maxZoom:18
}).addTo(map);


/* Get Earthquake Data from USGS */

fetch("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/all_month.geojson")
.then(function(response){
return response.json();
})
.then(function(data){

data.features.forEach(function(eq){

var coords = eq.geometry.coordinates;

var magnitude = eq.properties.mag;

var place = eq.properties.place;

var time = new Date(eq.properties.time).toDateString();

L.marker([coords[1], coords[0]]).addTo(map)
.bindPopup(
"<b>Earthquake</b><br>"+
"Location: "+place+"<br>"+
"Magnitude: "+magnitude+"<br>"+
"Date: "+time
);

});

});