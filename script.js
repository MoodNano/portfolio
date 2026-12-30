const Hero = document.querySelector(".hero");
const Film = document.querySelector(".film");
const TopBar = document.querySelector(".bar");
const Curtain = document.querySelector(".curtain");
const Peek = document.querySelector(".peek");
const PopStars = document.querySelector(".pop-stars");
const Hello = document.querySelector(".hello");
const GamesGrid = document.querySelector(".grid");
const GameTiles = [...document.querySelectorAll(".game")];

const MusicButton = document.getElementById("MusicButton");
const ThemeButton = document.getElementById("ThemeButton");
const CopyButton = document.getElementById("CopyButton");
const PlayButton = document.getElementById("PlayButton");

const TotalVisits = document.getElementById("TotalVisits");
const TotalPlaying = document.getElementById("TotalPlaying");
const PlayingNow = document.getElementById("PlayingNow");

const VideoScreen = document.getElementById("VideoScreen");
const ShowcaseVideo = document.getElementById("ShowcaseVideo");

const SongBar = document.getElementById("SongBar");
const SongPlayer = document.getElementById("SongPlayer");
const SongNote = document.getElementById("SongNote");
const SongOffButton = document.getElementById("SongOffButton");

const ServerName = document.getElementById("ServerName");
const ServerIcon = document.getElementById("ServerIcon");

const DetailsDialog = document.getElementById("DetailsDialog");
const DetailsImage = document.getElementById("DetailsImage");
const DetailsMood = document.getElementById("DetailsMood");
const DetailsName = document.getElementById("DetailsName");
const DetailsRole = document.getElementById("DetailsRole");
const DetailsStats = document.getElementById("DetailsStats");
const DetailsLink = document.getElementById("DetailsLink");
const DetailsLinkLabel = document.getElementById("DetailsLinkLabel");
const DetailsText = document.getElementById("DetailsText");

const Email = "moodnano.dev@gmail.com";
const RobloxUserId = "1997940624";
const DiscordInvite = "aaC2sd5e4E";
const SongUrl = "https://api.soundcloud.com/tracks/1588057443";
const SongVolume = 25;
const ThanksTime = 1600;
const PopEasing = "cubic-bezier(.2, 1.25, .4, 1)";

const FullNumber = new Intl.NumberFormat("en");
const ShortNumber = new Intl.NumberFormat("en", {
	notation: "compact",
	maximumFractionDigits: 1,
});

const Stars = [
	{ X: 9, Y: 80, Size: 20, Turn: -14, IsGold: true },
	{ X: 28, Y: 44, Size: 31, Turn: 10, IsGold: false },
	{ X: 6, Y: 16, Size: 14, Turn: 24, IsGold: true },
	{ X: 48, Y: 84, Size: 23, Turn: 30, IsGold: false },
	{ X: 52, Y: 13, Size: 24, Turn: -20, IsGold: true },
	{ X: 65, Y: 50, Size: 42, Turn: -8, IsGold: true },
	{ X: 88, Y: 20, Size: 30, Turn: 14, IsGold: false },
	{ X: 90, Y: 79, Size: 32, Turn: 22, IsGold: true },
	{ X: 30, Y: 8, Size: 10, Turn: 8, IsGold: false },
	{ X: 70, Y: 93, Size: 12, Turn: -16, IsGold: false },
	{ X: 99, Y: 49, Size: 14, Turn: -30, IsGold: false },
	{ X: 73, Y: 21, Size: 9, Turn: 40, IsGold: true },
];

const EnterFrames = {
	left: { opacity: 0, translate: "-70px 24px", rotate: "-12deg" },
	right: { opacity: 0, translate: "70px 24px", rotate: "12deg" },
	up: { opacity: 0, translate: "0 36px" },
};

const TilesByUniverse = new Map();

let IntroDone = Promise.resolve();
let CurrentTile = null;
let IsFirstLoad = true;

let ThanksStart = 0;
let IsThanking = false;

