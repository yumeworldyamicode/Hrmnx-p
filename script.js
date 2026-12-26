(() => {
  "use strict";

  // Place the audio files in assets/audio/ with these exact filenames.
  const audioFiles = {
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
    },
    signoff: {
      en: "assets/audio/voice-en-signoff.mp3",
      ko: "assets/audio/voice-ko-signoff.mp3"
    },
    clue: {
      en: "assets/audio/voice-en-clue.mp3",
      ko: "assets/audio/voice-ko-clue.mp3"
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

  const endingText = {
    signoff: {
      en: "Love, from Pyre",
      ko: "사랑을 담아, 파이르"
    },
    clue: {
      en: 'To be a <strong>Raye</strong> of light is to travel millions of miles in the dark, only to die the instant you touch something real.',
      ko: '빛의 <strong>Raye</strong>가 된다는 것은 어둠 속에서 수백만 마일을 여행하다가, 마침내 현실의 무언가에 닿는 순간 사라지는 것이다.'
    }
  };

  const languageScreen = document.getElementById("language-screen");
  const narrativeScreen = document.getElementById("narrative-screen");
  const passageNode = document.getElementById("passage");
  const nextButton = document.getElementById("next-button");
  const endingScreen = document.getElementById("ending-screen");
  const signoffCopy = document.getElementById("signoff-copy");
  const signoffText = document.getElementById("signoff-text");
  const clueCopy = document.getElementById("clue-copy");
  const clueText = document.getElementById("clue-text");
  const shareArea = document.getElementById("share-area");
  const shareButton = document.getElementById("share-button");
  const shareStatus = document.getElementById("share-status");
  const music = document.getElementById("background-music");

  let language = "ko";
  let passageIndex = 0;
  let typingTimer = null;
  let clickSound = null;
  let currentVoice = null;
  let endingFallbackTimer = null;

  function stopCurrentVoice() {
    if (currentVoice) {
      currentVoice.pause();
      currentVoice.currentTime = 0;
      currentVoice = null;
    }
  }

  function playVoice(index) {
    stopCurrentVoice();
    currentVoice = new Audio(audioFiles.voice[language][index]);
    currentVoice.preload = "auto";
    currentVoice.play().catch(error => {
      console.warn("Narration playback could not start:", error);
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
      if (!/\s/.test(character)) playClick();
      typingTimer = window.setTimeout(tick, delay);
    }
    tick();
  }

  function playEndingVoice(path, onFinished) {
    stopCurrentVoice();
    window.clearTimeout(endingFallbackTimer);

    let completed = false;
    const finishOnce = () => {
      if (completed) return;
      completed = true;
      window.clearTimeout(endingFallbackTimer);
      onFinished();
    };

    currentVoice = new Audio(path);
    currentVoice.preload = "auto";
    currentVoice.addEventListener("ended", finishOnce, { once: true });
    currentVoice.addEventListener("error", () => {
      console.warn("Ending voice file could not be loaded:", path);
      endingFallbackTimer = window.setTimeout(finishOnce, 3500);
    }, { once: true });

    currentVoice.play().catch(error => {
      console.warn("Ending voice playback could not start:", error);
      endingFallbackTimer = window.setTimeout(finishOnce, 3500);
    });
  }

  function showClue() {
    signoffCopy.classList.add("rising");
    window.setTimeout(() => {
      signoffCopy.hidden = true;
      clueCopy.hidden = false;
      clueText.innerHTML = endingText.clue[language];
      playEndingVoice(audioFiles.clue[language], () => {
        shareArea.hidden = false;
      });
    }, 1850);
  }

  function startEnding() {
    stopCurrentVoice();
    narrativeScreen.hidden = true;
    endingScreen.hidden = false;
    signoffCopy.hidden = false;
    signoffCopy.classList.remove("rising");
    clueCopy.hidden = true;
    shareArea.hidden = true;
    signoffText.textContent = endingText.signoff[language];

    playEndingVoice(audioFiles.signoff[language], showClue);
  }

  function startExperience(selectedLanguage) {
    language = selectedLanguage;
    document.documentElement.lang = language;
    languageScreen.hidden = true;
    narrativeScreen.hidden = false;

    // Start the soundtrack synchronously inside the language-selection click.
    // This is the browser's required user gesture for audio playback.
    music.volume = 0.48;
    music.loop = true;
    music.load();
    const musicAttempt = music.play();
    if (musicAttempt && typeof musicAttempt.catch === "function") {
      musicAttempt.catch(error => {
        console.error("Background music could not start. Check that assets/audio/background-music.mp3 exists and is a playable MP3.", error);
      });
    }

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
    stopCurrentVoice();

    if (passageIndex < passages[language].length - 1) {
      passageIndex += 1;
      typePassage();
      return;
    }

    startEnding();
  });

  shareButton.addEventListener("click", async () => {
    const description = "Can you find the hidden clue? Help me solve the riddle.";
    const shareData = {
      title: "PYRE",
      text: description,
      url: window.location.href
    };

    shareStatus.textContent = "";
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        shareStatus.textContent = language === "ko" ? "공유할 준비가 되었습니다." : "Ready to share.";
        return;
      } catch (error) {
        if (error && error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(description + " " + window.location.href);
      shareStatus.textContent = language === "ko" ? "공유 문구가 복사되었습니다." : "Share text copied.";
    } catch (error) {
      shareStatus.textContent = language === "ko"
        ? "이 문구를 복사해 게시물에 붙여넣어 주세요."
        : "Please copy the description above into your post.";
    }
  });
})();