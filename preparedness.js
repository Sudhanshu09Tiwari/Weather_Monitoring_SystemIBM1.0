// Dark Mode
function toggleDarkMode() {
    document.body.classList.toggle("dark");
    localStorage.setItem("darkMode", document.body.classList.contains("dark"));
}

if (localStorage.getItem("darkMode") === "true") {
    document.body.classList.add("dark");
    document.getElementById("darkToggle").checked = true;
}

// Disaster Data
const disasters = [
    { id: "lightning",  name: "Lightning Strike", icon: "⚡", color: "#f39c12",
      steps: ["Stay indoors during thunderstorms", "Avoid using electrical appliances", "Do not stand under trees", "Stay away from water bodies", "Unplug sensitive electronics", "Seek shelter in a building or car"] },
    
    { id: "earthquake", name: "Earthquake", icon: "🌍", color: "#e74c3c",
      steps: ["Drop, Cover and Hold On", "Stay away from windows and heavy objects", "Do not use elevators", "Move to open area after shaking stops", "Keep emergency kit ready", "Follow official emergency alerts"] },
    
    { id: "hailstorm",  name: "Hailstorm", icon: "❄️", color: "#3498db",
      steps: ["Stay indoors", "Park vehicles under shelter", "Avoid glass windows", "Protect crops and livestock if possible", "Wait until storm completely passes"] },
    
    { id: "flood",      name: "Flood", icon: "🌊", color: "#2980b9",
      steps: ["Move to higher ground immediately", "Avoid walking or driving through flood water", "Turn off electricity and gas", "Listen to emergency alerts", "Keep emergency supplies ready"] },
    
    { id: "tsunami",    name: "Tsunami", icon: "🌊", color: "#1abc9c",
      steps: ["Move to higher ground immediately", "Stay away from coastlines and rivers", "Follow official evacuation routes", "Listen to tsunami warnings", "Do not return until authorities declare it safe"] },
    
    { id: "hurricane",  name: "Hurricane", icon: "🌀", color: "#8e44ad",
      steps: ["Secure windows and doors with shutters", "Stock non-perishable food and water", "Stay indoors away from windows", "Avoid flooded areas", "Follow evacuation orders"] },
    
    { id: "wildfire",   name: "Wildfire", icon: "🔥", color: "#e67e22",
      steps: ["Prepare emergency evacuation kit", "Close all windows and doors", "Stay updated with fire alerts", "Avoid dry grass and wooded areas", "Follow evacuation instructions promptly"] }
];

let currentDisaster = null;
let completedSteps = new Set();

// Render Disaster List as Ordered List
function renderDisasterList() {
    const ul = document.getElementById("disasterList");
    ul.innerHTML = "";

    disasters.forEach((disaster, index) => {
        const li = document.createElement("li");
        li.innerHTML = `<span>${index + 1}.</span> ${disaster.icon} ${disaster.name}`;
        li.onclick = () => {
            document.querySelectorAll('.disaster-list li').forEach(item => item.classList.remove('active'));
            li.classList.add('active');
            showSteps(disaster);
        };
        ul.appendChild(li);
    });
}

// Show Steps
function showSteps(disaster) {
    currentDisaster = disaster;
    completedSteps = new Set(JSON.parse(localStorage.getItem(`completed_${disaster.id}`) || "[]"));

    document.getElementById("selectedDisaster").innerHTML = `${disaster.icon} ${disaster.name}`;

    const list = document.getElementById("stepsList");
    list.innerHTML = "";

    disaster.steps.forEach((step, index) => {
        const li = document.createElement("li");
        const isDone = completedSteps.has(index);

        li.innerHTML = `
            <input type="checkbox" ${isDone ? "checked" : ""} onchange="toggleStep(${index})">
            <span>${step}</span>
        `;
        if (isDone) li.classList.add("completed");
        list.appendChild(li);
    });

    updateProgress();
}

function toggleStep(index) {
    if (!currentDisaster) return;

    if (completedSteps.has(index)) {
        completedSteps.delete(index);
    } else {
        completedSteps.add(index);
    }

    localStorage.setItem(`completed_${currentDisaster.id}`, JSON.stringify(Array.from(completedSteps)));
    showSteps(currentDisaster);   // Refresh
}

function updateProgress() {
    if (!currentDisaster) return;
    const total = currentDisaster.steps.length;
    const done = completedSteps.size;
    const percent = total ? Math.round((done / total) * 100) : 0;

    document.getElementById("progressFill").style.width = percent + "%";
    document.getElementById("progressText").textContent = `${done} of ${total} steps completed`;
}

function printGuide() {
    if (!currentDisaster) {
        alert("Please select a disaster first!");
        return;
    }
    const printWindow = window.open("", "_blank");
    printWindow.document.write(`
        <html><head><title>${currentDisaster.name} - Preparedness Guide</title>
        <style>body{font-family:Arial;padding:40px;line-height:1.6;} h1{color:#00bfff;} li{padding:8px 0;}</style>
        </head><body>
        <h1>🛡️ ${currentDisaster.name} Safety Guide</h1>
        <ol>${currentDisaster.steps.map(s => `<li>${s}</li>`).join('')}</ol>
        <p><strong>Stay Safe! - Weather Monitoring System</strong></p>
        </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
}

// Initialize
document.addEventListener("DOMContentLoaded", () => {
    renderDisasterList();
    
    // Auto select first disaster
    setTimeout(() => {
        document.querySelector('.disaster-list li').click();
    }, 300);
});