let Song = null;
let IsSongReady = false;
let IsSongWaiting = true;
let IsMusicOn = false;
let IsPausedByVisitor = false;
let IsVideoPlaying = false;

function SaveSetting(Name, Value) {
	try {
		localStorage.setItem(Name, Value);
	} catch {
		console.warn(`Couldn't save ${Name}`);
	}
}

function WarnOffline(Problem) {
	console.warn(`Live data didn't load: ${Problem.message}`);
}

async function GetJson(Url) {
	let Result = await fetch(Url, { signal: AbortSignal.timeout(10000) });

	if (!Result.ok) {
		throw new Error(Result.status);
	}

	return Result.json();
}

function GetCircleFrames(X, Y) {
	let Radius = Math.hypot(Math.max(X, innerWidth - X), Math.max(Y, innerHeight - Y));

	return [`circle(0 at ${X}px ${Y}px)`, `circle(${Radius}px at ${X}px ${Y}px)`];
}

function PopOutStars() {
	PopStars.innerHTML = Stars.map((Star) => `<img src="assets/star${Star.IsGold ? "-gold" : ""}.webp" alt="" width="360" height="360" style="--x:${Star.X};--y:${Star.Y};--s:${Star.Size}">`).join("");

	let Box = PopStars.getBoundingClientRect();
	let PeekX = Math.min(innerHeight * 0.94, innerWidth * 1.12) * 0.3;
	let PeekY = innerHeight - PeekX;

	for (let [Index, Star] of Stars.entries()) {
		let StarImage = PopStars.children[Index];
		let OffsetX = PeekX - (Box.left + Box.width * Star.X / 100);
		let OffsetY = PeekY - (Box.top + Box.height * Star.Y / 100);
		let Distance = Math.hypot(OffsetX, OffsetY) / Math.max(innerWidth, innerHeight);

		StarImage.animate([
			{ transform: `translate(${OffsetX}px, ${OffsetY}px) scale(0) rotate(${Star.Turn - 200}deg)` },
			{ transform: `translate(0, 0) scale(1) rotate(${Star.Turn}deg)` },
		], {
			duration: 600 + Distance * 350,
			delay: 300 + Distance * 450,
			easing: "cubic-bezier(.2, 1.35, .4, 1)",
			fill: "both",
		});

		StarImage.animate({ translate: ["0 5%", "0 -5%"] }, {
			duration: 500,
			delay: Index * -170,
			iterations: Infinity,
			direction: "alternate",
			easing: "ease-in-out",
		});
	}
}

function OpenSite(IsPeekLoaded) {
	let Box = Peek.getBoundingClientRect();
	let X = IsPeekLoaded ? Box.left + Box.width * 0.45 : innerWidth / 2;
	let Y = IsPeekLoaded ? Box.top + Box.height * 0.6 : innerHeight / 2;

	Root.classList.replace("intro", "opening");

	if (IsPeekLoaded) {
		Peek.animate([
			{ translate: "-6% 6%", rotate: "0deg", easing: "ease-out" },
			{ translate: "-5% 3%", rotate: "1deg", offset: 0.3, easing: "ease-in" },
			{ translate: "-105% 85%", rotate: "-20deg" },
		], {
			duration: 600,
			fill: "forwards",
		});
	}

	let OpenAnimation = Hero.animate({ clipPath: GetCircleFrames(X, Y) }, {
		duration: 850,
		delay: 120,
		easing: "cubic-bezier(.6, 0, .3, 1)",
		fill: "backwards",
	});

	OpenAnimation.finished.finally(() => {
		Root.classList.remove("opening");
		Curtain.remove();
		Peek.remove();
		StartMusic();
	});

	for (let [Index, Item] of document.querySelectorAll("[data-in]").entries()) {
		Item.animate([
			EnterFrames[Item.dataset.in],
			{ opacity: 1, translate: "0 0", rotate: "0deg" },
		], {
			duration: 650,
			delay: 500 + Index * 70,
			easing: PopEasing,
			fill: "backwards",
		});
	}

	for (let Button of [MusicButton, ThemeButton]) {
		Button.animate({ opacity: [0, 1] }, {
			duration: 300,
			delay: 970,
			fill: "backwards",
		});
	}
}

