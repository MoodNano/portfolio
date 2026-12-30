const Root = document.documentElement;
const ReducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let SavedTheme = null;
let SavedMusic = null;

try {
	SavedTheme = localStorage.getItem("mood-theme");
	SavedMusic = localStorage.getItem("mood-music");
} catch {
	console.warn("Couldn't read the saved settings");
}

Root.dataset.theme = SavedTheme === "dark" ? "dark" : "light";
Root.dataset.music = SavedMusic === "off" ? "off" : "on";

if ((!ReducedMotion.matches) && (!location.hash)) {
	Root.classList.add("intro");
	history.scrollRestoration = "manual";
}
