const STORAGE_KEY = "hachi-accessibility-preferences";
const root = document.documentElement;
const body = document.body;
const toggle = document.getElementById("accessibility-toggle");
const panel = document.getElementById("accessibility-panel");
const closeButton = document.getElementById("accessibility-close");
const resetButton = document.getElementById("accessibility-reset");
const contrastSelect = document.getElementById("accessibility-contrast");
const fontButtons = [...document.querySelectorAll("[data-font-scale]")];

const defaults = { fontScale: 100, contrast: "default" };
let preferences = { ...defaults };

function readPreferences() {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return { ...defaults };
        const parsed = JSON.parse(stored);
        const allowedScales = [100, 125, 150, 200];
        const allowedContrasts = ["default", "high", "inverted"];
        return {
            fontScale: allowedScales.includes(Number(parsed.fontScale)) ? Number(parsed.fontScale) : 100,
            contrast: allowedContrasts.includes(parsed.contrast) ? parsed.contrast : "default"
        };
    } catch {
        return { ...defaults };
    }
}

function savePreferences() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences)); }
    catch (error) { console.warn("Não foi possível salvar preferências de acessibilidade.", error); }
}

function applyPreferences() {
    root.style.fontSize = `${preferences.fontScale}%`;
    body.classList.toggle("accessibility-high-contrast", preferences.contrast === "high");
    body.classList.toggle("accessibility-inverted-contrast", preferences.contrast === "inverted");
    fontButtons.forEach((button) => {
        const selected = Number(button.dataset.fontScale) === preferences.fontScale;
        button.setAttribute("aria-pressed", String(selected));
    });
    contrastSelect.value = preferences.contrast;
}

function setPanelOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar opções de acessibilidade" : "Abrir opções de acessibilidade");
    if (open) closeButton.focus();
    else toggle.focus();
}

toggle.addEventListener("click", () => setPanelOpen(panel.hidden));
closeButton.addEventListener("click", () => setPanelOpen(false));
fontButtons.forEach((button) => {
    button.addEventListener("click", () => {
        preferences.fontScale = Number(button.dataset.fontScale);
        applyPreferences();
        savePreferences();
    });
});
contrastSelect.addEventListener("change", () => {
    preferences.contrast = contrastSelect.value;
    applyPreferences();
    savePreferences();
});
resetButton.addEventListener("click", () => {
    preferences = { ...defaults };
    applyPreferences();
    savePreferences();
});
document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) setPanelOpen(false);
});

preferences = readPreferences();
applyPreferences();