async function PlayIntro() {
	let IsSkipped = false;
	let StepAnimation = null;

	function Skip() {
		IsSkipped = true;
		StepAnimation?.finish();
	}

	async function PlayStep(Frames, Options) {
		if (IsSkipped) {
			return;
		}

		StepAnimation = Peek.animate(Frames, Options);

		await StepAnimation.finished;
	}

	addEventListener("pointerdown", Skip);
	addEventListener("keydown", Skip);

	let IsPeekLoaded = await Promise.race([
		Peek.firstElementChild.decode().then(() => true, () => false),
		new Promise((Resolve) => setTimeout(Resolve, 2500, false)),
	]);

	if (IsPeekLoaded) {
		Peek.classList.add("ready");

		if (!IsSkipped) {
			PopOutStars();
		}

		await PlayStep([
			{ translate: "-95% 75%", rotate: "-18deg" },
			{ translate: "-6% 6%", rotate: "0deg" },
		], {
			duration: 750,
			delay: 150,
			easing: PopEasing,
			fill: "both",
		});

		await PlayStep([
			{ rotate: "0deg" },
			{ rotate: "-3deg", offset: 0.3 },
			{ rotate: "-3deg", offset: 0.5 },
			{ rotate: "1.5deg", offset: 0.8 },
			{ rotate: "0deg" },
		], {
			duration: 900,
			delay: 120,
			easing: "ease-in-out",
			fill: "forwards",
		});
	}

	removeEventListener("pointerdown", Skip);
	removeEventListener("keydown", Skip);

	OpenSite(IsPeekLoaded);
}

function SetTheme(Theme) {
	Root.dataset.theme = Theme;
	ThemeButton.setAttribute("aria-label", `Switch to ${Theme === "dark" ? "light" : "dark"} mode`);
	document.querySelector("meta[name='theme-color']").content = Theme === "dark" ? "#17134b" : "#e8e5ff";
}

function SetThanks(IsOn) {
	IsThanking = IsOn;
	CopyButton.classList.toggle("done", IsOn);
	CopyButton.setAttribute("aria-label", IsOn ? "Copied" : "Copy email address");
	Hello.classList.toggle("thanks", IsOn);
}

function CheckThanks() {
	if (performance.now() - ThanksStart < ThanksTime) {
		requestAnimationFrame(CheckThanks);
		return;
	}

	SetThanks(false);
}

function GetStats(Tile, IsFull) {
	let { visits, peak, playing } = Tile.dataset;
	let Stats = [];

	if (visits) {
		Stats.push({
			Amount: (IsFull ? FullNumber : ShortNumber).format(visits),
			Label: "visits",
		});
	}

	if (peak) {
		Stats.push({
			Amount: FullNumber.format(Math.max(peak, playing || 0)),
			Label: IsFull ? "peak players" : "peak",
		});
	}

	if (Number(playing)) {
		Stats.push({
			Amount: FullNumber.format(playing),
			Label: IsFull ? "playing now" : "playing",
		});
	}

	return Stats;
}

function ShowStats(Parent, Stats) {
	Parent.replaceChildren();

	for (let Stat of Stats) {
		let Item = document.createElement("span");
		let Amount = document.createElement("b");

		Amount.textContent = Stat.Amount;
		Item.append(Amount, ` ${Stat.Label}`);
		Parent.append(Item);
	}
}

function UpdateTile(Tile) {
	if (!Tile.dataset.visits) {
		return;
	}

	ShowStats(Tile.querySelector(".stats"), GetStats(Tile, false));
}

