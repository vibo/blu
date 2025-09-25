import { consume, createContext, provide } from "@lit/context";
import { LitElement, css, html } from "lit";
import { customElement, property } from "lit/decorators.js";

export interface ResizeContext {
  toggleResize: (state: boolean) => void;
  toggleResizeActive: (active: boolean) => void;
  root?: BluColumn;
}

export const resizeContext = createContext<ResizeContext>("blu-resize-context");

export interface ColumnContext {
  toggleDrag: (state: boolean) => void;
  toggleDragActive: (active: boolean) => void;
  toggleDrop: (state: boolean) => void;
  toggleDropActive: (state: boolean) => void;
  toggleResize: (state: boolean) => void;
  toggleResizeActive: (active: boolean) => void;
  root?: BluColumn;
}

export const columnContext = createContext<ColumnContext>("blu-column-context");

@customElement("blu-column")
export class BluColumn extends LitElement {
  @property({ type: Boolean, reflect: true, attribute: "data-drag" })
  public drag: boolean = false;

  @property({ type: Boolean, reflect: true, attribute: "data-drag-active" })
  public dragActive: boolean = false;

  @property({ type: Boolean, reflect: true, attribute: "data-drag" })
  public drop: boolean = false;

  @property({ type: Boolean, reflect: true, attribute: "data-drop-active" })
  public dropActive: boolean = false;

  @property({ type: Boolean, reflect: true, attribute: "data-resize" })
  public resize: boolean = false;

  @property({ type: Boolean, reflect: true, attribute: "data-resize-active" })
  public resizeActive: boolean = false;

  @provide({ context: columnContext })
  columnContext: ColumnContext = {
    toggleDrag: (state: boolean) => {
      this.drag = state;
    },
    toggleDragActive: (active: boolean) => {
      this.dragActive = active;
    },
    toggleDrop: (state: boolean) => {
      this.drop = state;
    },
    toggleDropActive: (state: boolean) => {
      this.dropActive = state;
    },
    toggleResize: (state: boolean) => {
      this.resize = state;
    },
    toggleResizeActive: (state: boolean) => {
      this.resizeActive = state;
    },
    root: this,
  };

  static styles = css`
    :host {
      display: flex;
    }

    :host[data-drag-active] {
      cursor: grabbing;
    }

    :host[data-drag-active],
    :host[data-resize-active] {
      touch-action: none;
      user-select: none;
    }
  `;

  render() {
    return html`<slot></slot>`;
  }
}

@customElement("blu-column-content")
export class BluColumnContent extends LitElement {
  static styles = css`
    :host {
      display: flex;
    }
  `;

  render() {
    return html`<slot></slot>`;
  }
}

@customElement("blu-column-drag")
export class BluColumnDrag extends LitElement {
  @consume({ context: columnContext })
  public columnContext?: ColumnContext;

  private ghostElement: HTMLElement | null = null;
  private _startX: number = 0;
  private _startY: number = 0;
  private _startTop: number = 0;
  private _startLeft: number = 0;
  private _lastColumn: any;

  connectedCallback() {
    super.connectedCallback();
    this.columnContext?.toggleDrag(true);
    this.addEventListener("pointerdown", this._handlePointerDown);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener("pointerdown", this._handlePointerDown);
    this.removeEventListener("pointermove", this._handlePointerMove);
    this.removeEventListener("pointerup", this._handlePointerUp);
    this.removeGhost();
  }

  private _handlePointerDown(e: PointerEvent) {
    e.preventDefault();

    if (this.columnContext) {
      this.columnContext.toggleDragActive(true);
    }

    if (this.columnContext?.root) {
      this.addEventListener("pointermove", this._handlePointerMove);
      this.addEventListener("pointerup", this._handlePointerUp);

      this.setPointerCapture(e.pointerId);
      const { top, left } = this.columnContext.root.getBoundingClientRect();
      this._startTop = top;
      this._startLeft = left;
      this._startX = e.clientX;
      this._startY = e.clientY;
      this.createGhost(this.columnContext.root);
    }
  }

  private _handlePointerMove(e: PointerEvent) {
    if (this.ghostElement) {
      let pointElement = document.elementFromPoint(e.clientX, this._startY);

      let target =
        pointElement?.tagName === "BLU-COLUMN"
          ? pointElement
          : pointElement?.closest("blu-column");

      if (target && target !== this.columnContext?.root) {
        if (target !== this._lastColumn) {
          this._lastColumn?.removeAttribute("data-drop-active");
        }

        this._lastColumn = target;
        target?.setAttribute("data-drop-active", "");
      } else {
        this._lastColumn?.removeAttribute("data-drop-active");
        this._lastColumn = undefined;
      }

      const deltaX = e.clientX - this._startX;
      const finalX = this._startLeft + deltaX;
      this.ghostElement.style.setProperty("--drag-x", `${finalX}px`);

      // For y axis
      // const deltaY = e.clientY - this._startY;
      // const finalY = rect.top + deltaY;
      // this.ghostElement.style.setProperty("--drag-y", `${finalY}px`);
    }
  }

