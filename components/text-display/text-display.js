class TextDisplay extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });

    const codeElements = document.createElement("code");
    codeElements.setAttribute("data-container", "app-container");

    this.shadowRoot.append(codeElements);
  }

  async connectedCallback() {
    if (this.shadowRoot.querySelector("style")) return;

    const cssURL = new URL("./text-display.css", import.meta.url);
    const cssText = await fetch(cssURL).then((r) => r.text());

    const style = document.createElement("style");
    style.textContent = cssText;

    this.shadowRoot.prepend(style);
  }

  setCode(code) {
    const codeElements = this.shadowRoot.querySelector(
      '[data-container="app-container"]'
    );

    const codeFragment = document.createDocumentFragment();

    for (let lineIndex = 0; lineIndex < code.length; lineIndex++) {
      const line = code[lineIndex];
      const lineElement = document.createElement("div");

      lineElement.setAttribute("data-container", "line");
      lineElement.setAttribute("data-line-index", lineIndex);

      for (let wordIndex = 0; wordIndex < line.length; wordIndex++) {
        const [word, wordClass] = line[wordIndex];
        const wordElement = document.createElement("span");

        wordElement.setAttribute("data-container", "word");
        wordElement.setAttribute("data-word-index", wordIndex);

        wordElement.classList.add(wordClass);

        for (let letterIndex = 0; letterIndex < word.length; letterIndex++) {
          const letter = word[letterIndex];
          const letterElement = document.createElement("span");

          if (letterIndex === 0 && wordIndex === 0 && lineIndex === 0) {
            letterElement.setAttribute("data-current", "true");
          }

          letterElement.setAttribute("data-container", "letter");
          letterElement.setAttribute("data-letter-index", letterIndex);

          letterElement.textContent = letter;

          wordElement.appendChild(letterElement);
        }

        lineElement.appendChild(wordElement);
      }

      codeFragment.appendChild(lineElement);
    }

    codeElements.appendChild(codeFragment);
  }

  validate(isCorrect) {
    const currentLineIndex = this.getAttribute("data-line-index");
    const currentWordIndex = this.getAttribute("data-word-index");
    const currentLetterIndex = this.getAttribute("data-letter-index");

    const letterElement = this.shadowRoot.querySelector(
      `[data-container="line"][data-line-index="${currentLineIndex}"] ` +
        `[data-container="word"][data-word-index="${currentWordIndex}"] ` +
        `[data-container="letter"][data-letter-index="${currentLetterIndex}"]`
    );

    const status = isCorrect ? "correct" : "incorrect";
    letterElement.classList.add(status);
  }

  delete(state) {
    const { lineIndex, wordIndex, letterIndex } = state;

    const currentLetterElement = this.shadowRoot.querySelector(
      `[data-container="letter"][data-current="true"]`
    );

    currentLetterElement.removeAttribute("data-current");

    const letterElement = this.shadowRoot.querySelector(
      `[data-container="line"][data-line-index="${lineIndex}"] ` +
        `[data-container="word"][data-word-index="${wordIndex}"] ` +
        `[data-container="letter"][data-letter-index="${letterIndex}"]`
    );

    letterElement.classList.remove("correct", "incorrect");
    letterElement.setAttribute("data-current", "true");

    this.setAttribute("data-line-index", lineIndex);
    this.setAttribute("data-word-index", wordIndex);
    this.setAttribute("data-letter-index", letterIndex);
  }

  static get observedAttributes() {
    return ["data-line-index", "data-word-index", "data-letter-index"];
  }

  attributeChangedCallback(name) {
    if (name != "data-letter-index") return;

    const currentLineIndex = this.getAttribute("data-line-index");
    const currentWordIndex = this.getAttribute("data-word-index");
    const currentLetterIndex = this.getAttribute("data-letter-index");

    const currentLetterElement = this.shadowRoot.querySelector(
      `[data-container="letter"][data-current="true"]`
    );

    if (currentLetterElement) {
      currentLetterElement.removeAttribute("data-current");
    }

    const letterElement = this.shadowRoot.querySelector(
      `[data-container="line"][data-line-index="${currentLineIndex}"] ` +
        `[data-container="word"][data-word-index="${currentWordIndex}"] ` +
        `[data-container="letter"][data-letter-index="${currentLetterIndex}"]`
    );

    if (letterElement) {
      letterElement.setAttribute("data-current", "true");
    }
  }
}

customElements.define("text-display", TextDisplay);