function UpdateDetails() {
	let TileMood = CurrentTile.querySelector(".mood");

	DetailsImage.src = CurrentTile.querySelector("img").src;
	DetailsMood.src = TileMood.src;
	DetailsMood.className = TileMood.className;
	DetailsName.textContent = CurrentTile.querySelector(".name").textContent;
	DetailsRole.textContent = CurrentTile.querySelector(".role").textContent;
	DetailsText.textContent = CurrentTile.nextElementSibling.textContent;
	DetailsLink.href = CurrentTile.dataset.link;

	if (CurrentTile.dataset.visits) {
		DetailsLinkLabel.textContent = "Play on Roblox";
		ShowStats(DetailsStats, GetStats(CurrentTile, true));
	} else {
		DetailsLinkLabel.textContent = "Open the Roblox group";
		DetailsStats.textContent = CurrentTile.querySelector(".stats").textContent;
	}
}

function ShowNumber(Counter, Amount) {
	let NumberText = FullNumber.format(Math.round(Amount));

	if (Counter.ariaLabel === NumberText) {
		return;
	}

	Counter.ariaLabel = NumberText;
	Counter.replaceChildren();

	for (let Character of NumberText) {
		let Digit = document.createElement("i");

		if (Character === ",") {
			Digit.className = "comma";
		}

		Digit.textContent = Character;
		Counter.append(Digit);
	}
}

function CountTo(Counter, Goal, Duration) {
	let StartTime = performance.now();
	let StartAmount = Number(Counter.dataset.now ?? 0);
	let CountId = (Counter.CountId ?? 0) + 1;

	Counter.CountId = CountId;

	function Step(CurrentTime) {
		if (Counter.CountId !== CountId) {
			return;
		}

		let Alpha = 1;

		if ((Duration > 0) && (!ReducedMotion.matches)) {
			Alpha = Math.min(1, Math.max(0, (CurrentTime - StartTime) / Duration));
		}

		Counter.dataset.now = StartAmount + (Goal - StartAmount) * (Duration > 5000 ? Alpha : 1 - (1 - Alpha) ** 3);
		ShowNumber(Counter, Number(Counter.dataset.now));

		if (Alpha < 1) {
			requestAnimationFrame(Step);
		}
	}

	Step(StartTime);
}

function GetTotal(StatName) {
	let Total = 0;

	for (let Tile of GameTiles) {
		Total += Number(Tile.dataset[StatName] || 0);
	}

	return Total;
}

async function RefreshStats() {
	if (document.hidden) {
		return;
	}

	try {
		let Games = await GetJson(`https://games.roproxy.com/v1/games?universeIds=${[...TilesByUniverse.keys()].join(",")}`);

		for (let Game of Games.data) {
			let Tile = TilesByUniverse.get(Game.id);

			if ((!Tile) || (!Game.visits)) {
				continue;
			}

			Tile.dataset.visits = Game.visits;
			Tile.dataset.playing = Game.playing;

			if (Game.description) {
				Tile.nextElementSibling.textContent = Game.description.trim();
			}

			UpdateTile(Tile);
		}

		if (DetailsDialog.open) {
			UpdateDetails();
		}

		PlayingNow.hidden = GetTotal("playing") === 0;

		await IntroDone;

		CountTo(TotalVisits, GetTotal("visits"), IsFirstLoad ? 1500 : 55000);
		CountTo(TotalPlaying, GetTotal("playing"), 1200);
		IsFirstLoad = false;
	} catch (Problem) {
		WarnOffline(Problem);
	}
}

async function SwapImage(TargetImage, Url) {
	let NewImage = new Image();
	NewImage.src = Url;

	await NewImage.decode();

	TargetImage.src = Url;
}

async function UpdateAvatar() {
	let Thumbnails = await GetJson(`https://thumbnails.roproxy.com/v1/users/avatar-headshot?userIds=${RobloxUserId}&size=180x180&format=Png&isCircular=false`);
	let Headshot = Thumbnails.data[0];

	if (Headshot?.state !== "Completed") {
		return;
	}

	await SwapImage(document.querySelector(".avatar"), Headshot.imageUrl);
}

async function UpdateServer() {
	let Invite = await GetJson(`https://discord.com/api/v10/invites/${DiscordInvite}`);
	let Server = Invite.guild;

	if (!Server) {
		return;
	}

	ServerName.textContent = Server.name;

	if (!Server.icon) {
		return;
	}

	await SwapImage(ServerIcon, `https://cdn.discordapp.com/icons/${Server.id}/${Server.icon}.${Server.icon.startsWith("a_") ? "gif" : "webp"}?size=128`);
}

