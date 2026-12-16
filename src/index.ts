import { EditorView, keymap } from "@codemirror/view"
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands"
import { syntaxHighlighting, defaultHighlightStyle } from "@codemirror/language"
import { markdown } from "@codemirror/lang-markdown"

let nextId = 0

export class LimeEditorElement extends HTMLElement {
  #view?: EditorView
  #textarea?: HTMLTextAreaElement
  #focusEditor = () => this.#view?.focus()

  connectedCallback() {
    if (this.#view) return

    const textarea = this.querySelector<HTMLTextAreaElement>(":scope > textarea")
    if (!textarea) throw new Error("<lime-editor> doit contenir un <textarea> enfant direct")
    this.#textarea = textarea

    const labelIds = Array.from(textarea.labels, (label) => {
      label.id ||= `lime-editor-label-${nextId++}`
      label.addEventListener("click", this.#focusEditor)
      return label.id
    })

    this.#view = new EditorView({
      doc: textarea.value,
      extensions: [
        history(),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        markdown(),
        syntaxHighlighting(defaultHighlightStyle),
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ "aria-labelledby": labelIds.join(" ") }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) textarea.value = update.state.doc.toString()
        }),
      ],
    })

    textarea.before(this.#view.dom)
    textarea.hidden = true
  }

  disconnectedCallback() {
    for (const label of this.#textarea?.labels ?? []) {
      label.removeEventListener("click", this.#focusEditor)
    }
    this.#view?.destroy()
    this.#view?.dom.remove()
    if (this.#textarea) this.#textarea.hidden = false
    this.#view = undefined
  }
}

customElements.define("lime-editor", LimeEditorElement)
