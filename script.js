(() => {
  const binAssets = {
    cloudy: { src: "assets/images/bin-cloudy.jpg", alt: "Белая мусорка с забавными глазами", caption: "всё примет" },
    mesh: { src: "assets/images/bin-mesh.jpg", alt: "Серая сетчатая мусорка", caption: "готова принять лишнее" },
    dark: { src: "assets/images/bin-dark.jpg", alt: "Чёрная мусорка с глазами", caption: "ничего не осудит" },
    duo: { src: "assets/images/bin-duo.jpg", alt: "Две светлые мусорки рядом", caption: "вместе справимся" },
    soft: { src: "assets/images/bin-soft.jpg", alt: "Светлая мусорка с тканью", caption: "бережно, но навсегда" },
    duck: { src: "assets/images/bin-duck.jpg", alt: "Белая мусорка с оранжевыми лапками", caption: "кря — и свободна" },
    olive: { src: "assets/images/bin-olive.jpg", alt: "Оливковая мусорка с глазами", caption: "оставь это ей" },
    classic: { src: "assets/images/bin-classic.jpg", alt: "Классическая сетчатая мусорка с комками бумаги", caption: "без лишних вопросов" }
  };

  const stateStage = document.getElementById("state-stage");
  const binStage = document.getElementById("bin-stage");
  const workspace = document.getElementById("workspace");
  const stepIndicator = document.getElementById("step-indicator");
  const restartButton = document.getElementById("restart-button");
  const chosenStateLabel = document.getElementById("chosen-state-label");
  const workspaceMood = document.getElementById("workspace-mood");
  const selectedBin = document.getElementById("selected-bin");
  const sceneCaption = document.getElementById("scene-caption");
  const openNotebookButton = document.getElementById("open-notebook");
  const modal = document.getElementById("note-modal");
  const noteInput = document.getElementById("note-input");
  const throwButton = document.getElementById("throw-button");
  const paperCard = document.getElementById("paper-card");
  const noteCounter = document.getElementById("note-counter");
  const flightLayer = document.getElementById("flight-layer");
  const toast = document.getElementById("toast");

  let chosenState = "";
  let chosenBin = "";
  let notesThrown = 0;
  let isThrowing = false;
  let toastTimer = null;
  let previousFocus = null;

  // Use the visual viewport height so the paper and controls stay reachable
  // when the mobile on-screen keyboard is open.
  const viewport = window.visualViewport;
  const updateViewportHeight = () => {
    const height = viewport ? viewport.height : window.innerHeight;
    document.documentElement.style.setProperty("--app-height", `${Math.round(height)}px`);
  };
  updateViewportHeight();
  window.addEventListener("resize", updateViewportHeight, { passive: true });
  if (viewport) viewport.addEventListener("resize", updateViewportHeight, { passive: true });

  function updateCounter() {
    const word = notesThrown === 1 ? "записка отправлена" : (notesThrown >= 2 && notesThrown <= 4 ? "записки отправлены" : "записок отправлено");
    noteCounter.textContent = `${notesThrown} ${word}`;
  }

  function showStage(stage) {
    stateStage.hidden = stage !== "state";
    binStage.hidden = stage !== "bin";
    workspace.hidden = stage !== "workspace";
    stepIndicator.textContent = stage === "state" ? "01 / 03" : stage === "bin" ? "02 / 03" : "03 / 03";
    restartButton.hidden = stage === "state";
    document.getElementById("site-footer").hidden = stage === "workspace";
  }

  function startOver() {
    chosenState = "";
    chosenBin = "";
    document.querySelectorAll(".state-chip").forEach(button => button.classList.remove("is-selected"));
    document.querySelectorAll(".bin-option").forEach(button => button.classList.remove("is-selected"));
    showStage("state");
  }

  document.querySelectorAll(".state-chip").forEach(button => {
    button.addEventListener("click", () => {
      chosenState = button.dataset.state;
      chosenStateLabel.textContent = chosenState;
      workspaceMood.textContent = `сегодня: ${chosenState}`;
      document.querySelectorAll(".state-chip").forEach(item => item.classList.toggle("is-selected", item === button));
      showStage("bin");
    });
  });

  document.getElementById("back-to-state").addEventListener("click", () => showStage("state"));

  document.querySelectorAll(".bin-option").forEach(button => {
    button.addEventListener("click", () => {
      chosenBin = button.dataset.bin;
      const bin = binAssets[chosenBin];
      if (!bin) return;
      document.querySelectorAll(".bin-option").forEach(item => item.classList.toggle("is-selected", item === button));
      selectedBin.src = bin.src;
      selectedBin.alt = bin.alt;
      sceneCaption.textContent = bin.caption;
      openNotebookButton.disabled = false;
      showStage("workspace");
    });
  });

  function openNotebook() {
    if (!chosenBin || isThrowing) return;
    previousFocus = document.activeElement;
    noteInput.value = "";
    throwButton.disabled = true;
    paperCard.classList.remove("is-disappearing");
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    window.setTimeout(() => {
      noteInput.focus({ preventScroll: true });
      // Bring the text area above the mobile keyboard in browsers that resize the viewport.
      noteInput.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }, 100);
  }

  function closeNotebook() {
    if (isThrowing) return;
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    noteInput.value = "";
    throwButton.disabled = true;
    if (previousFocus && typeof previousFocus.focus === "function") previousFocus.focus({ preventScroll: true });
  }

  openNotebookButton.addEventListener("click", openNotebook);
  document.getElementById("close-notebook").addEventListener("click", closeNotebook);
  modal.querySelector("[data-close-modal]").addEventListener("click", closeNotebook);
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && !modal.hidden) closeNotebook();
  });

  noteInput.addEventListener("input", () => {
    throwButton.disabled = noteInput.value.trim().length === 0;
  });

  function showToast() {
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 1700);
  }

  function throwNote() {
    if (isThrowing || !noteInput.value.trim() || !chosenBin) return;
    isThrowing = true;
    throwButton.disabled = true;
    noteInput.blur();

    const paperRect = paperCard.getBoundingClientRect();
    const binRect = selectedBin.getBoundingClientRect();
    const startX = paperRect.left + paperRect.width * 0.53 - 39;
    const startY = paperRect.top + paperRect.height * 0.54 - 39;
    const targetX = binRect.left + binRect.width * 0.52 - 39;
    const targetY = binRect.top + binRect.height * 0.58 - 39;
    const ball = document.createElement("img");
    ball.className = "flight-ball";
    ball.src = "assets/images/crumpled-paper.jpg";
    ball.alt = "";
    ball.draggable = false;
    ball.style.left = `${startX}px`;
    ball.style.top = `${startY}px`;
    ball.style.setProperty("--dx", `${targetX - startX}px`);
    ball.style.setProperty("--dy", `${targetY - startY}px`);
    flightLayer.appendChild(ball);

    paperCard.classList.add("is-disappearing");
    const animation = ball.animate(
      [
        { transform: "translate(0, 0) scale(1) rotate(0deg)", opacity: 1, offset: 0 },
        { transform: "translate(18px, -28px) scale(.88) rotate(120deg)", opacity: 1, offset: .24 },
        { transform: `translate(${(targetX - startX) * .58}px, ${(targetY - startY) * .5}px) scale(.58) rotate(390deg)`, opacity: 1, offset: .68 },
        { transform: `translate(${targetX - startX}px, ${targetY - startY}px) scale(.14) rotate(720deg)`, opacity: 0, offset: 1 }
      ],
      { duration: 760, easing: "cubic-bezier(.22,.7,.25,1)", fill: "forwards" }
    );

    animation.finished.catch(() => {}).then(() => {
      ball.remove();
      modal.hidden = true;
      modal.setAttribute("aria-hidden", "true");
      document.body.style.overflow = "";
      noteInput.value = "";
      paperCard.classList.remove("is-disappearing");
      notesThrown += 1;
      updateCounter();
      showToast();
      isThrowing = false;
      openNotebookButton.focus({ preventScroll: true });
    });
  }

  throwButton.addEventListener("click", throwNote);
  restartButton.addEventListener("click", startOver);
  document.getElementById("home-link").addEventListener("click", event => {
    event.preventDefault();
    if (!modal.hidden && !isThrowing) closeNotebook();
    startOver();
  });

  updateCounter();
  showStage("state");
})();