function IsSongAllowed() {
	return (IsMusicOn) && (!IsVideoPlaying) && (!document.hidden);
}

function UpdateSong() {
	if (!IsSongReady) {
		return;
	}

	if ((IsSongAllowed()) && (!IsPausedByVisitor)) {
		Song.play();
	} else {
		Song.pause();
	}
}

function UpdateMusicButton() {
	let IsLit = (IsMusicOn) && (!IsSongWaiting);

	MusicButton.setAttribute("aria-pressed", IsLit);
	MusicButton.title = IsLit ? "Turn music off" : "Turn music on";
}

function OnFirstTouch(Input) {
	if (Input.target.closest?.("#VideoScreen, #MusicButton, #SongBar")) {
		return;
	}

	UpdateSong();
}

function StopWaiting() {
	document.removeEventListener("pointerup", OnFirstTouch);
	document.removeEventListener("keydown", OnFirstTouch);
}

function ShowSongProblem() {
	IsSongReady = false;
	IsSongWaiting = false;
	SongPlayer.hidden = true;
	SongNote.hidden = false;

	StopWaiting();
	UpdateMusicButton();
}

function ConnectSong() {
	let SongEvents = SC.Widget.Events;

	Song = SC.Widget(SongPlayer);

	Song.bind(SongEvents.READY, () => {
		IsSongReady = true;
		Song.setVolume(SongVolume);
		UpdateSong();
	});

	Song.bind(SongEvents.PLAY, () => {
		IsPausedByVisitor = false;

		if (!IsSongAllowed()) {
			Song.pause();
		}
	});

	Song.bind(SongEvents.PLAY_PROGRESS, (Progress) => {
		if ((!IsSongWaiting) || (!Progress.currentPosition)) {
			return;
		}

		IsSongWaiting = false;
		StopWaiting();
		UpdateMusicButton();
	});

	Song.bind(SongEvents.PAUSE, () => {
		IsPausedByVisitor = (IsSongAllowed()) && (!IsSongWaiting);
	});

	Song.bind(SongEvents.FINISH, () => {
		IsPausedByVisitor = false;
		Song.seekTo(0);
		UpdateSong();
	});

	Song.bind(SongEvents.ERROR, ShowSongProblem);
}

function LoadSong() {
	let PlayerParams = new URLSearchParams({
		url: SongUrl,
		color: "#ff86e4",
		inverse: true,
		auto_play: false,
		show_user: true,
	});

	Song = {};
	SongPlayer.src = `https://w.soundcloud.com/player/?${PlayerParams}`;

	let SongScript = document.createElement("script");
	SongScript.src = "https://w.soundcloud.com/player/api.js";
	SongScript.onload = ConnectSong;
	SongScript.onerror = ShowSongProblem;
	document.head.append(SongScript);
}

function SetMusic(IsOn) {
	IsMusicOn = IsOn;
	IsPausedByVisitor = false;
	SongBar.hidden = !IsOn;
	Root.dataset.music = IsOn ? "on" : "off";
	SaveSetting("mood-music", Root.dataset.music);

	if (!IsOn) {
		StopWaiting();
	}

	if ((IsOn) && (!Song)) {
		LoadSong();
	}

	UpdateMusicButton();
	UpdateSong();
}

function StartMusic() {
	if ((Root.dataset.music === "off") || (IsMusicOn)) {
		return;
	}

	document.addEventListener("pointerup", OnFirstTouch);
	document.addEventListener("keydown", OnFirstTouch);
	SetMusic(true);
}

function ShowVideoCover() {
	VideoScreen.classList.remove("playing");
	ShowcaseVideo.controls = false;
	ShowcaseVideo.load();
}

function SetVideoPlaying(IsPlaying) {
	IsVideoPlaying = IsPlaying;
	UpdateSong();
}

SetTheme(Root.dataset.theme);

