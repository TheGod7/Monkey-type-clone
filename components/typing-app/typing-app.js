import { codeblock } from "../../services/data.js";

class TypeApp extends HTMLElement {
  state = {
    code: [],
    errors: 0,
    lineIndex: 0,
    wordIndex: 0,
    letterIndex: 0,
  };

  constructor() {
    super();
  }

  async connectedCallback() {
    this.state.language = this.getAttribute("language");

    this.typingStats = document.createElement("typing-stats");
    this.textDisplay = document.createElement("text-display");
    this.typingInput = document.createElement("typing-input");

    this.textDisplay.setAttribute("data-line-index", this.state.lineIndex);
    this.textDisplay.setAttribute("data-word-index", this.state.wordIndex);
    this.textDisplay.setAttribute("data-letter-index", this.state.letterIndex);

    this.append(this.typingInput, this.typingStats, this.textDisplay);

    this.typingInput.addEventListener("type", (e) => this.handleType(e));
    this.typingInput.addEventListener("specialkey", (e) => this.handleKey(e));

    const codeBlock = this.generateRandomCode();
    this.state.code = codeBlock;

    await customElements.whenDefined("text-display");
    await customElements.whenDefined("typing-input");
    await customElements.whenDefined("typing-stats");

    this.typingStats.StartTimer(30);
    this.typingStats.addEventListener("timeout", () => this.handleTimeout());

    this.textDisplay.setCode(this.state.code);

    let totalChars = 0;

    this.state.code[0].forEach(([text, cls], idx) => {
      totalChars += text.length;
    });

    this.typingInput.setMaxLength(totalChars - 1);
  }

  generateRandomCode() {
    const randomIndex = Math.floor(Math.random() * codeblock.length);

    return codeblock[randomIndex];
  }

  handleType(e) {
    if (!e.detail) return;

    const { lineIndex, wordIndex, letterIndex } = this.state;

    const currentLine = this.state.code[lineIndex];
    const currentWord = currentLine[wordIndex];
    const currentLetter = currentWord[0][letterIndex];

    this.textDisplay.validate(currentLetter === e.detail);

    if (currentLetter !== e.detail) {
      this.state.errors += 1;
    }

    let nextLetter = letterIndex + 1;
    let nextWord = wordIndex;
    let nextLine = lineIndex;

    if (nextLetter >= currentWord[0].length) {
      nextLetter = 0;
      nextWord++;
    }

    if (nextWord >= currentLine.length) {
      nextWord = 0;
      nextLine++;
    }

    this.state.letterIndex = nextLetter;
    this.state.wordIndex = nextWord;
    this.state.lineIndex = nextLine;

    this.textDisplay.setAttribute("data-line-index", nextLine);
    this.textDisplay.setAttribute("data-word-index", nextWord);
    this.textDisplay.setAttribute("data-letter-index", nextLetter);
  }

  handleKey(e) {
    switch (e.detail) {
      case "Backspace": {
        let { lineIndex, wordIndex, letterIndex } = this.state;

        const moveCursorBackward = () => {
          if (letterIndex > 0) {
            letterIndex--;
            return;
          }

          if (wordIndex > 0) {
            wordIndex--;
            letterIndex = this.state.code[lineIndex][wordIndex][0].length - 1;
            return;
          }

          if (lineIndex > 0) {
            lineIndex--;
            wordIndex = this.state.code[lineIndex].length - 1;
            letterIndex = this.state.code[lineIndex][wordIndex][0].length - 1;

            let totalChars = 0;
            let typeInputValue = "";

            this.state.code[lineIndex].forEach(([text, cls], idx) => {
              totalChars += text.length;
              typeInputValue += text;
            });

            this.typingInput.setValue(typeInputValue);
            this.typingInput.setMaxLength(totalChars - 1);
            return;
          }

          lineIndex = 0;
          wordIndex = 0;
          letterIndex = 0;
        };

        moveCursorBackward();

        this.state.lineIndex = lineIndex;
        this.state.wordIndex = wordIndex;
        this.state.letterIndex = letterIndex;

        this.textDisplay.delete({ lineIndex, wordIndex, letterIndex });

        this.textDisplay.setAttribute("data-line-index", lineIndex);
        this.textDisplay.setAttribute("data-word-index", wordIndex);
        this.textDisplay.setAttribute("data-letter-index", letterIndex);

        break;
      }

      case "Enter": {
        let { lineIndex, wordIndex, letterIndex } = this.state;
        const wordClass = this.state.code[lineIndex][wordIndex][1];

        if (wordClass !== "enter") return;

        if (
          letterIndex !== 0 ||
          wordIndex !== this.state.code[lineIndex].length - 1
        ) {
          return;
        }

        lineIndex++;
        wordIndex = 0;
        letterIndex = 0;

        this.state = { ...this.state, lineIndex, wordIndex, letterIndex };

        this.textDisplay.setAttribute("data-line-index", lineIndex);
        this.textDisplay.setAttribute("data-word-index", wordIndex);
        this.textDisplay.setAttribute("data-letter-index", letterIndex);

        let totalChars = 0;
        this.state.code[lineIndex].forEach(
          ([text]) => (totalChars += text.length)
        );

        this.typingInput.setValue("");
        this.typingInput.setMaxLength(totalChars - 1);

        break;
      }
    }
  }

  handleTimeout() {
    this.textDisplay.remove();
    this.typingInput.remove();

    let charactersTyped = 0;

    for (let i = 0; i <= this.state.lineIndex; i++) {
      const line = this.state.code[i];

      line.forEach(([text, cls], idx) => {
        if (cls === "enter") return;
        if (i === this.state.lineIndex && idx > this.state.wordIndex) return;
        if (
          this.state.letterIndex === 0 &&
          i === this.state.lineIndex &&
          idx === this.state.wordIndex
        )
          return;

        charactersTyped += text.length;
      });
    }

    let wordsTyped = 0;

    for (let i = 0; i <= this.state.lineIndex; i++) {
      const line = this.state.code[i];

      line.forEach(([text, cls], idx) => {
        if (cls === "enter") return;
        if (i === this.state.lineIndex && idx > this.state.wordIndex) return;
        wordsTyped += 1;
      });
    }

    this.typingStats.ShowStats({
      errors: this.state.errors,
      wordsTyped,
      charactersTyped,
    });
  }
}

customElements.define("typing-app", TypeApp);
