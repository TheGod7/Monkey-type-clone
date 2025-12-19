const specialsKeys = ["Enter", "Backspace", "Tab"];

class TypingInput extends HTMLElement {
  constructor() {
    super();

    this.attachShadow({ mode: "open" });

    this.input = document.createElement("input");
    this.input.type = "text";
    this.input.autocomplete = "off";
    this.input.spellcheck = false;
    this.input.autocapitalize = "off";
    this.input.autofocus = true;

    Object.assign(this.input.style, {
      opacity: 0,
      position: "absolute",
      pointerEvents: "none",
    });

    this.shadowRoot.append(this.input);
  }

  connectedCallback() {
    this.input.addEventListener("input", (e) => {
      this.dispatchEvent(
        new CustomEvent("type", { detail: e.data, bubbles: true })
      );
    });

    this.input.addEventListener("keydown", (e) => {
      if (!specialsKeys.includes(e.key)) return;

      e.preventDefault();

      if (e.key === "Backspace") {
        this.input.value = this.input.value.slice(0, -1);
      }

      this.dispatchEvent(
        new CustomEvent("specialkey", { detail: e.key, bubbles: true })
      );
    });

    this.input.focus();
    window.onkeydown = () => this.input.focus();
  }

  setMaxLength(length) {
    this.input.maxLength = length;
  }

  setValue(value) {
    this.input.value = value;
  }
}

customElements.define("typing-input", TypingInput);
