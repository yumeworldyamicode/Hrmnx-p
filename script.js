(() => {
  "use strict";

  // Add your audio files to the assets/audio/ folder using the filenames below.
  const audioFiles = {
    music: "assets/audio/background-music.mp3",
    click: "assets/audio/typewriter-click.mp3",
    voice: {
      en: [
        "assets/audio/voice-en-01.mp3",
        "assets/audio/voice-en-02.mp3",
        "assets/audio/voice-en-03.mp3",
        "assets/audio/voice-en-04.mp3",
        "assets/audio/voice-en-05.mp3",
        "assets/audio/voice-en-06.mp3"
      ],
      ko: [
        "assets/audio/voice-ko-01.mp3",
        "assets/audio/voice-ko-02.mp3",
        "assets/audio/voice-ko-03.mp3",
        "assets/audio/voice-ko-04.mp3",
        "assets/audio/voice-ko-05.mp3",
        "assets/audio/voice-ko-06.mp3"
      ]
    }
  };

  const passages = {
    en: [
      "Humanity perceives the world through an incomplete spectrum.",
      "What people call reality is only one interpretation of existence.",
      "Light contains frequencies that cannot ordinarily be perceived.",
      "Seven frequencies (or an unknown quantity designated X) are believed to be necessary to reach the Illuminated Plane.",
      "Each frequency represents a different aspect of perception, existence or consciousness.",
      "When the frequencies are brought together, the Refraction can occur."
    ],
    ko: [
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

  let language = "ko";
  let passageIndex = 0;
  let typingTimer = null;
  let music = null;
  let clickSound = null;
  let currentVoice = null;

  function playVoice(index) {
    if (currentVoice) {
      currentVoice.pause();
      currentVoice.currentTime = 0;
    }
    currentVoice = new Audio(audioFiles.voice[language][index]);
    currentVoice.preload = "auto";
    currentVoice.play().catch(error => {
      console.warn("Voice playback could not start:", error);
    });
  }

  function playClick() {
    if (!clickSound) return;
    const click = clickSound.cloneNode();
    click.volume = 0.55;
    click.play().catch(() => {});
  }

  function typePassage() {
    const text = passages[language][passageIndex];
    passageNode.textContent = "";
    nextButton.disabled = true;
    nextButton.textContent = passageIndex === passages[language].length - 1
      ? (language === "ko" ? "완료" : "FINISH")
      : (language === "ko" ? "다음" : "NEXT");

    let position = 0;
    const delay = language === "ko" ? 58 : 42;
    playVoice(passageIndex);

    function tick() {
      if (position >= text.length) {
        nextButton.disabled = false;
        return;
      }
      const character = text[position++];
      passageNode.textContent += character;
      if (!/\\s/.test(character)) playClick();
      typingTimer = window.setTimeout(tick, delay);
    }
    tick();
  }

  function startExperience(selectedLanguage) {
    language = selectedLanguage;
    document.documentElement.lang = language;
    languageScreen.hidden = true;
    narrativeScreen.hidden = false;

    // Audio playback begins directly from the language-selection click,
    // satisfying browsers' user-gesture audio requirement.
    music = new Audio(audioFiles.music);
    music.loop = true;
    music.volume = 0.32;
    music.play().catch(error => {
      console.warn("Background music could not start:", error);
    });

    clickSound = new Audio(audioFiles.click);
    clickSound.preload = "auto";
    passageIndex = 0;
    typePassage();
  }

  document.querySelectorAll("[data-language]").forEach(button => {
    button.addEventListener("click", () => startExperience(button.dataset.language));
  });

  nextButton.addEventListener("click", () => {
    if (nextButton.disabled) return;
    window.clearTimeout(typingTimer);
    if (currentVoice) {
      currentVoice.pause();
      currentVoice.currentTime = 0;
    }

    if (passageIndex < passages[language].length - 1) {
      passageIndex += 1;
      typePassage();
      return;
    }

    passageNode.textContent = "";
    nextButton.hidden = true;
  });
})();