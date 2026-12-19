/*
  CINDERELLA QUEST — base inicial
  1) Substitui as coordenadas null pelas coordenadas reais de cada local.
  2) Coloca as fotografias na pasta /images com os nomes indicados.
  3) Testa num endereço HTTPS e permite a localização no telemóvel.
*/

const chapters = [
  {
    name: "Centro Vasco da Gama",
    image: "images/Vasco_da_Gama.jpg",
    clue: "Para o primeiro segredo desvendar, às traseiras do Vasco da Gama deves chegar.",
    // TODO: inserir latitude e longitude do ponto escolhido no centro comercial
    lat: null, lng: null,
    radius: 100
  },
  {
    name: "A bandeira de Cabo Verde",
    image: "images/bandeiras.jpeg",
    clue: "Dez estrelas brilham sobre o mar azul, procura a bandeira que liga o teu coração às tuas origens",
    // TODO: inserir coordenadas do local onde está a bandeira
    lat: null, lng: null,
    radius: 100
  },
  {
    name: "Oceanário de Lisboa",
    image: "images/oceanario.jpg",
    clue: "De Cabo Verde saímos para o mar, os Tubarões Azuis vais agora encontrar.,
    // TODO: inserir coordenadas da entrada ou ponto de encontro
    lat: null, lng: null,
    radius: 100
  },
  {
    name: "Jardins da Água",
    image: "images/jardins-agua.jpg",
    clue: "A água continua a guiar-nos. Procura um jardim onde ela faz parte da própria paisagem.",
    // TODO: inserir coordenadas do ponto escolhido nos jardins
    lat: null, lng: null,
    radius: 100
  },
  {
    name: "O nosso último destino",
    image: "images/jardim-ondas.png",
    clue: "Como a Cinderela, um sapatinho não te vou calçar, mas um anel que te sirva e uma princesa para sempre vou encontrar. ❤️",
    // TODO: inserir coordenadas do local exato do pedido
    lat: null, lng: null,
    radius: 100
  }
];

const STORAGE_KEY = "cinderella-quest-progress";
let currentChapter = Number(localStorage.getItem(STORAGE_KEY) || 0);
let watchId = null;

const intro = document.getElementById("intro");
const quest = document.getElementById("quest");
const ending = document.getElementById("ending");
const startBtn = document.getElementById("startBtn");
const gpsBtn = document.getElementById("gpsBtn");
const nextBtn = document.getElementById("nextBtn");
const resetBtn = document.getElementById("resetBtn");
const debugBtn = document.getElementById("debugBtn");

// O modo Debug só fica ativo quando o URL termina em ?debug=1
const debugMode = new URLSearchParams(window.location.search).get("debug") === "1";

function showScreen(screen) {
  [intro, quest, ending].forEach(item => item.classList.add("hidden"));
  screen.classList.remove("hidden");
}

function renderChapter() {
  if (currentChapter >= chapters.length) {
    stopWatching();
    debugBtn.classList.toggle("hidden", !debugMode);
    showScreen(ending);
    return;
  }

  const chapter = chapters[currentChapter];
  document.getElementById("chapterCount").textContent = `CAPÍTULO ${currentChapter + 1}`;
  document.getElementById("progressText").textContent = `${currentChapter + 1} / ${chapters.length}`;
  document.getElementById("progressBar").style.width = `${((currentChapter + 1) / chapters.length) * 100}%`;
  document.getElementById("chapterKicker").textContent = `CAPÍTULO ${toRoman(currentChapter + 1)}`;
  document.getElementById("placeName").textContent = chapter.name;
  document.getElementById("clueText").textContent = chapter.clue;

  const image = document.getElementById("placeImage");
  image.src = chapter.image;
  image.alt = `Fotografia de ${chapter.name}`;
  image.onerror = () => { image.alt = "Adiciona uma fotografia deste local à pasta images."; };

  document.getElementById("statusDot").classList.remove("active");
  document.getElementById("statusText").textContent = "À espera que chegues a este lugar…";
  document.getElementById("gpsHelp").textContent =
    chapter.lat === null || chapter.lng === null
      ? "Esta etapa ainda precisa das coordenadas GPS. Podes adicioná-las no ficheiro script.js."
      : "Permite o acesso à localização. A próxima pista desbloqueia quando chegares à zona.";

  gpsBtn.classList.remove("hidden");
  nextBtn.classList.add("hidden");
  gpsBtn.disabled = chapter.lat === null || chapter.lng === null;
  gpsBtn.textContent = gpsBtn.disabled ? "GPS ainda por configurar" : "Ativar localização  ⌖";
  showScreen(quest);
}

