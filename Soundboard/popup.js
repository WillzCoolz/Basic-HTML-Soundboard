const volumeControl = document.getElementById("volume");
const volumePercent = document.getElementById("volumePercent");
const themeBtn = document.getElementById("themeToggleBtn");
const buttons = document.querySelectorAll(".sound-btn");
const sounds = document.querySelectorAll("audio");

// ---------- Theme ----------
function applyTheme(theme) {
    if (theme === "light") {
        document.body.setAttribute("data-theme", "light");
        themeBtn.textContent = "☀️ Light Mode";
    } else {
        document.body.removeAttribute("data-theme");
        themeBtn.textContent = "🌙 Dark Mode";
    }
}

themeBtn.addEventListener("click", () => {
    const next = document.body.getAttribute("data-theme") === "light" ? "dark" : "light";
    applyTheme(next);
    chrome.storage.local.set({ theme: next });
});

// ---------- Volume ----------
function applyVolume(value) {
    volumeControl.value = value;
    volumePercent.textContent = Math.round(value * 100) + "%";
    sounds.forEach(s => (s.volume = value));
}

volumeControl.addEventListener("input", () => {
    applyVolume(volumeControl.value);
    chrome.storage.local.set({ volume: volumeControl.value });
});

chrome.storage.local.get(["theme", "volume"], (data) => {
    if (data.theme) applyTheme(data.theme);
    applyVolume(data.volume !== undefined ? data.volume : 1);
});

// ---------- Sound buttons ----------
buttons.forEach((button, index) => {
    const sound = document.getElementById("sound" + (index + 1));
    const progressBar = button.querySelector(".progress");

    function reset() {
        progressBar.style.width = "0%";
        button.classList.remove("playing");
    }

    sound.addEventListener("timeupdate", () => {
        if (sound.duration) {
            progressBar.style.width = (sound.currentTime / sound.duration) * 100 + "%";
        }
    });
    sound.addEventListener("ended", reset);
    sound.addEventListener("pause", reset);

    button.addEventListener("click", (e) => {
        const rect = button.getBoundingClientRect();
        const diameter = Math.max(button.clientWidth, button.clientHeight);
        const circle = document.createElement("span");
        circle.style.width = circle.style.height = diameter + "px";
        circle.style.left = (e.clientX - rect.left - diameter / 2) + "px";
        circle.style.top = (e.clientY - rect.top - diameter / 2) + "px";
        circle.classList.add("ripple-effect");
        const old = button.querySelector(".ripple-effect");
        if (old) old.remove();
        button.appendChild(circle);

        sound.currentTime = 0;
        button.classList.add("playing");
        sound.play().catch(reset);
    });
});
