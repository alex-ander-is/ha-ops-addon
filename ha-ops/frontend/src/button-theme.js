import { css } from "lit";
import { registerStyles } from "@vaadin/vaadin-themable-mixin/register-styles.js";

// Register on the Vaadin component itself: document selectors cannot reach
// buttons inside Lit shadow roots or Vaadin-generated dialog controls.
registerStyles("vaadin-button", css`
  :host {
    --vaadin-button-background: var(--ha-card-bg, #ffffff);
    --vaadin-button-text-color: var(--ha-text, #111827);
    --vaadin-button-border-color: var(--ha-border, rgba(0, 0, 0, 0.12));
    --vaadin-button-border-width: 1px;
    --vaadin-button-border-radius: 6px;
    --vaadin-button-height: 34px;
    --vaadin-button-padding: 0 8px;
    --vaadin-button-font-family: var(--ha-font, system-ui, sans-serif);
    --vaadin-button-font-size: 16px;
    --vaadin-button-line-height: 24px;
    --vaadin-button-font-weight: 500;
    --ha-ops-button-hover-tint: 6%;
  }
  :host([theme~="small"]) {
    --vaadin-button-height: 32px;
    --vaadin-button-font-size: 13px;
    --vaadin-button-line-height: 20px;
    --vaadin-button-padding: 0 6px;
  }
  :host([theme~="primary"]) {
    --vaadin-button-background: var(--ha-primary, #03a9f4);
    --vaadin-button-text-color: var(--ha-primary-contrast, #ffffff);
    --vaadin-button-border-color: color-mix(in srgb, var(--ha-primary, #03a9f4) 35%, transparent);
  }
  :host([theme~="warning"]) {
    --vaadin-button-background: var(--ha-warning, #f9ab00);
    --vaadin-button-text-color: #111827;
    --vaadin-button-border-color: color-mix(in srgb, var(--ha-warning, #f9ab00) 65%, #111827);
  }
  :host(:not([disabled]):not([theme~="primary"]):not([theme~="warning"]):not([theme~="tertiary"]):hover) {
    --vaadin-button-background: color-mix(in srgb, var(--ha-text, #111827) var(--ha-ops-button-hover-tint), var(--ha-card-bg, #ffffff));
    --vaadin-button-border-color: color-mix(in srgb, var(--ha-text, #111827) 35%, var(--ha-border, rgba(0, 0, 0, 0.12)));
  }
  :host(:not([disabled]):is([focus-ring], :focus-visible)) {
    outline: 2px solid var(--ha-primary, #03a9f4);
    outline-offset: 2px;
  }
  :host([disabled]), :host([disabled][theme]) {
    --vaadin-button-background: #e5e7eb;
    --vaadin-button-text-color: #6b7280;
    --vaadin-button-border-color: #d1d5db;
    background: var(--vaadin-button-background);
    color: var(--vaadin-button-text-color);
    border: 1px solid var(--vaadin-button-border-color);
    opacity: 1;
    cursor: default;
  }
  :host([disabled]) [part="label"] { color: inherit; }
  @media (forced-colors: active) {
    :host, :host([theme~="primary"]), :host([theme~="warning"]),
    :host(:not([disabled]):not([theme~="primary"]):not([theme~="warning"]):not([theme~="tertiary"]):hover) {
      --vaadin-button-background: ButtonFace;
      --vaadin-button-text-color: ButtonText;
      --vaadin-button-border-color: ButtonText;
    }
    :host(:not([disabled]):is([focus-ring], :focus-visible)) { outline-color: Highlight; }
    :host([disabled]) {
      --vaadin-button-background: Canvas !important;
      --vaadin-button-text-color: GrayText !important;
      --vaadin-button-border-color: GrayText !important;
    }
  }
`, { moduleId: "ha-ops-button-theme" });