function toRoman(number) {
  return ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"][number - 1] || String(number);
}

function startLocationTracking() {
  const chapter = chapters[currentChapter];

  if (!("geolocation" in navigator)) {
    setStatus("Este navegador não disponibiliza localização GPS.", false);
    return;
  }
  if (chapter.lat === null || chapter.lng === null) {
    setStatus("Falta configurar as coordenadas desta etapa no script.js.", false);
    return;
  }

  gpsBtn.disabled = true;
  gpsBtn.textContent = "A procurar localização…";

  watchId = navigator.geolocation.watchPosition(
    position => {
      const { latitude, longitude, accuracy } = position.coords;
      const distance = distanceInMeters(latitude, longitude, chapter.lat, chapter.lng);

      if (distance <= chapter.radius) {
        unlockChapter();
      } else {
        setStatus(`Estás a cerca de ${Math.round(distance)} m. Continua a seguir a pista!`, false);
      }

      // Se o GPS estiver muito impreciso, avisamos em vez de desbloquear por engano.
      if (accuracy > 150 && distance <= chapter.radius) {
        setStatus("O GPS está pouco preciso. Aguarda um momento por uma localização melhor.", false);
      }
    },
    error => {
      const messages = {
        1: "A localização foi recusada. Ativa-a nas definições do navegador.",
        2: "Não foi possível obter a localização. Tenta novamente num espaço aberto.",
        3: "A localização demorou demasiado tempo. Tenta novamente."
      };
      setStatus(messages[error.code] || "Ocorreu um erro ao obter a localização.", false);
      gpsBtn.disabled = false;
      gpsBtn.textContent = "Tentar novamente  ⌖";
    },
    { enableHighAccuracy: true, maximumAge: 3000, timeout: 20000 }
  );

  setStatus("GPS ativo. Estamos à procura deste local…", false);
}

function unlockChapter() {
  if (!nextBtn.classList.contains("hidden")) return;
  stopWatching();
  document.getElementById("statusDot").classList.add("active");
  setStatus("Chegaste! A próxima surpresa está desbloqueada. ✨", true);
  gpsBtn.classList.add("hidden");
  nextBtn.classList.remove("hidden");
  localStorage.setItem(STORAGE_KEY, String(currentChapter));
}

function setStatus(message, success) {
  document.getElementById("statusText").textContent = message;
  document.getElementById("statusDot").classList.toggle("active", success);
}

function stopWatching() {
  if (watchId !== null) {
    navigator.geolocation.clearWatch(watchId);
    watchId = null;
  }
}

// Fórmula de Haversine: calcula a distância entre duas coordenadas GPS.
function distanceInMeters(lat1, lon1, lat2, lon2) {
  const toRadians = degrees => degrees * Math.PI / 180;
  const earthRadius = 6371000;
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

startBtn.addEventListener("click", () => {
  renderChapter();
});

gpsBtn.addEventListener("click", startLocationTracking);

debugBtn.addEventListener("click", () => {
  unlockChapter();
});

nextBtn.addEventListener("click", () => {
  currentChapter += 1;
  localStorage.setItem(STORAGE_KEY, String(currentChapter));
  renderChapter();
});

resetBtn.addEventListener("click", () => {
  stopWatching();
  currentChapter = 0;
  localStorage.removeItem(STORAGE_KEY);
  showScreen(intro);
});

window.addEventListener("pagehide", stopWatching);
