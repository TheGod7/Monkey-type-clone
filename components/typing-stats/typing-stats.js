class TypeStats extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });

    const codeElements = document.createElement("section");
    codeElements.setAttribute("data-container", "app-stats");

    const timer = document.createElement("span");
    timer.setAttribute("data-container", "timer");

    timer.textContent = "0s";

    const language = document.createElement("span");

    language.setAttribute("data-container", "language");
    language.textContent = "JS";

    codeElements.append(timer, language);

    this.shadowRoot.append(codeElements);
  }

  async connectedCallback() {
    if (this.shadowRoot.querySelector("style")) return;

    const cssURL = new URL("./typing-stats.css", import.meta.url);
    const cssText = await fetch(cssURL).then((r) => r.text());

    const style = document.createElement("style");
    style.textContent = cssText;

    this.shadowRoot.prepend(style);
  }

  StartTimer(time) {
    const timerElement = this.shadowRoot.querySelector(
      '[data-container="timer"]'
    );

    timerElement.textContent = `${time}s`;

    let seg = time;

    const timer = setInterval(() => {
      --seg;
      timerElement.textContent = `${seg}s`;

      if (seg === 0) {
        this.dispatchEvent(new CustomEvent("timeout", { bubbles: true }));
        clearInterval(timer);

        timerElement.textContent = `Time's up!`;
      }
    }, 1000);
  }

  ShowStats(stats) {
    const { errors, wordsTyped, charactersTyped } = stats;

    const wpm = Math.floor((wordsTyped / 30) * 60);
    const cpm = Math.floor((charactersTyped / 30) * 60);

    const accuracy = ((charactersTyped - errors) / charactersTyped) * 100;

    const article = document.createElement("article");
    article.setAttribute("data-container", "stats");

    const wpmElement = document.createElement("p");
    wpmElement.textContent = `WPM: ${wpm}`;

    const cpmElement = document.createElement("p");
    cpmElement.textContent = `CPM: ${cpm}`;

    const accuracyElement = document.createElement("p");
    accuracyElement.textContent = `Accuracy: ${
      isNaN(accuracy.toFixed(2)) ? 0 : accuracy.toFixed(2)
    }%`;

    const restartButton = document.createElement("button");
    restartButton.textContent = "Restart";

    restartButton.addEventListener("click", () => {
      window.location.reload();
    });

    article.append(wpmElement, cpmElement, accuracyElement, restartButton);
    this.shadowRoot.append(article);
  }
}

customElements.define("typing-stats", TypeStats);