  private _handlePointerUp(e: PointerEvent) {
    let pointElement = document.elementFromPoint(e.clientX, this._startY);
    this.columnContext?.toggleDragActive(false);

    let target =
      pointElement?.tagName === "BLU-COLUMN"
        ? pointElement
        : pointElement?.closest("blu-column");

    this._lastColumn?.removeAttribute("data-drop-active");
    if (target) {
      target.dispatchEvent(
        new CustomEvent("bluColumnDrop", {
          detail: {
            drag: this.columnContext?.root,
            drop: target,
          },
          bubbles: true,
          composed: true,
        })
      );
    }

    this.releasePointerCapture(e.pointerId);
    this.removeGhost();
    this.removeEventListener("pointermove", this._handlePointerMove);
    this.removeEventListener("pointerup", this._handlePointerUp);
    this.removeEventListener("pointercancel", this._handlePointerUp);
  }

  private createGhost(element: HTMLElement) {
    this.ghostElement = element.cloneNode(true) as HTMLElement;
    Object.assign(this.ghostElement.style, {
      position: "fixed",
      opacity: "0.9",
      pointerEvents: "none",
      touchAction: "none",
      userSelect: "none",
      top: 0,
      left: 0,
      zIndex: "9999",
      transform: "translate(var(--drag-x), var(--drag-y))",
    });
    this.ghostElement.removeAttribute("data-drag");
    this.ghostElement.removeAttribute("data-resize");
    this.ghostElement.setAttribute("data-drag-ghost", "");
    this.ghostElement.style.setProperty("--drag-x", `${this._startLeft}px`);
    this.ghostElement.style.setProperty("--drag-y", `${this._startTop}px`);
    document.body.appendChild(this.ghostElement);
  }

  private removeGhost() {
    if (this.ghostElement) {
      this.ghostElement.remove();
      this.ghostElement = null;
    }
  }

  static styles = css`
    :host {
      display: flex;
      cursor: grab;
    }
  `;

  render() {
    return html`<slot></slot>`;
  }
}

@customElement("blu-column-drop")
export class BluColumnDrop extends LitElement {
  static styles = css`
    :host {
      display: flex;
    }
  `;

  render() {
    return html`<slot></slot>`;
  }
}

@customElement("blu-column-resize")
export class BluColumnResize extends LitElement {
  @consume({ context: columnContext })
  public context?: ColumnContext;

  private _startX: number | null = null;
  private _startWidth: number | null = null;
  private _resizing: boolean = false;
  private _current: number = 0;

  connectedCallback() {
    super.connectedCallback();
    this.addEventListener("mousedown", this._handleMouseDown);
    this.context?.toggleResize?.(true);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    this.removeEventListener("mousedown", this._handleMouseDown);
    this._removeWindowListeners();
  }

  private _handleMouseDown = (e: MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    window.addEventListener("mousemove", this._handleWindowMouseMove);
    window.addEventListener("mouseup", this._handleWindowMouseUp);

    this._resizing = true;
    this.context?.toggleResizeActive?.(true);
    this._startX = e.clientX;

    if (this.context?.root) {
      const rootWidth = window
        .getComputedStyle(this.context.root, null)
        .getPropertyValue("width");
      this._startWidth = this.context.root.offsetWidth;

      // Account for the resize handle's width
      const handle = this as HTMLElement;
      this._startWidth -= handle.offsetWidth;
      this.context?.root?.style.setProperty("--resize-width", `${rootWidth}`);
    }
  };

  private _handleWindowMouseMove = (e: MouseEvent) => {
    if (!this._resizing) return;
    this.context?.toggleResizeActive?.(true);
    const target = this.closest("[data-resize]") as HTMLElement;
    if (target && this._startX !== null && this._startWidth !== null) {
      const handle = this as HTMLElement;
      const deltaX = e.clientX - this._startX;

      const update = this._startWidth + deltaX + handle.offsetWidth;
      this._current = update;
      this.context?.root?.style.setProperty("--resize-width", `${update}px`);
    }
  };

  private _handleWindowMouseUp = (_e: MouseEvent) => {
    this._removeWindowListeners();
    if (this._resizing && this.context?.root) {
      this.context.root.style.removeProperty("--resize-width");
      this.context.root.dispatchEvent(
        new CustomEvent("bluColumnResize", {
          detail: this._current,
          bubbles: true,
          composed: true,
        })
      );
      this.context.toggleResizeActive(false);
      this._resizing = false;
      this._startX = null;
      this._startWidth = null;
    }
  };

  private _removeWindowListeners = () => {
    window.removeEventListener("mousemove", this._handleWindowMouseMove);
    window.removeEventListener("mouseup", this._handleWindowMouseUp);
  };

  static styles = css`
    :host {
      display: flex;
    }
  `;

  render() {
    return html`<slot></slot>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    "blu-column": BluColumn;
    "blu-column-content": BluColumnContent;
    "blu-column-drag": BluColumnDrag;
    "blu-column-drop": BluColumnDrop;
    "blu-column-resize": BluColumnResize;
  }
}