for (let Tile of GameTiles) {
	if (Tile.dataset.universe) {
		TilesByUniverse.set(Number(Tile.dataset.universe), Tile);
	}

	UpdateTile(Tile);

	Tile.addEventListener("click", () => {
		CurrentTile = Tile;
		UpdateDetails();
		DetailsDialog.showModal();
		DetailsDialog.scrollTop = 0;
		DetailsText.scrollTop = 0;
	});
}

for (let Dialog of document.querySelectorAll("dialog")) {
	Dialog.querySelector(".close").addEventListener("click", () => {
		Dialog.close();
	});

	Dialog.addEventListener("click", (Input) => {
		if (Input.target === Dialog) {
			Dialog.close();
		}
	});
}

for (let OpenButton of document.querySelectorAll("[data-open]")) {
	OpenButton.addEventListener("click", () => {
		document.getElementById(OpenButton.dataset.open).showModal();
	});
}

for (let Link of document.querySelectorAll("a[href^='#']")) {
	Link.addEventListener("click", (Input) => {
		Input.preventDefault();
		document.querySelector(Link.getAttribute("href")).scrollIntoView({ behavior: ReducedMotion.matches ? "auto" : "smooth" });
	});
}

ThemeButton.addEventListener("click", () => {
	let NewTheme = Root.dataset.theme === "dark" ? "light" : "dark";

	SaveSetting("mood-theme", NewTheme);

	if ((!document.startViewTransition) || (ReducedMotion.matches)) {
		SetTheme(NewTheme);
		return;
	}

	let Box = ThemeButton.getBoundingClientRect();
	let Transition = document.startViewTransition(() => SetTheme(NewTheme));

	Transition.ready.then(() => {
		Root.animate({ clipPath: GetCircleFrames(Box.x + Box.width / 2, Box.y + Box.height / 2) }, {
			duration: 550,
			easing: "ease-in-out",
			pseudoElement: "::view-transition-new(root)",
		});
	}, () => {});
});

CopyButton.addEventListener("click", async () => {
	try {
		await navigator.clipboard.writeText(Email);
	} catch {
		return;
	}

	ThanksStart = performance.now();

	if (IsThanking) {
		return;
	}

	SetThanks(true);
	CheckThanks();
});

MusicButton.addEventListener("click", () => {
	SetMusic((!IsMusicOn) || (IsSongWaiting));
});

SongOffButton.addEventListener("click", () => {
	SetMusic(false);
	MusicButton.focus();
});

PlayButton.addEventListener("click", () => {
	VideoScreen.classList.add("playing");
	ShowcaseVideo.controls = true;
	ShowcaseVideo.play().catch(ShowVideoCover);
	ShowcaseVideo.focus();
});

ShowcaseVideo.addEventListener("play", () => SetVideoPlaying(true));
ShowcaseVideo.addEventListener("pause", () => SetVideoPlaying(false));
ShowcaseVideo.addEventListener("emptied", () => SetVideoPlaying(false));
ShowcaseVideo.addEventListener("ended", () => {
	ShowVideoCover();
	SetVideoPlaying(false);
});

document.addEventListener("visibilitychange", () => {
	RefreshStats();
	UpdateSong();
});

new IntersectionObserver(([Entry]) => {
	Root.classList.toggle("scrolled", (!Entry.isIntersecting) && (!Root.classList.contains("opening")));
}, { rootMargin: "-72px 0px 0px" }).observe(document.querySelector(".actions"));

if (!ReducedMotion.matches) {
	new IntersectionObserver(([Entry]) => {
		if (Entry.isIntersecting) {
			Film.play().catch(() => {});
		} else {
			Film.pause();
		}
	}, { rootMargin: "300px" }).observe(Film);
}

if (Root.classList.contains("intro")) {
	IntroDone = PlayIntro();
} else {
	StartMusic();
}

CountTo(TotalVisits, GetTotal("visits"), 0);
RefreshStats();
setInterval(RefreshStats, 60000);

UpdateAvatar().catch(WarnOffline);
UpdateServer().catch(WarnOffline);
