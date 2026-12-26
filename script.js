(() => {
  "use strict";

  const passages = {
    "en-US": [
      "Humanity perceives the world through an incomplete spectrum.",
      "What people call reality is only one interpretation of existence.",
      "Light contains frequencies that cannot ordinarily be perceived.",
      "Seven frequencies (or an unknown quantity designated X) are believed to be necessary to reach the Illuminated Plane.",
      "Each frequency represents a different aspect of perception, existence or consciousness.",
      "When the frequencies are brought together, the Refraction can occur."
    ],
    "ko-KR": [
      "인류는 불완전한 스펙트럼을 통해 세상을 인식한다.",
      "사람들이 현실이라 부르는 것은 존재에 대한 하나의 해석일 뿐이다.",
      "빛에는 일반적으로 인식할 수 없는 주파수들이 존재한다.",
      "일곱 개의 주파수(또는 X로 표기되는 미지의 수량)가 일루미네이티드 플레인에 도달하는 데 필요하다고 여겨진다.",
      "각 주파수는 지각, 존재 또는 의식의 서로 다른 측면을 나타낸다.",
      "주파수들이 하나로 모이면, 리프랙션이 일어날 수 있다."
    ]
  };

  const languageScreen = document.getElementById("language-screen");
  const narrativeScreen = document.getElementById("narrative-screen");
  const passageNode = document.getElementById("passage");
  const nextButton = document.getElementById("next-button");
  const nextLabel = document.getElementById("next-label");
  const progress = document.getElementById("progress");
  const soundNote = document.getElementById("sound-note");

  let language = "ko-KR";
  let passageIndex = 0;
  let typingTimer = null;
  let audioContext = null;
  let voices = [];

  function loadVoices() {
    if ("speechSynthesis" in window) voices = window.speechSynthesis.getVoices();
  }
  loadVoices();
  if ("speechSynthesis" in window) {
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
  }

  function playKeyClick(character) {
    if (!audioContext || /\\s/.test(character)) return;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    const now = audioContext.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(1150 + Math.random() * 240, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.025, now + 0.003);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.025);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(now);
    oscillator.stop(now + 0.03);
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = language;
    utterance.rate = language === "ko-KR" ? 0.88 : 0.9;
    utterance.pitch = 0.88;
    const languagePrefix = language.toLowerCase().split("-")[0];
    const matchingVoice = voices.find(voice => voice.lang.toLowerCase() === language.toLowerCase())
      || voices.find(voice => voice.lang.toLowerCase().startsWith(languagePrefix));
    if (matchingVoice) utterance.voice = matchingVoice;
    window.speechSynthesis.speak(utterance);
  }

  function typePassage() {
    const text = passages[language][passageIndex];
    passageNode.textContent = "";
    nextButton.disabled = true;
    progress.textContent = String(passageIndex + 1).padStart(2, "0") + " / 06";
    nextLabel.textContent = passageIndex === passages[language].length - 1
      ? (language === "ko-KR" ? "완료" : "FINISH")
      : (language === "ko-KR" ? "다음" : "NEXT");

    let position = 0;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const delay = reducedMotion ? 1 : (language === "ko-KR" ? 58 : 42);

    speak(text);
    function tick() {
      if (position >= text.length) {
        nextButton.disabled = false;
        return;
      }
      const character = text[position++];
      passageNode.textContent += character;
      playKeyClick(character);
      typingTimer = window.setTimeout(tick, delay);
    }
    tick();
  }

  function startExperience(selectedLanguage) {
    language = selectedLanguage;
    document.documentElement.lang = language.slice(0, 2);
    languageScreen.hidden = true;
    narrativeScreen.hidden = false;
    soundNote.hidden = true;
    try {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (AudioContextClass) {
        audioContext = new AudioContextClass();
        if (audioContext.state === "suspended") audioContext.resume();
      }
    } catch (_) {
      audioContext = null;
    }
    passageIndex = 0;
    typePassage();
  }

  document.querySelectorAll("[data-language]").forEach(button => {
    button.addEventListener("click", () => startExperience(button.dataset.language));
  });

  nextButton.addEventListener("click", () => {
    if (nextButton.disabled) return;
    window.clearTimeout(typingTimer);
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();

    if (passageIndex < passages[language].length - 1) {
      passageIndex += 1;
      typePassage();
      return;
    }

    passageNode.textContent = "PYRE";
    nextButton.hidden = true;
    progress.textContent = "PRISM";
    document.getElementById("chapter-label").textContent =
      language === "ko-KR" ? "프리즘 기록 보관소" : "PRISM ARCHIVE";
  });
})();