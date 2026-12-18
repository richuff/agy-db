(() => {
"use strict";
(() => {
  // ../richuff-ui/src/styles/richuff-ui.css
  var richuff_ui_default = '/* Richuff UI \u2014 Commercial Light-Glass Component Library Stylesheet */\n:root {\n  --rui-zoom: var(--ui-zoom, 1);\n  --rui-surface-canvas: #f8fafc;\n  --rui-surface-card: #ffffff;\n  --rui-surface-subtle: #f1f5f9;\n  --rui-border-hairline: rgba(15, 23, 42, 0.07);\n  --rui-border-subtle: rgba(15, 23, 42, 0.11);\n  --rui-text-primary: #0f172a;\n  --rui-text-secondary: #334155;\n  --rui-text-muted: #64748b;\n  --rui-brand-primary: #4f46e5;\n  --rui-brand-hover: #4338ca;\n  --rui-brand-soft: #eef2ff;\n  --rui-success: #10b981;\n  --rui-warning: #f59e0b;\n  --rui-danger: #e11d48;\n  --rui-shadow-card: 0 1px 2px rgba(15, 23, 42, 0.04), 0 6px 20px -6px rgba(15, 23, 42, 0.055);\n  --rui-shadow-card-hover: 0 4px 12px rgba(15, 23, 42, 0.06), 0 14px 28px -10px rgba(15, 23, 42, 0.09);\n  --rui-shadow-popover: 0 12px 32px -6px rgba(15, 23, 42, 0.12), 0 4px 10px -2px rgba(15, 23, 42, 0.05);\n  --rui-shadow-modal: 0 24px 60px -12px rgba(15, 23, 42, 0.22), 0 8px 20px -6px rgba(15, 23, 42, 0.08);\n  --rui-ease: cubic-bezier(0.22, 1, 0.36, 1);\n  --rui-dur-micro: 180ms;\n  --rui-dur-panel: 260ms;\n  --rui-font-sans: Inter, "Segoe UI", "PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", "Hiragino Sans GB", system-ui, sans-serif;\n  --rui-font-mono: "JetBrains Mono", "Cascadia Mono", Consolas, "PingFang SC", "Microsoft YaHei UI", "Microsoft YaHei", ui-monospace, monospace;\n}\n\n/* Animations */\n@keyframes huiPanelEnter {\n  from { opacity: 0; transform: translateY(-6px); }\n  to { opacity: 1; transform: translateY(0); }\n}\n\n@keyframes huiPanelEnterUp {\n  from { opacity: 0; transform: translateY(calc(-100% + 6px)); }\n  to { opacity: 1; transform: translateY(-100%); }\n}\n\n@keyframes huiContentEnter {\n  from { opacity: 0; transform: translateY(6px); }\n  to { opacity: 1; transform: translateY(0); }\n}\n\n@keyframes huiToastEnter {\n  from { opacity: 0; transform: translateY(-8px) scale(0.98); }\n  to { opacity: 1; transform: translateY(0) scale(1); }\n}\n\n@keyframes huiSkeletonPulse {\n  0%, 100% { opacity: 0.45; }\n  50% { opacity: 0.85; }\n}\n\n@keyframes huiSpin {\n  to { transform: rotate(360deg); }\n}\n\n.rui-spin {\n  animation: huiSpin 0.85s linear infinite;\n}\n\n/* Card */\n.rui-card {\n  background: var(--rui-surface-card);\n  border: 1px solid var(--rui-border-hairline);\n  border-radius: 16px;\n  box-shadow: var(--rui-shadow-card);\n  color: var(--rui-text-primary);\n  font-family: var(--rui-font-sans);\n  transition: transform var(--rui-dur-micro) var(--rui-ease),\n              box-shadow var(--rui-dur-micro) var(--rui-ease),\n              border-color var(--rui-dur-micro) var(--rui-ease);\n}\n\n.rui-card--interactive:hover {\n  box-shadow: var(--rui-shadow-card-hover);\n  transform: translateY(-1px);\n}\n\n.rui-card--soft {\n  background: #f8fafc;\n  border: 1px solid var(--rui-border-hairline);\n  box-shadow: none;\n}\n\n.rui-card--soft:hover {\n  background: #ffffff;\n  border-color: var(--rui-border-subtle);\n  box-shadow: 0 4px 14px -4px rgba(15, 23, 42, 0.06);\n}\n\n.rui-card--recessed {\n  background: #f8fafc;\n  border: 1px solid var(--rui-border-hairline);\n  box-shadow: none;\n}\n\n.rui-card__header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 16px 20px;\n  border-bottom: 1px solid var(--rui-border-hairline);\n}\n\n.rui-card__title {\n  margin: 0;\n  font-size: 15px;\n  font-weight: 600;\n  color: var(--rui-text-primary);\n  letter-spacing: -0.01em;\n}\n\n.rui-card__body {\n  padding: 18px 20px;\n}\n\n/* Button */\n.rui-btn {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  border-radius: 10px;\n  border: 1px solid transparent;\n  font-family: var(--rui-font-sans);\n  font-weight: 600;\n  line-height: 1.25;\n  cursor: pointer;\n  user-select: none;\n  white-space: nowrap;\n  transition: color var(--rui-dur-micro) var(--rui-ease),\n              background-color var(--rui-dur-micro) var(--rui-ease),\n              border-color var(--rui-dur-micro) var(--rui-ease),\n              box-shadow var(--rui-dur-micro) var(--rui-ease),\n              transform var(--rui-dur-micro) var(--rui-ease);\n}\n\n.rui-btn:not(:disabled):active {\n  transform: scale(0.985);\n}\n\n.rui-btn:disabled {\n  opacity: 0.55;\n  cursor: not-allowed;\n}\n\n.rui-btn:focus-visible {\n  outline: 2px solid var(--rui-brand-primary);\n  outline-offset: 2px;\n}\n\n.rui-btn--sm { padding: 6px 11px; font-size: 12px; border-radius: 8px; }\n.rui-btn--md { padding: 8px 14px; font-size: 13px; }\n.rui-btn--lg { padding: 10px 18px; font-size: 14px; border-radius: 12px; }\n\n.rui-btn--primary {\n  background: var(--rui-brand-primary);\n  color: #ffffff;\n  box-shadow: 0 1px 2px rgba(79, 70, 229, 0.25);\n}\n.rui-btn--primary:not(:disabled):hover {\n  background: var(--rui-brand-hover);\n}\n\n.rui-btn--secondary {\n  background: #ffffff;\n  color: #334155;\n  border-color: #cbd5e1;\n  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04);\n}\n.rui-btn--secondary:not(:disabled):hover {\n  background: #f8fafc;\n  border-color: #94a3b8;\n}\n\n.rui-btn--soft {\n  background: var(--rui-brand-soft);\n  color: var(--rui-brand-hover);\n}\n.rui-btn--soft:not(:disabled):hover {\n  background: #e0e7ff;\n}\n\n.rui-btn--danger {\n  background: #fff1f2;\n  color: #be123c;\n  border-color: #fecdd3;\n}\n.rui-btn--danger:not(:disabled):hover {\n  background: #ffe4e6;\n  border-color: #fda4af;\n}\n\n.rui-btn--ghost {\n  background: transparent;\n  color: #475569;\n}\n.rui-btn--ghost:not(:disabled):hover {\n  background: #f1f5f9;\n  color: #0f172a;\n}\n\n/* Badge & Status Dot */\n.rui-badge {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 2px 10px;\n  border-radius: 9999px;\n  font-size: 12px;\n  font-weight: 600;\n  line-height: 1.5;\n  border: 1px solid transparent;\n  font-family: var(--rui-font-sans);\n}\n\n.rui-badge--neutral { background: #f1f5f9; color: #475569; border-color: #e2e8f0; }\n.rui-badge--brand { background: var(--rui-brand-soft); color: var(--rui-brand-hover); border-color: #c7d2fe; }\n.rui-badge--success { background: #ecfdf5; color: #047857; border-color: #a7f3d0; }\n.rui-badge--warning { background: #fffbeb; color: #b45309; border-color: #fde68a; }\n.rui-badge--danger { background: #fff1f2; color: #be123c; border-color: #fecdd3; }\n\n.rui-status-dot {\n  display: inline-block;\n  width: 8px;\n  height: 8px;\n  border-radius: 9999px;\n  flex-shrink: 0;\n}\n.rui-status-dot--live { background: #10b981; box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.16); }\n.rui-status-dot--warn { background: #f59e0b; box-shadow: 0 0 0 3px rgba(245, 158, 11, 0.16); }\n.rui-status-dot--err { background: #f43f5e; box-shadow: 0 0 0 3px rgba(244, 63, 94, 0.16); }\n.rui-status-dot--muted { background: #94a3b8; }\n\n/* Input & Textarea */\n.rui-input,\n.rui-textarea {\n  width: 100%;\n  box-sizing: border-box;\n  padding: 8px 12px;\n  border-radius: 10px;\n  border: 1px solid #cbd5e1;\n  background: #ffffff;\n  color: var(--rui-text-primary);\n  font-family: var(--rui-font-sans);\n  font-size: 13px;\n  line-height: 1.5;\n  transition: border-color var(--rui-dur-micro) var(--rui-ease),\n              box-shadow var(--rui-dur-micro) var(--rui-ease);\n}\n\n.rui-input::placeholder,\n.rui-textarea::placeholder {\n  color: var(--rui-text-muted);\n}\n\n.rui-input:focus,\n.rui-textarea:focus {\n  outline: none;\n  border-color: rgba(79, 70, 229, 0.7);\n  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);\n}\n\n.rui-input:disabled,\n.rui-textarea:disabled {\n  background: #f8fafc;\n  opacity: 0.6;\n  cursor: not-allowed;\n}\n\n.rui-input-wrap {\n  position: relative;\n  display: flex;\n  align-items: center;\n  width: 100%;\n}\n\n.rui-input--has-toggle {\n  padding-right: 36px;\n}\n\n.rui-input__toggle {\n  position: absolute;\n  right: 6px;\n  top: 0;\n  bottom: 0;\n  margin-block: auto;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 26px;\n  height: 26px;\n  border: none;\n  border-radius: 8px;\n  background: transparent;\n  color: var(--rui-text-muted);\n  cursor: pointer;\n  padding: 0;\n  transition: color var(--rui-dur-micro) var(--rui-ease),\n              background-color var(--rui-dur-micro) var(--rui-ease),\n              transform var(--rui-dur-micro) var(--rui-ease);\n}\n\n.rui-input__toggle:hover:not(:disabled) {\n  color: var(--rui-brand-primary);\n  background: rgba(79, 70, 229, 0.08);\n}\n\n.rui-input__toggle:not(:disabled):active {\n  transform: scale(0.94);\n}\n\n.rui-input__toggle.is-visible {\n  color: var(--rui-brand-primary);\n}\n\n.rui-input__toggle.is-visible .rui-icon {\n  fill: currentColor;\n}\n\n.rui-input__toggle:disabled {\n  opacity: 0.45;\n  cursor: not-allowed;\n}\n\n/* Switch */\n.rui-switch {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  cursor: pointer;\n  user-select: none;\n  font-family: var(--rui-font-sans);\n  font-size: 13px;\n  color: var(--rui-text-primary);\n}\n\n.rui-switch--disabled {\n  opacity: 0.55;\n  cursor: not-allowed;\n}\n\n.rui-switch__track {\n  position: relative;\n  width: 38px;\n  height: 22px;\n  border-radius: 9999px;\n  background: #cbd5e1;\n  border: none;\n  padding: 0;\n  cursor: inherit;\n  transition: background-color var(--rui-dur-micro) var(--rui-ease);\n}\n\n.rui-switch__track.is-checked {\n  background: var(--rui-brand-primary);\n}\n\n.rui-switch__thumb {\n  position: absolute;\n  top: 2px;\n  left: 2px;\n  width: 18px;\n  height: 18px;\n  border-radius: 9999px;\n  background: #ffffff;\n  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.2);\n  transition: transform var(--rui-dur-micro) var(--rui-ease);\n}\n\n.rui-switch__track.is-checked .rui-switch__thumb {\n  transform: translateX(16px);\n}\n\n/* Tabs */\n.rui-tabs {\n  display: inline-flex;\n  flex-wrap: wrap;\n  gap: 6px;\n  padding: 4px;\n  border-radius: 12px;\n  background: #f1f5f9;\n  border: 1px solid var(--rui-border-hairline);\n}\n\n.rui-tab {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 6px 12px;\n  border-radius: 8px;\n  border: 1px solid transparent;\n  background: transparent;\n  color: #475569;\n  font-family: var(--rui-font-sans);\n  font-size: 12px;\n  font-weight: 600;\n  cursor: pointer;\n  transition: all var(--rui-dur-micro) var(--rui-ease);\n}\n\n.rui-tab:hover:not(.is-active) {\n  color: #0f172a;\n  background: rgba(255, 255, 255, 0.6);\n}\n\n.rui-tab.is-active {\n  background: #ffffff;\n  color: var(--rui-brand-primary);\n  border-color: var(--rui-border-hairline);\n  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);\n}\n\n/* Custom Searchable Portal Select */\n.rui-select {\n  position: relative;\n  display: inline-block;\n  min-width: 160px;\n  font-family: var(--rui-font-sans);\n}\n\n.rui-select--full {\n  display: block;\n  width: 100%;\n}\n\n.rui-select__trigger {\n  width: 100%;\n  padding: 8px 12px;\n  border-radius: 12px;\n  background: #ffffff;\n  border: 1px solid #cbd5e1;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  font-size: 13px;\n  font-weight: 600;\n  color: var(--rui-text-primary);\n  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);\n  cursor: pointer;\n  user-select: none;\n  transition: border-color var(--rui-dur-micro) var(--rui-ease),\n              box-shadow var(--rui-dur-micro) var(--rui-ease);\n}\n\n.rui-select__trigger:hover:not(:disabled) {\n  border-color: #94a3b8;\n}\n\n.rui-select__trigger.is-open {\n  border-color: var(--rui-brand-primary);\n  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);\n}\n\n.rui-select__trigger:disabled {\n  background: #f8fafc;\n  opacity: 0.6;\n  cursor: not-allowed;\n}\n\n.rui-select__value {\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n.rui-select__value.is-placeholder {\n  color: #64748b;\n  font-weight: 500;\n}\n\n.rui-select__chevron {\n  color: #94a3b8;\n  transition: transform 200ms var(--rui-ease), color 200ms var(--rui-ease);\n}\n\n.rui-select__trigger.is-open .rui-select__chevron {\n  transform: rotate(180deg);\n  color: var(--rui-brand-primary);\n}\n\n.rui-select-popper {\n  position: fixed;\n  z-index: 9999;\n  background: #ffffff;\n  border: 1px solid var(--rui-border-hairline);\n  border-radius: 14px;\n  box-shadow: var(--rui-shadow-popover);\n  overflow: hidden;\n  display: flex;\n  flex-direction: column;\n  font-family: var(--rui-font-sans);\n  animation: huiPanelEnter var(--rui-dur-panel) var(--rui-ease);\n}\n.rui-select-popper.is-drop-up,\n.rui-dropdown-menu.is-drop-up,\n.rui-popconfirm-panel.is-drop-up {\n  animation-name: huiPanelEnterUp;\n}\n\n.rui-select-popper__search {\n  padding: 8px;\n  border-bottom: 1px solid #f1f5f9;\n  background: #ffffff;\n}\n\n.rui-select-popper__list {\n  max-height: 224px;\n  overflow-y: auto;\n  padding: 4px 0;\n}\n\n.rui-select-popper__group {\n  padding: 6px 12px;\n  font-size: 12px;\n  font-weight: 600;\n  letter-spacing: 0.02em;\n  color: #64748b;\n  background: rgba(248, 250, 252, 0.85);\n}\n\n.rui-select-popper__item {\n  padding: 8px 12px;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  font-size: 13px;\n  color: #334155;\n  cursor: pointer;\n  transition: background-color var(--rui-dur-micro) var(--rui-ease),\n              color var(--rui-dur-micro) var(--rui-ease);\n}\n\n.rui-select-popper__item:hover:not(.is-disabled) {\n  background: #f8fafc;\n  color: var(--rui-brand-primary);\n}\n\n.rui-select-popper__item.is-selected {\n  background: var(--rui-brand-soft);\n  color: var(--rui-brand-hover);\n  font-weight: 600;\n}\n\n.rui-select-popper__item.is-disabled {\n  opacity: 0.45;\n  cursor: not-allowed;\n}\n\n.rui-select-popper__empty {\n  padding: 16px;\n  text-align: center;\n  font-size: 12.5px;\n  color: #64748b;\n}\n\n/* Modal */\n.rui-modal-backdrop {\n  position: fixed;\n  inset: 0;\n  z-index: 9000;\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  padding: 16px;\n  background: rgba(15, 23, 42, 0.42);\n  backdrop-filter: blur(4px);\n}\n\n.rui-modal {\n  width: min(540px, 100%);\n  max-height: calc(100vh - 32px);\n  display: flex;\n  flex-direction: column;\n  background: #ffffff;\n  border: 1px solid var(--rui-border-hairline);\n  border-radius: 20px;\n  box-shadow: var(--rui-shadow-modal);\n  overflow: hidden;\n  font-family: var(--rui-font-sans);\n  animation: huiContentEnter var(--rui-dur-panel) var(--rui-ease);\n}\n\n.rui-modal__header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  padding: 16px 20px;\n  border-bottom: 1px solid var(--rui-border-hairline);\n}\n\n.rui-modal__title {\n  margin: 0;\n  font-size: 15px;\n  font-weight: 600;\n  color: var(--rui-text-primary);\n}\n\n.rui-modal__body {\n  padding: 20px;\n  overflow-y: auto;\n  font-size: 13px;\n  color: #334155;\n}\n\n.rui-modal__footer {\n  display: flex;\n  align-items: center;\n  justify-content: flex-end;\n  gap: 10px;\n  padding: 14px 20px;\n  border-top: 1px solid var(--rui-border-hairline);\n  background: #f8fafc;\n}\n\n/* Toast */\n.rui-toast-container {\n  position: fixed;\n  top: 20px;\n  right: 20px;\n  z-index: 99990;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  max-width: min(420px, calc(100vw - 32px));\n  pointer-events: none;\n}\n\n.rui-toast {\n  pointer-events: auto;\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  padding: 11px 12px 11px 14px;\n  border-radius: 12px;\n  background: #ffffff;\n  border: 1px solid rgba(226, 232, 240, 0.9);\n  box-shadow: var(--rui-shadow-popover);\n  font-family: var(--rui-font-sans);\n  animation: huiToastEnter 240ms var(--rui-ease);\n}\n\n.rui-toast__bar {\n  width: 4px;\n  align-self: stretch;\n  border-radius: 9999px;\n  flex-shrink: 0;\n}\n\n.rui-toast--success .rui-toast__bar { background: #10b981; }\n.rui-toast--error .rui-toast__bar { background: #f43f5e; }\n.rui-toast--warning .rui-toast__bar { background: #f59e0b; }\n.rui-toast--info .rui-toast__bar { background: #4f46e5; }\n\n.rui-toast__msg {\n  flex: 1;\n  font-size: 13px;\n  font-weight: 500;\n  color: #1e293b;\n  line-height: 1.4;\n}\n\n/* Light-Glass Floating Tooltip */\n.rui-tooltip {\n  position: fixed;\n  z-index: 99999;\n  pointer-events: none;\n  max-width: 280px;\n  padding: 6px 10px;\n  border-radius: 10px;\n  background: rgba(255, 255, 255, 0.96);\n  backdrop-filter: blur(12px);\n  -webkit-backdrop-filter: blur(12px);\n  border: 1px solid var(--rui-border-subtle);\n  color: #1e293b;\n  font-family: var(--rui-font-sans);\n  font-size: 12px;\n  font-weight: 500;\n  line-height: 1.45;\n  letter-spacing: 0.01em;\n  word-break: break-word;\n  white-space: pre-line;\n  box-shadow: var(--rui-shadow-popover);\n  opacity: 0;\n  transform: translateY(3px) scale(0.98);\n  transition: opacity 140ms var(--rui-ease), transform 140ms var(--rui-ease);\n}\n\n.rui-tooltip.rui-tooltip-visible {\n  opacity: 1;\n  transform: translateY(0) scale(1);\n}\n\n.rui-tooltip.rui-tooltip-bottom {\n  transform: translateY(-3px) scale(0.98);\n}\n\n.rui-tooltip.rui-tooltip-bottom.rui-tooltip-visible {\n  transform: translateY(0) scale(1);\n}\n\n/* Skeleton */\n.rui-skeleton {\n  background: #e2e8f0;\n  border-radius: 8px;\n  animation: huiSkeletonPulse 1.4s ease-in-out infinite;\n}\n\n/* Icon */\n.rui-icon {\n  display: inline-block;\n  flex-shrink: 0;\n  vertical-align: -0.14em;\n}\n\n/* =========================================================================\n   Extended Element-Plus-Parity Light-Glass Components\n   ========================================================================= */\n\n/* Link */\n.rui-link {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  font-family: var(--rui-font-sans);\n  font-size: 13px;\n  font-weight: 500;\n  text-decoration: none;\n  cursor: pointer;\n  transition: color var(--rui-dur-micro) var(--rui-ease), opacity var(--rui-dur-micro) var(--rui-ease);\n}\n.rui-link--default { color: #334155; }\n.rui-link--default:hover:not(.is-disabled) { color: var(--rui-brand-primary); }\n.rui-link--primary { color: var(--rui-brand-primary); }\n.rui-link--primary:hover:not(.is-disabled) { color: var(--rui-brand-hover); }\n.rui-link--success { color: #059669; }\n.rui-link--warning { color: #d97706; }\n.rui-link--danger { color: #e11d48; }\n.rui-link.is-underline:hover:not(.is-disabled) { text-decoration: underline; text-underline-offset: 3px; }\n.rui-link.is-disabled { opacity: 0.45; cursor: not-allowed; pointer-events: none; }\n\n/* Divider */\n.rui-divider {\n  display: flex;\n  align-items: center;\n  width: 100%;\n  margin: 14px 0;\n  color: #64748b;\n  font-size: 12px;\n  font-weight: 500;\n  font-family: var(--rui-font-sans);\n}\n.rui-divider::before,\n.rui-divider::after {\n  content: "";\n  flex: 1;\n  border-top: 1px solid var(--rui-border-subtle);\n}\n.rui-divider--dashed::before,\n.rui-divider--dashed::after { border-top-style: dashed; }\n.rui-divider--left::before { flex: 0 0 20px; }\n.rui-divider--right::after { flex: 0 0 20px; }\n.rui-divider__text { padding: 0 12px; white-space: nowrap; }\n.rui-divider--vertical {\n  display: inline-block;\n  width: 1px;\n  height: 1em;\n  margin: 0 10px;\n  vertical-align: middle;\n  border-left: 1px solid var(--rui-border-subtle);\n}\n.rui-divider--vertical.rui-divider--dashed { border-left-style: dashed; }\n\n/* Space */\n.rui-space {\n  display: inline-flex;\n  flex-direction: row;\n  align-items: center;\n}\n.rui-space--vertical { display: flex; flex-direction: column; align-items: stretch; }\n.rui-space--wrap { flex-wrap: wrap; }\n.rui-space--sm { gap: 6px; }\n.rui-space--md { gap: 12px; }\n.rui-space--lg { gap: 20px; }\n.rui-space--align-start { align-items: flex-start; }\n.rui-space--align-center { align-items: center; }\n.rui-space--align-end { align-items: flex-end; }\n.rui-space--align-stretch { align-items: stretch; }\n\n/* Checkbox */\n.rui-checkbox {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  cursor: pointer;\n  user-select: none;\n  font-family: var(--rui-font-sans);\n  font-size: 13px;\n  color: var(--rui-text-primary);\n}\n.rui-checkbox.is-disabled { opacity: 0.5; cursor: not-allowed; }\n.rui-checkbox__box {\n  width: 17px;\n  height: 17px;\n  border-radius: 5px;\n  border: 1.5px solid #cbd5e1;\n  background: #ffffff;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  color: #ffffff;\n  padding: 0;\n  cursor: inherit;\n  transition: all var(--rui-dur-micro) var(--rui-ease);\n}\n.rui-checkbox__box:hover:not(:disabled) { border-color: var(--rui-brand-primary); }\n.rui-checkbox__box.is-checked,\n.rui-checkbox__box.is-indeterminate {\n  background: var(--rui-brand-primary);\n  border-color: var(--rui-brand-primary);\n}\n\n/* Radio Group */\n.rui-radio-group {\n  display: inline-flex;\n  flex-wrap: wrap;\n  gap: 14px;\n  font-family: var(--rui-font-sans);\n}\n.rui-radio-group--vertical { flex-direction: column; gap: 10px; }\n.rui-radio {\n  display: inline-flex;\n  align-items: center;\n  gap: 7px;\n  cursor: pointer;\n  user-select: none;\n  font-size: 13px;\n  color: var(--rui-text-primary);\n}\n.rui-radio.is-disabled { opacity: 0.5; cursor: not-allowed; }\n.rui-radio__circle {\n  width: 17px;\n  height: 17px;\n  border-radius: 9999px;\n  border: 1.5px solid #cbd5e1;\n  background: #ffffff;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  padding: 0;\n  cursor: inherit;\n  transition: all var(--rui-dur-micro) var(--rui-ease);\n}\n.rui-radio__circle.is-checked { border-color: var(--rui-brand-primary); }\n.rui-radio__dot {\n  width: 8px;\n  height: 8px;\n  border-radius: 9999px;\n  background: var(--rui-brand-primary);\n  transform: scale(0);\n  transition: transform var(--rui-dur-micro) var(--rui-ease);\n}\n.rui-radio__circle.is-checked .rui-radio__dot { transform: scale(1); }\n\n/* InputNumber */\n.rui-input-number {\n  display: inline-flex;\n  align-items: center;\n  border-radius: 10px;\n  border: 1px solid #cbd5e1;\n  background: #ffffff;\n  overflow: hidden;\n  font-family: var(--rui-font-sans);\n  transition: border-color var(--rui-dur-micro) var(--rui-ease), box-shadow var(--rui-dur-micro) var(--rui-ease);\n}\n.rui-input-number:focus-within {\n  border-color: var(--rui-brand-primary);\n  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);\n}\n.rui-input-number.is-disabled { opacity: 0.55; background: #f8fafc; }\n.rui-input-number__btn {\n  width: 32px;\n  height: 34px;\n  border: none;\n  background: #f8fafc;\n  color: #475569;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  cursor: pointer;\n  transition: background-color 140ms var(--rui-ease), color 140ms var(--rui-ease);\n}\n.rui-input-number__btn:hover:not(:disabled) { background: #eef2ff; color: var(--rui-brand-primary); }\n.rui-input-number__btn:disabled { opacity: 0.4; cursor: not-allowed; }\n.rui-input-number__input {\n  width: 68px;\n  height: 34px;\n  border: none;\n  border-left: 1px solid var(--rui-border-hairline);\n  border-right: 1px solid var(--rui-border-hairline);\n  outline: none;\n  text-align: center;\n  font-size: 13px;\n  font-weight: 600;\n  font-variant-numeric: tabular-nums;\n  color: var(--rui-text-primary);\n  background: transparent;\n}\n\n/* Slider */\n.rui-slider {\n  display: flex;\n  align-items: center;\n  gap: 12px;\n  width: 100%;\n  font-family: var(--rui-font-sans);\n}\n.rui-slider__input {\n  -webkit-appearance: none;\n  appearance: none;\n  flex: 1;\n  height: 6px;\n  border-radius: 9999px;\n  background: #e2e8f0;\n  outline: none;\n  cursor: pointer;\n}\n.rui-slider__input::-webkit-slider-thumb {\n  -webkit-appearance: none;\n  appearance: none;\n  width: 16px;\n  height: 16px;\n  border-radius: 9999px;\n  background: #ffffff;\n  border: 2.5px solid var(--rui-brand-primary);\n  box-shadow: 0 2px 6px rgba(79, 70, 229, 0.28);\n  cursor: pointer;\n}\n.rui-slider__input:disabled { opacity: 0.5; cursor: not-allowed; }\n.rui-slider__value {\n  min-width: 34px;\n  text-align: right;\n  font-size: 12.5px;\n  font-weight: 600;\n  color: #334155;\n  font-variant-numeric: tabular-nums;\n}\n\n/* Rate */\n.rui-rate {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n}\n.rui-rate__star {\n  border: none;\n  background: transparent;\n  padding: 2px;\n  cursor: pointer;\n  color: #cbd5e1;\n  display: inline-flex;\n  transition: transform 140ms var(--rui-ease), color 140ms var(--rui-ease);\n}\n.rui-rate__star:hover:not(:disabled) { transform: scale(1.12); }\n.rui-rate__star.is-active { color: #f59e0b; }\n.rui-rate__star.is-active svg { fill: #f59e0b; }\n.rui-rate__star:disabled { cursor: not-allowed; opacity: 0.6; }\n\n/* DatePicker */\n.rui-date-picker {\n  position: relative;\n  display: inline-flex;\n  align-items: center;\n  min-width: 190px;\n}\n.rui-date-picker__icon {\n  position: absolute;\n  left: 11px;\n  color: #64748b;\n  pointer-events: none;\n}\n.rui-date-picker__input {\n  width: 100%;\n  padding: 8px 12px 8px 34px;\n  border-radius: 10px;\n  border: 1px solid #cbd5e1;\n  background: #ffffff;\n  color: var(--rui-text-primary);\n  font-family: var(--rui-font-sans);\n  font-size: 13px;\n  transition: border-color var(--rui-dur-micro) var(--rui-ease), box-shadow var(--rui-dur-micro) var(--rui-ease);\n}\n.rui-date-picker__input:focus {\n  outline: none;\n  border-color: var(--rui-brand-primary);\n  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);\n}\n\n/* Upload */\n.rui-upload { width: 100%; font-family: var(--rui-font-sans); }\n.rui-upload__zone {\n  width: 100%;\n  padding: 22px 16px;\n  border-radius: 14px;\n  border: 1.5px dashed #cbd5e1;\n  background: #f8fafc;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 6px;\n  text-align: center;\n  cursor: pointer;\n  color: #475569;\n  transition: all var(--rui-dur-micro) var(--rui-ease);\n}\n.rui-upload__zone:hover:not(.is-disabled),\n.rui-upload__zone.is-dragover {\n  border-color: var(--rui-brand-primary);\n  background: var(--rui-brand-soft);\n  color: var(--rui-brand-primary);\n}\n.rui-upload__zone.is-disabled { opacity: 0.5; cursor: not-allowed; }\n.rui-upload__hint { font-size: 12.5px; color: #64748b; }\n.rui-upload__list { margin-top: 10px; display: flex; flex-direction: column; gap: 6px; }\n.rui-upload__item {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding: 7px 10px;\n  border-radius: 10px;\n  background: #ffffff;\n  border: 1px solid var(--rui-border-hairline);\n  font-size: 12.5px;\n  color: #334155;\n}\n\n/* Tag */\n.rui-tag {\n  display: inline-flex;\n  align-items: center;\n  gap: 5px;\n  padding: 3px 9px;\n  border-radius: 8px;\n  font-size: 12px;\n  font-weight: 500;\n  border: 1px solid transparent;\n  font-family: var(--rui-font-sans);\n}\n.rui-tag--neutral { background: #f1f5f9; color: #475569; border-color: #e2e8f0; }\n.rui-tag--brand { background: var(--rui-brand-soft); color: var(--rui-brand-hover); border-color: #c7d2fe; }\n.rui-tag--success { background: #ecfdf5; color: #047857; border-color: #a7f3d0; }\n.rui-tag--warning { background: #fffbeb; color: #b45309; border-color: #fde68a; }\n.rui-tag--danger { background: #fff1f2; color: #be123c; border-color: #fecdd3; }\n.rui-tag__close {\n  border: none;\n  background: transparent;\n  padding: 0;\n  color: inherit;\n  opacity: 0.65;\n  cursor: pointer;\n  display: inline-flex;\n}\n.rui-tag__close:hover { opacity: 1; }\n\n/* Avatar */\n.rui-avatar {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  overflow: hidden;\n  background: linear-gradient(135deg, #eef2ff 0%, #e0e7ff 100%);\n  color: var(--rui-brand-primary);\n  font-weight: 700;\n  font-family: var(--rui-font-sans);\n  border: 1px solid rgba(79, 70, 229, 0.14);\n  flex-shrink: 0;\n}\n.rui-avatar--sm { width: 28px; height: 28px; font-size: 12px; }\n.rui-avatar--md { width: 38px; height: 38px; font-size: 14px; }\n.rui-avatar--lg { width: 52px; height: 52px; font-size: 18px; }\n.rui-avatar--circle { border-radius: 9999px; }\n.rui-avatar--square { border-radius: 12px; }\n.rui-avatar img { width: 100%; height: 100%; object-fit: cover; }\n\n/* Progress */\n.rui-progress {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  width: 100%;\n  font-family: var(--rui-font-sans);\n}\n.rui-progress__track {\n  flex: 1;\n  height: 8px;\n  border-radius: 9999px;\n  background: #e2e8f0;\n  overflow: hidden;\n}\n.rui-progress__bar {\n  height: 100%;\n  border-radius: 9999px;\n  background: var(--rui-brand-primary);\n  transition: width 260ms var(--rui-ease);\n}\n.rui-progress--success .rui-progress__bar { background: #10b981; }\n.rui-progress--warning .rui-progress__bar { background: #f59e0b; }\n.rui-progress--danger .rui-progress__bar { background: #f43f5e; }\n.rui-progress__label {\n  min-width: 38px;\n  text-align: right;\n  font-size: 12px;\n  font-weight: 600;\n  color: #475569;\n  font-variant-numeric: tabular-nums;\n}\n\n/* Statistic */\n.rui-statistic {\n  padding: 16px 18px;\n  border-radius: 14px;\n  background: #ffffff;\n  border: 1px solid var(--rui-border-hairline);\n  box-shadow: var(--rui-shadow-card);\n  font-family: var(--rui-font-sans);\n}\n.rui-statistic__label { font-size: 12px; font-weight: 500; color: #64748b; margin-bottom: 6px; }\n.rui-statistic__row { display: flex; align-items: baseline; gap: 6px; }\n.rui-statistic__value {\n  font-size: 24px;\n  font-weight: 700;\n  letter-spacing: -0.02em;\n  color: var(--rui-text-primary);\n  font-variant-numeric: tabular-nums;\n}\n.rui-statistic__affix { font-size: 13px; color: #64748b; font-weight: 500; }\n.rui-statistic__trend { margin-top: 6px; font-size: 12px; font-weight: 600; }\n.rui-statistic__trend--up { color: #059669; }\n.rui-statistic__trend--down { color: #e11d48; }\n.rui-statistic__trend--neutral { color: #64748b; }\n\n/* Table */\n.rui-table-wrap {\n  box-sizing: border-box;\n  min-width: 0;\n  max-width: 100%;\n  width: 100%;\n  overflow-x: auto;\n  border-radius: 14px;\n  border: 1px solid var(--rui-border-hairline);\n  background: #ffffff;\n}\n.rui-table {\n  width: 100%;\n  border-collapse: collapse;\n  font-family: var(--rui-font-sans);\n  font-size: 13px;\n  font-variant-numeric: tabular-nums;\n}\n.rui-table th {\n  padding: 11px 14px;\n  font-size: 12px;\n  font-weight: 600;\n  color: #64748b;\n  background: #f8fafc;\n  border-bottom: 1px solid var(--rui-border-hairline);\n}\n.rui-table th.is-sortable { padding: 0; }\n.rui-table th .th-btn {\n  display: flex;\n  align-items: center;\n  gap: 0;\n  width: 100%;\n  padding: 11px 14px;\n  font: inherit;\n  letter-spacing: inherit;\n  text-transform: inherit;\n  color: inherit;\n  background: transparent;\n  border: 0;\n  cursor: pointer;\n  user-select: none;\n  text-align: inherit;\n  transition: color 120ms var(--rui-ease), background-color 120ms var(--rui-ease);\n}\n.rui-table th.is-num .th-btn { justify-content: flex-end; }\n.rui-table th.is-center .th-btn { justify-content: center; }\n.rui-table th.is-sortable:hover .th-btn {\n  color: var(--rui-text-primary);\n  background: rgba(15, 23, 42, 0.04);\n}\n.rui-table th .th-btn:focus-visible {\n  outline: 2px solid var(--rui-brand-primary);\n  outline-offset: -2px;\n  color: var(--rui-text-primary);\n}\n.rui-table th .th-sort {\n  display: inline-flex;\n  flex-direction: column;\n  margin-left: 5px;\n  color: var(--rui-text-muted);\n  opacity: 0.55;\n  transition: opacity 120ms var(--rui-ease), color 120ms var(--rui-ease);\n}\n.rui-table th.is-sortable:hover .th-sort { opacity: 0.9; }\n.rui-table th.is-sorted .th-btn { color: var(--rui-brand-primary); }\n.rui-table th.is-sorted .th-sort { opacity: 1; color: var(--rui-brand-primary); }\n.rui-table th.is-sorted .th-sort__up,\n.rui-table th.is-sorted .th-sort__down { opacity: 0.24; }\n.rui-table th.is-sorted .th-sort.is-asc .th-sort__up { opacity: 1; }\n.rui-table th.is-sorted .th-sort.is-desc .th-sort__down { opacity: 1; }\n.rui-table th.is-num .th-sort { margin-left: 4px; }\n.rui-table td {\n  padding: 11px 14px;\n  color: #334155;\n  border-bottom: 1px solid var(--rui-border-hairline);\n}\n.rui-table tbody tr:last-child td { border-bottom: none; }\n.rui-table--striped tbody tr:nth-child(even) { background: #fbfdff; }\n.rui-table tbody tr:hover { background: #f8fafc; }\n.rui-table__empty { padding: 28px; text-align: center; color: #64748b; }\n\n/* Pagination */\n.rui-pagination {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  font-family: var(--rui-font-sans);\n  font-variant-numeric: tabular-nums;\n}\n.rui-pagination__btn {\n  min-width: 32px;\n  height: 32px;\n  padding: 0 8px;\n  border-radius: 9px;\n  border: 1px solid var(--rui-border-hairline);\n  background: #ffffff;\n  color: #475569;\n  font-size: 12.5px;\n  font-weight: 600;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  cursor: pointer;\n  transition: all 150ms var(--rui-ease);\n}\n.rui-pagination__btn:hover:not(:disabled):not(.is-active) {\n  border-color: #cbd5e1;\n  color: var(--rui-brand-primary);\n}\n.rui-pagination__btn.is-active {\n  background: var(--rui-brand-primary);\n  border-color: var(--rui-brand-primary);\n  color: #ffffff;\n}\n.rui-pagination__btn:disabled { opacity: 0.4; cursor: not-allowed; }\n.rui-pagination__info { margin-left: 6px; font-size: 12px; color: #64748b; }\n\n/* Collapse */\n.rui-collapse {\n  border-radius: 14px;\n  border: 1px solid var(--rui-border-hairline);\n  background: #ffffff;\n  overflow: hidden;\n  font-family: var(--rui-font-sans);\n}\n.rui-collapse__item + .rui-collapse__item { border-top: 1px solid var(--rui-border-hairline); }\n.rui-collapse__header {\n  width: 100%;\n  padding: 13px 16px;\n  border: none;\n  background: transparent;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  font-size: 13.5px;\n  font-weight: 600;\n  color: var(--rui-text-primary);\n  cursor: pointer;\n  text-align: left;\n}\n.rui-collapse__header:hover:not(:disabled) { background: #f8fafc; }\n.rui-collapse__header:disabled { opacity: 0.45; cursor: not-allowed; }\n.rui-collapse__chevron { color: #94a3b8; transition: transform 180ms var(--rui-ease); }\n.rui-collapse__item.is-open .rui-collapse__chevron { transform: rotate(180deg); color: var(--rui-brand-primary); }\n.rui-collapse__body {\n  padding: 0 16px 14px;\n  font-size: 13px;\n  color: #475569;\n  line-height: 1.6;\n}\n\n/* Timeline */\n.rui-timeline {\n  display: flex;\n  flex-direction: column;\n  font-family: var(--rui-font-sans);\n}\n.rui-timeline__item {\n  position: relative;\n  display: flex;\n  gap: 12px;\n  padding-bottom: 18px;\n}\n.rui-timeline__item:last-child { padding-bottom: 0; }\n.rui-timeline__rail {\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  padding-top: 5px;\n}\n.rui-timeline__line {\n  width: 1.5px;\n  flex: 1;\n  background: #e2e8f0;\n  margin-top: 6px;\n}\n.rui-timeline__item:last-child .rui-timeline__line { display: none; }\n.rui-timeline__content { flex: 1; }\n.rui-timeline__title { font-size: 13.5px; font-weight: 600; color: var(--rui-text-primary); }\n.rui-timeline__desc { font-size: 12.5px; color: #475569; margin-top: 2px; }\n.rui-timeline__time { font-size: 12px; color: #64748b; margin-top: 3px; font-variant-numeric: tabular-nums; }\n\n/* Empty */\n.rui-empty {\n  padding: 36px 20px;\n  border-radius: 14px;\n  background: #f8fafc;\n  border: 1px dashed #cbd5e1;\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  justify-content: center;\n  gap: 10px;\n  text-align: center;\n  color: #64748b;\n  font-family: var(--rui-font-sans);\n}\n.rui-empty__icon { color: #94a3b8; }\n.rui-empty__desc { margin: 0; font-size: 13px; }\n\n/* Descriptions */\n.rui-descriptions {\n  width: 100%;\n  border-radius: 14px;\n  border: 1px solid var(--rui-border-hairline);\n  background: #ffffff;\n  overflow: hidden;\n  font-family: var(--rui-font-sans);\n}\n.rui-descriptions__title {\n  padding: 12px 16px;\n  font-size: 14px;\n  font-weight: 600;\n  color: var(--rui-text-primary);\n  border-bottom: 1px solid var(--rui-border-hairline);\n}\n.rui-descriptions__grid {\n  display: grid;\n  grid-template-columns: repeat(var(--rui-desc-cols, 2), minmax(0, 1fr));\n}\n.rui-descriptions__cell {\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  padding: 11px 16px;\n  border-bottom: 1px solid var(--rui-border-hairline);\n  border-right: 1px solid var(--rui-border-hairline);\n}\n.rui-descriptions__label { font-size: 12px; font-weight: 600; color: #475569; }\n.rui-descriptions__value { font-size: 13px; color: var(--rui-text-primary); }\n\n/* Breadcrumb */\n.rui-breadcrumb {\n  display: inline-flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 6px;\n  font-family: var(--rui-font-sans);\n  font-size: 13px;\n}\n.rui-breadcrumb__item {\n  display: inline-flex;\n  align-items: center;\n  gap: 4px;\n  color: #64748b;\n  text-decoration: none;\n  cursor: pointer;\n}\n.rui-breadcrumb__item:hover { color: var(--rui-brand-primary); }\n.rui-breadcrumb__item.is-current { color: var(--rui-text-primary); font-weight: 600; cursor: default; }\n.rui-breadcrumb__sep { color: #cbd5e1; font-size: 12px; }\n\n/* Steps */\n.rui-steps {\n  display: flex;\n  align-items: flex-start;\n  width: 100%;\n  gap: 12px;\n  font-family: var(--rui-font-sans);\n}\n.rui-step {\n  flex: 1;\n  display: flex;\n  align-items: flex-start;\n  gap: 10px;\n}\n.rui-step__icon {\n  width: 26px;\n  height: 26px;\n  border-radius: 9999px;\n  border: 1.5px solid #cbd5e1;\n  background: #ffffff;\n  color: #64748b;\n  font-size: 12px;\n  font-weight: 700;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  flex-shrink: 0;\n}\n.rui-step--process .rui-step__icon {\n  background: var(--rui-brand-primary);\n  border-color: var(--rui-brand-primary);\n  color: #ffffff;\n  box-shadow: 0 0 0 3px rgba(79, 70, 229, 0.14);\n}\n.rui-step--finish .rui-step__icon {\n  background: #ecfdf5;\n  border-color: #10b981;\n  color: #059669;\n}\n.rui-step--error .rui-step__icon {\n  background: #fff1f2;\n  border-color: #f43f5e;\n  color: #e11d48;\n}\n.rui-step__title { font-size: 13px; font-weight: 600; color: var(--rui-text-primary); }\n.rui-step--wait .rui-step__title { color: #64748b; font-weight: 500; }\n.rui-step__desc { font-size: 12px; color: #64748b; margin-top: 2px; }\n\n/* Dropdown */\n.rui-dropdown { position: relative; display: inline-block; }\n.rui-dropdown-menu {\n  position: fixed;\n  z-index: 9998;\n  min-width: 168px;\n  padding: 5px;\n  border-radius: 13px;\n  background: rgba(255, 255, 255, 0.98);\n  backdrop-filter: blur(12px);\n  border: 1px solid var(--rui-border-hairline);\n  box-shadow: var(--rui-shadow-popover);\n  font-family: var(--rui-font-sans);\n  animation: huiPanelEnter var(--rui-dur-panel) var(--rui-ease);\n}\n.rui-dropdown-menu__item {\n  width: 100%;\n  padding: 7px 10px;\n  border: none;\n  border-radius: 8px;\n  background: transparent;\n  color: #334155;\n  font-size: 13px;\n  font-family: inherit;\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  cursor: pointer;\n  text-align: left;\n}\n.rui-dropdown-menu__item:hover:not(:disabled) { background: #f8fafc; color: var(--rui-brand-primary); }\n.rui-dropdown-menu__item.is-danger { color: #e11d48; }\n.rui-dropdown-menu__item.is-danger:hover:not(:disabled) { background: #fff1f2; color: #be123c; }\n.rui-dropdown-menu__item:disabled { opacity: 0.45; cursor: not-allowed; }\n.rui-dropdown-menu__divider { height: 1px; background: var(--rui-border-hairline); margin: 4px 2px; }\n\n/* Alert */\n.rui-alert {\n  display: flex;\n  align-items: flex-start;\n  gap: 10px;\n  padding: 12px 14px;\n  border-radius: 12px;\n  border: 1px solid transparent;\n  font-family: var(--rui-font-sans);\n}\n.rui-alert--info { background: #eef2ff; border-color: #c7d2fe; color: #3730a3; }\n.rui-alert--success { background: #ecfdf5; border-color: #a7f3d0; color: #065f46; }\n.rui-alert--warning { background: #fffbeb; border-color: #fde68a; color: #92400e; }\n.rui-alert--error { background: #fff1f2; border-color: #fecdd3; color: #9f1239; }\n.rui-alert__body { flex: 1; }\n.rui-alert__title { font-size: 13.5px; font-weight: 600; line-height: 1.4; }\n.rui-alert__desc { font-size: 12.5px; opacity: 0.88; margin-top: 2px; }\n\n/* Drawer */\n.rui-drawer-backdrop {\n  position: fixed;\n  inset: 0;\n  z-index: 9000;\n  display: flex;\n  background: rgba(15, 23, 42, 0.36);\n  backdrop-filter: blur(4px);\n}\n.rui-drawer-backdrop--right { justify-content: flex-end; }\n.rui-drawer-backdrop--left { justify-content: flex-start; }\n.rui-drawer {\n  width: min(420px, 92vw);\n  height: 100%;\n  background: #ffffff;\n  border-left: 1px solid var(--rui-border-hairline);\n  box-shadow: var(--rui-shadow-modal);\n  display: flex;\n  flex-direction: column;\n  font-family: var(--rui-font-sans);\n  animation: huiContentEnter var(--rui-dur-panel) var(--rui-ease);\n}\n.rui-drawer__header {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  padding: 16px 20px;\n  border-bottom: 1px solid var(--rui-border-hairline);\n}\n.rui-drawer__title { margin: 0; font-size: 15px; font-weight: 600; color: var(--rui-text-primary); }\n.rui-drawer__body { flex: 1; padding: 20px; overflow-y: auto; font-size: 13.5px; color: #334155; }\n.rui-drawer__footer {\n  padding: 14px 20px;\n  border-top: 1px solid var(--rui-border-hairline);\n  background: #f8fafc;\n  display: flex;\n  justify-content: flex-end;\n  gap: 8px;\n}\n\n/* Popconfirm */\n.rui-popconfirm { position: relative; display: inline-block; }\n.rui-popconfirm-panel {\n  position: fixed;\n  z-index: 9998;\n  width: 248px;\n  padding: 14px;\n  border-radius: 14px;\n  background: rgba(255, 255, 255, 0.98);\n  backdrop-filter: blur(12px);\n  border: 1px solid var(--rui-border-subtle);\n  box-shadow: var(--rui-shadow-popover);\n  font-family: var(--rui-font-sans);\n  animation: huiPanelEnter var(--rui-dur-panel) var(--rui-ease);\n}\n.rui-popconfirm-panel__head {\n  display: flex;\n  align-items: flex-start;\n  gap: 8px;\n  font-size: 13px;\n  font-weight: 500;\n  color: var(--rui-text-primary);\n  margin-bottom: 12px;\n}\n.rui-popconfirm-panel__actions { display: flex; justify-content: flex-end; gap: 6px; }\n\n/* Result */\n.rui-result {\n  padding: 32px 20px;\n  border-radius: 16px;\n  background: #ffffff;\n  border: 1px solid var(--rui-border-hairline);\n  display: flex;\n  flex-direction: column;\n  align-items: center;\n  text-align: center;\n  gap: 8px;\n  font-family: var(--rui-font-sans);\n}\n.rui-result__badge {\n  width: 48px;\n  height: 48px;\n  border-radius: 9999px;\n  display: grid;\n  place-items: center;\n  margin-bottom: 4px;\n}\n.rui-result--success .rui-result__badge { background: #ecfdf5; color: #10b981; }\n.rui-result--info .rui-result__badge { background: #eef2ff; color: #4f46e5; }\n.rui-result--warning .rui-result__badge { background: #fffbeb; color: #f59e0b; }\n.rui-result--error .rui-result__badge { background: #fff1f2; color: #f43f5e; }\n.rui-result__title { margin: 0; font-size: 17px; font-weight: 700; color: var(--rui-text-primary); }\n.rui-result__subtitle { margin: 0; font-size: 13px; color: #64748b; max-width: 420px; }\n.rui-result__extra { margin-top: 10px; display: flex; gap: 8px; }\n\n@media (prefers-reduced-motion: reduce) {\n  .rui-card, .rui-btn, .rui-tooltip, .rui-toast, .rui-modal, .rui-select-popper, .rui-drawer, .rui-dropdown-menu,\n  .rui-chart__series, .rui-chart__line, .rui-chart__point, .rui-chart__bar, .rui-chart__slice {\n    animation-duration: 0.01ms !important;\n    transition-duration: 0.01ms !important;\n  }\n}\n\n/* Charts */\n.rui-chart {\n  box-sizing: border-box;\n  min-width: 0;\n  max-width: 100%;\n  --rui-chart-grid: rgba(15, 23, 42, 0.06);\n  --rui-chart-axis: rgba(15, 23, 42, 0.14);\n  width: 100%;\n  color: var(--rui-text-primary);\n  font-family: var(--rui-font-sans);\n}\n.rui-chart__legend {\n  display: flex;\n  flex-wrap: wrap;\n  align-items: center;\n  gap: 8px 18px;\n  margin-bottom: 10px;\n  font-size: 12px;\n  color: #475569;\n}\n.rui-chart__legend--pie {\n  display: grid;\n  grid-template-columns: repeat(auto-fill, minmax(120px, 1fr));\n  align-items: start;\n  align-content: start;\n  gap: 2px 10px;\n  margin-bottom: 0;\n  flex: 1 1 240px;\n  min-width: 160px;\n}\n.rui-chart__legend-item {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  min-width: 0;\n  padding: 5px 7px;\n  border-radius: 8px;\n  transition: background var(--rui-dur-micro) var(--rui-ease),\n              opacity var(--rui-dur-micro) var(--rui-ease);\n}\n.rui-chart__legend--pie .rui-chart__legend-item { align-items: flex-start; }\n.rui-chart__legend-item.is-active { background: #f1f5f9; }\n.rui-chart.is-hovering .rui-chart__legend-item:not(.is-active) { opacity: 0.42; }\n.rui-chart__swatch {\n  width: 9px;\n  height: 9px;\n  border-radius: 3px;\n  flex: none;\n  box-shadow: 0 0 0 3px rgba(15, 23, 42, 0.04);\n}\n.rui-chart__legend--pie .rui-chart__swatch { margin-top: 3px; }\n.rui-chart__legend-main {\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n  flex: 1;\n  min-width: 0;\n}\n.rui-chart__legend-row {\n  display: flex;\n  align-items: baseline;\n  gap: 6px;\n  min-width: 0;\n}\n.rui-chart__legend-label {\n  flex: 1;\n  min-width: 0;\n  color: #334155;\n  font-size: 12px;\n  font-weight: 600;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.rui-chart__legend-percent {\n  color: #334155;\n  font-style: normal;\n  font-size: 12px;\n  font-weight: 650;\n  font-variant-numeric: tabular-nums;\n  white-space: nowrap;\n}\n.rui-chart__legend-value {\n  color: #64748b;\n  font-style: normal;\n  font-size: 10.5px;\n  font-weight: 500;\n  font-variant-numeric: tabular-nums;\n  white-space: nowrap;\n  overflow: hidden;\n  text-overflow: ellipsis;\n}\n.rui-chart__canvas {\n  box-sizing: border-box;\n  max-width: 100%;\n  width: 100%;\n  min-width: 0;\n  overflow: hidden;\n}\n.rui-chart__svg {\n  display: block;\n  width: 100%;\n  height: auto;\n  overflow: hidden;\n}\n.rui-chart--pie {\n  display: flex;\n  align-items: center;\n  gap: 10px 20px;\n  flex-wrap: wrap;\n}\n.rui-chart--pie .rui-chart__canvas {\n  flex: 0 1 var(--rui-pie-size, 144px);\n  width: var(--rui-pie-size, 144px);\n  max-width: min(100%, var(--rui-pie-size, 144px));\n  min-width: 0;\n}\n@media (max-width: 580px) {\n  .rui-chart--pie { --rui-pie-size: 128px; justify-content: center; }\n}\n.rui-chart__grid-line {\n  stroke: var(--rui-chart-grid);\n  stroke-width: 1;\n  shape-rendering: crispEdges;\n}\n.rui-chart__axis-line {\n  stroke: var(--rui-chart-axis);\n  stroke-width: 1;\n  shape-rendering: crispEdges;\n}\n.rui-chart__axis-label,\n.rui-chart__x-label {\n  fill: #94a3b8;\n  font-size: 11px;\n  font-family: var(--rui-font-sans);\n  font-variant-numeric: tabular-nums;\n}\n.rui-chart__x-label { fill: #64748b; }\n.rui-chart__series {\n  transition: opacity var(--rui-dur-micro) var(--rui-ease);\n}\n.rui-chart.is-hovering .rui-chart__series:not(.is-active) { opacity: 0.2; }\n.rui-chart__area {\n  pointer-events: none;\n  transition: opacity var(--rui-dur-micro) var(--rui-ease);\n}\n.rui-chart__line {\n  fill: none;\n  stroke-width: 2.4;\n  stroke-linecap: round;\n  stroke-linejoin: round;\n  transition: stroke-width var(--rui-dur-micro) var(--rui-ease);\n}\n.rui-chart__series:hover .rui-chart__line { stroke-width: 2.9; }\n.rui-chart__point {\n  fill: #ffffff;\n  stroke-width: 2;\n  transform-box: fill-box;\n  transform-origin: center;\n  transition: transform var(--rui-dur-micro) var(--rui-ease);\n}\n.rui-chart__series:hover .rui-chart__point { transform: scale(1.25); }\n.rui-chart__bar {\n  transition: opacity var(--rui-dur-micro) var(--rui-ease);\n}\n.rui-chart__track {\n  fill: none;\n  stroke: #f1f5f9;\n}\n.rui-chart__slice {\n  cursor: default;\n  transition: opacity var(--rui-dur-micro) var(--rui-ease),\n              stroke-width var(--rui-dur-micro) var(--rui-ease);\n}\n.rui-chart__slice.is-active { stroke-width: 3.5; }\n.rui-chart.is-hovering .rui-chart__slice:not(.is-active) { opacity: 0.22; }\n.rui-chart__donut-value {\n  fill: var(--rui-text-primary);\n  font-size: 15px;\n  font-weight: 700;\n  letter-spacing: -0.02em;\n  font-family: var(--rui-font-sans);\n  font-variant-numeric: tabular-nums;\n  transition: fill var(--rui-dur-micro) var(--rui-ease);\n}\n.rui-chart__donut-label {\n  fill: #64748b;\n  font-size: 10.5px;\n  font-weight: 500;\n  font-family: var(--rui-font-sans);\n  transition: fill var(--rui-dur-micro) var(--rui-ease);\n}\n.rui-chart__empty {\n  width: 100%;\n  padding: 32px 16px;\n  border-radius: 12px;\n  border: 1px dashed #cbd5e1;\n  background: #f8fafc;\n  text-align: center;\n  color: #64748b;\n  font-size: 13px;\n}\n';

  // ../richuff-ui/src/icons/lucideRegistry.ts
  var FA_TO_LUCIDE = {
    "fa-arrow-down-1-9": "arrow-down-0-1",
    "fa-arrow-up": "arrow-up",
    "fa-arrows-down-to-line": "arrow-down-to-line",
    "fa-arrows-rotate": "refresh-cw",
    "fa-ban": "ban",
    "fa-bolt": "zap",
    "fa-bolt-lightning": "zap",
    "fa-book-bookmark": "book-marked",
    "fa-box-archive": "archive",
    "fa-brain": "brain",
    "fa-calendar-xmark": "calendar-x",
    "fa-cat": "cat",
    "fa-chart-pie": "pie-chart",
    "fa-check": "check",
    "fa-chevron-down": "chevron-down",
    "fa-circle-arrow-up": "circle-arrow-up",
    "fa-circle-check": "circle-check",
    "fa-circle-exclamation": "circle-alert",
    "fa-circle-info": "info",
    "fa-circle-notch": "loader-circle",
    "fa-circle-xmark": "circle-x",
    "fa-clock": "clock",
    "fa-cloud-arrow-down": "cloud-download",
    "fa-cloud-arrow-up": "cloud-upload",
    "fa-code": "code-2",
    "fa-coins": "coins",
    "fa-comment-dots": "message-circle-more",
    "fa-comments": "messages-square",
    "fa-comments-dollar": "message-square-text",
    "fa-crown": "crown",
    "fa-cube": "box",
    "fa-cubes-stacked": "layers",
    "fa-database": "database",
    "fa-download": "download",
    "fa-file-export": "file-up",
    "fa-fire-extinguisher": "flame",
    "fa-floppy-disk": "save",
    "fa-gauge-high": "layout-dashboard",
    "fa-gear": "settings",
    "fa-hard-drive": "hard-drive",
    "fa-hourglass-half": "hourglass",
    "fa-id-card": "id-card",
    "fa-inbox": "inbox",
    "fa-key": "key-round",
    "fa-layer-group": "layers",
    "fa-link": "link",
    "fa-list-check": "list-checks",
    "fa-magnifying-glass": "search",
    "fa-magnifying-glass-plus": "zoom-in",
    "fa-memory": "memory-stick",
    "fa-message-dots": "message-square-more",
    "fa-microchip": "cpu",
    "fa-network-wired": "network",
    "fa-pen": "pencil",
    "fa-pen-nib": "pen-tool",
    "fa-pen-to-square": "square-pen",
    "fa-people-group": "users",
    "fa-play": "play",
    "fa-plus": "plus",
    "fa-puzzle-piece": "puzzle",
    "fa-robot": "bot",
    "fa-rotate": "refresh-cw",
    "fa-rotate-left": "rotate-ccw",
    "fa-rotate-right": "rotate-cw",
    "fa-route": "route",
    "fa-satellite-dish": "radio",
    "fa-screwdriver-wrench": "wrench",
    "fa-server": "server",
    "fa-shield-check": "shield-check",
    "fa-shield-halved": "shield",
    "fa-shield-heart": "shield-alert",
    "fa-sliders": "sliders-horizontal",
    "fa-snowflake": "snowflake",
    "fa-spinner": "loader-circle",
    "fa-square": "square",
    "fa-square-check": "square-check",
    "fa-star": "star",
    "fa-stopwatch": "timer",
    "fa-table": "table",
    "fa-table-list": "table-2",
    "fa-terminal": "terminal",
    "fa-toggle-off": "toggle-left",
    "fa-toggle-on": "toggle-right",
    "fa-trash-can": "trash-2",
    "fa-triangle-exclamation": "triangle-alert",
    "fa-user": "user",
    "fa-user-plus": "user-plus",
    "fa-user-slash": "user-x",
    "fa-users": "users",
    "fa-users-gear": "user-cog",
    "fa-volume-high": "volume-2",
    "fa-wand-magic-sparkles": "sparkles",
    "fa-wrench": "wrench",
    "fa-xmark": "x"
  };
  var LUCIDE_ICONS = {
    "activity": [["path", { "d": "M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2" }]],
    "archive": [["rect", { "width": "20", "height": "5", "x": "2", "y": "3", "rx": "1" }], ["path", { "d": "M4 8v11a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8" }], ["path", { "d": "M10 12h4" }]],
    "arrow-down-0-1": [["path", { "d": "m3 16 4 4 4-4" }], ["path", { "d": "M7 20V4" }], ["rect", { "x": "15", "y": "4", "width": "4", "height": "6", "ry": "2" }], ["path", { "d": "M17 20v-6h-2" }], ["path", { "d": "M15 20h4" }]],
    "arrow-down-to-line": [["path", { "d": "M12 17V3" }], ["path", { "d": "m6 11 6 6 6-6" }], ["path", { "d": "M19 21H5" }]],
    "arrow-up": [["path", { "d": "m5 12 7-7 7 7" }], ["path", { "d": "M12 19V5" }]],
    "ban": [["path", { "d": "M4.929 4.929 19.07 19.071" }], ["circle", { "cx": "12", "cy": "12", "r": "10" }]],
    "book-marked": [["path", { "d": "M10 2v8l3-3 3 3V2" }], ["path", { "d": "M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H19a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6.5a1 1 0 0 1 0-5H20" }]],
    "bot": [["path", { "d": "M12 8V4H8" }], ["rect", { "width": "16", "height": "12", "x": "4", "y": "8", "rx": "2" }], ["path", { "d": "M2 14h2" }], ["path", { "d": "M20 14h2" }], ["path", { "d": "M15 13v2" }], ["path", { "d": "M9 13v2" }]],
    "box": [["path", { "d": "M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z" }], ["path", { "d": "m3.3 7 8.7 5 8.7-5" }], ["path", { "d": "M12 22V12" }]],
    "brain": [["path", { "d": "M12 18V5" }], ["path", { "d": "M15 13a4.17 4.17 0 0 1-3-4 4.17 4.17 0 0 1-3 4" }], ["path", { "d": "M17.598 6.5A3 3 0 1 0 12 5a3 3 0 1 0-5.598 1.5" }], ["path", { "d": "M17.997 5.125a4 4 0 0 1 2.526 5.77" }], ["path", { "d": "M18 18a4 4 0 0 0 2-7.464" }], ["path", { "d": "M19.967 17.483A4 4 0 1 1 12 18a4 4 0 1 1-7.967-.517" }], ["path", { "d": "M6 18a4 4 0 0 1-2-7.464" }], ["path", { "d": "M6.003 5.125a4 4 0 0 0-2.526 5.77" }]],
    "calendar-x": [["path", { "d": "M8 2v4" }], ["path", { "d": "M16 2v4" }], ["rect", { "width": "18", "height": "18", "x": "3", "y": "4", "rx": "2" }], ["path", { "d": "M3 10h18" }], ["path", { "d": "m14 14-4 4" }], ["path", { "d": "m10 14 4 4" }]],
    "cat": [["path", { "d": "M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9.04 9.04 0 0 1 12 5Z" }], ["path", { "d": "M8 14v.5" }], ["path", { "d": "M16 14v.5" }], ["path", { "d": "M11.25 16.25h1.5L12 17l-.75-.75Z" }]],
    "check": [["path", { "d": "M20 6 9 17l-5-5" }]],
    "chevron-down": [["path", { "d": "m6 9 6 6 6-6" }]],
    "chevron-left": [["path", { "d": "m15 18-6-6 6-6" }]],
    "chevron-right": [["path", { "d": "m9 18 6-6-6-6" }]],
    "chevron-up": [["path", { "d": "m18 15-6-6-6 6" }]],
    "circle-alert": [["circle", { "cx": "12", "cy": "12", "r": "10" }], ["line", { "x1": "12", "x2": "12", "y1": "8", "y2": "12" }], ["line", { "x1": "12", "x2": "12.01", "y1": "16", "y2": "16" }]],
    "circle-arrow-up": [["circle", { "cx": "12", "cy": "12", "r": "10" }], ["path", { "d": "m16 12-4-4-4 4" }], ["path", { "d": "M12 16V8" }]],
    "circle-check": [["circle", { "cx": "12", "cy": "12", "r": "10" }], ["path", { "d": "m9 12 2 2 4-4" }]],
    "circle-x": [["circle", { "cx": "12", "cy": "12", "r": "10" }], ["path", { "d": "m15 9-6 6" }], ["path", { "d": "m9 9 6 6" }]],
    "clock": [["path", { "d": "M12 6v6l4 2" }], ["circle", { "cx": "12", "cy": "12", "r": "10" }]],
    "cloud-download": [["path", { "d": "M12 13v8l-4-4" }], ["path", { "d": "m12 21 4-4" }], ["path", { "d": "M4.393 15.269A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.436 8.284" }]],
    "cloud-upload": [["path", { "d": "M12 13v8" }], ["path", { "d": "M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242" }], ["path", { "d": "m8 17 4-4 4 4" }]],
    "code-2": [["path", { "d": "m18 16 4-4-4-4" }], ["path", { "d": "m6 8-4 4 4 4" }], ["path", { "d": "m14.5 4-5 16" }]],
    "coins": [["circle", { "cx": "8", "cy": "8", "r": "6" }], ["path", { "d": "M18.09 10.37A6 6 0 1 1 10.34 18" }], ["path", { "d": "M7 6h1v4" }], ["path", { "d": "m16.71 13.88.7.71-2.82 2.82" }]],
    "command": [["path", { "d": "M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" }]],
    "cpu": [["path", { "d": "M12 20v2" }], ["path", { "d": "M12 2v2" }], ["path", { "d": "M17 20v2" }], ["path", { "d": "M17 2v2" }], ["path", { "d": "M2 12h2" }], ["path", { "d": "M2 17h2" }], ["path", { "d": "M2 7h2" }], ["path", { "d": "M20 12h2" }], ["path", { "d": "M20 17h2" }], ["path", { "d": "M20 7h2" }], ["path", { "d": "M7 20v2" }], ["path", { "d": "M7 2v2" }], ["rect", { "x": "4", "y": "4", "width": "16", "height": "16", "rx": "2" }], ["rect", { "x": "8", "y": "8", "width": "8", "height": "8", "rx": "1" }]],
    "crown": [["path", { "d": "M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z" }], ["path", { "d": "M5 21h14" }]],
    "database": [["ellipse", { "cx": "12", "cy": "5", "rx": "9", "ry": "3" }], ["path", { "d": "M3 5V19A9 3 0 0 0 21 19V5" }], ["path", { "d": "M3 12A9 3 0 0 0 21 12" }]],
    "download": [["path", { "d": "M12 15V3" }], ["path", { "d": "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" }], ["path", { "d": "m7 10 5 5 5-5" }]],
    "external-link": [["path", { "d": "M15 3h6v6" }], ["path", { "d": "M10 14 21 3" }], ["path", { "d": "M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" }]],
    "file-up": [["path", { "d": "M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" }], ["path", { "d": "M14 2v4a2 2 0 0 0 2 2h4" }], ["path", { "d": "M12 12v6" }], ["path", { "d": "m15 15-3-3-3 3" }]],
    "flame": [["path", { "d": "M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4" }]],
    "hard-drive": [["line", { "x1": "22", "x2": "2", "y1": "12", "y2": "12" }], ["path", { "d": "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" }], ["line", { "x1": "6", "x2": "6.01", "y1": "16", "y2": "16" }], ["line", { "x1": "10", "x2": "10.01", "y1": "16", "y2": "16" }]],
    "hourglass": [["path", { "d": "M5 22h14" }], ["path", { "d": "M5 2h14" }], ["path", { "d": "M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" }], ["path", { "d": "M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" }]],
    "id-card": [["path", { "d": "M16 10h2" }], ["path", { "d": "M16 14h2" }], ["path", { "d": "M6.17 15a3 3 0 0 1 5.66 0" }], ["circle", { "cx": "9", "cy": "11", "r": "2" }], ["rect", { "x": "2", "y": "5", "width": "20", "height": "14", "rx": "2" }]],
    "inbox": [["polyline", { "points": "22 12 16 12 14 15 10 15 8 12 2 12" }], ["path", { "d": "M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" }]],
    "info": [["circle", { "cx": "12", "cy": "12", "r": "10" }], ["path", { "d": "M12 16v-4" }], ["path", { "d": "M12 8h.01" }]],
    "key-round": [["path", { "d": "M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" }], ["circle", { "cx": "16.5", "cy": "7.5", "r": ".5", "fill": "currentColor" }]],
    "layers": [["path", { "d": "M12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83z" }], ["path", { "d": "M2 12a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 12" }], ["path", { "d": "M2 17a1 1 0 0 0 .58.91l8.6 3.91a2 2 0 0 0 1.65 0l8.58-3.9A1 1 0 0 0 22 17" }]],
    "layout-dashboard": [["rect", { "width": "7", "height": "9", "x": "3", "y": "3", "rx": "1" }], ["rect", { "width": "7", "height": "5", "x": "14", "y": "3", "rx": "1" }], ["rect", { "width": "7", "height": "9", "x": "14", "y": "12", "rx": "1" }], ["rect", { "width": "7", "height": "5", "x": "3", "y": "16", "rx": "1" }]],
    "layout-grid": [["rect", { "width": "7", "height": "7", "x": "3", "y": "3", "rx": "1" }], ["rect", { "width": "7", "height": "7", "x": "14", "y": "3", "rx": "1" }], ["rect", { "width": "7", "height": "7", "x": "14", "y": "14", "rx": "1" }], ["rect", { "width": "7", "height": "7", "x": "3", "y": "14", "rx": "1" }]],
    "link": [["path", { "d": "M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" }], ["path", { "d": "M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" }]],
    "list-checks": [["path", { "d": "M13 5h8" }], ["path", { "d": "M13 12h8" }], ["path", { "d": "M13 19h8" }], ["path", { "d": "m3 17 2 2 4-4" }], ["path", { "d": "m3 7 2 2 4-4" }]],
    "loader-circle": [["path", { "d": "M21 12a9 9 0 1 1-6.219-8.56" }]],
    "memory-stick": [["path", { "d": "M6 19v-3" }], ["path", { "d": "M10 19v-3" }], ["path", { "d": "M14 19v-3" }], ["path", { "d": "M18 19v-3" }], ["path", { "d": "M8 11V9" }], ["path", { "d": "M16 11V9" }], ["path", { "d": "M12 11V9" }], ["path", { "d": "M2 15h20" }], ["path", { "d": "M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v1.1a2 2 0 0 0 0 3.837V17a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-5.1a2 2 0 0 0 0-3.837Z" }]],
    "menu": [["path", { "d": "M4 5h16" }], ["path", { "d": "M4 12h16" }], ["path", { "d": "M4 19h16" }]],
    "message-circle-more": [["path", { "d": "M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719" }], ["path", { "d": "M8 12h.01" }], ["path", { "d": "M12 12h.01" }], ["path", { "d": "M16 12h.01" }]],
    "message-square-more": [["path", { "d": "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" }], ["path", { "d": "M12 11h.01" }], ["path", { "d": "M16 11h.01" }], ["path", { "d": "M8 11h.01" }]],
    "message-square-text": [["path", { "d": "M22 17a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 21.286V5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2z" }], ["path", { "d": "M7 11h10" }], ["path", { "d": "M7 15h6" }], ["path", { "d": "M7 7h8" }]],
    "messages-square": [["path", { "d": "M16 10a2 2 0 0 1-2 2H6.828a2 2 0 0 0-1.414.586l-2.202 2.202A.71.71 0 0 1 2 14.286V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z" }], ["path", { "d": "M20 9a2 2 0 0 1 2 2v10.286a.71.71 0 0 1-1.212.502l-2.202-2.202A2 2 0 0 0 17.172 19H10a2 2 0 0 1-2-2v-1" }]],
    "minus": [["path", { "d": "M5 12h14" }]],
    "more-horizontal": [["circle", { "cx": "12", "cy": "12", "r": "1" }], ["circle", { "cx": "19", "cy": "12", "r": "1" }], ["circle", { "cx": "5", "cy": "12", "r": "1" }]],
    "network": [["rect", { "x": "16", "y": "16", "width": "6", "height": "6", "rx": "1" }], ["rect", { "x": "2", "y": "16", "width": "6", "height": "6", "rx": "1" }], ["rect", { "x": "9", "y": "2", "width": "6", "height": "6", "rx": "1" }], ["path", { "d": "M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3" }], ["path", { "d": "M12 12V8" }]],
    "panel-left-close": [["rect", { "width": "18", "height": "18", "x": "3", "y": "3", "rx": "2" }], ["path", { "d": "M9 3v18" }], ["path", { "d": "m16 15-3-3 3-3" }]],
    "panel-left-open": [["rect", { "width": "18", "height": "18", "x": "3", "y": "3", "rx": "2" }], ["path", { "d": "M9 3v18" }], ["path", { "d": "m14 9 3 3-3 3" }]],
    "pen-tool": [["path", { "d": "M15.707 21.293a1 1 0 0 1-1.414 0l-1.586-1.586a1 1 0 0 1 0-1.414l5.586-5.586a1 1 0 0 1 1.414 0l1.586 1.586a1 1 0 0 1 0 1.414z" }], ["path", { "d": "m18 13-1.375-6.874a1 1 0 0 0-.746-.776L3.235 2.028a1 1 0 0 0-1.207 1.207L5.35 15.879a1 1 0 0 0 .776.746L13 18" }], ["path", { "d": "m2.3 2.3 7.286 7.286" }], ["circle", { "cx": "11", "cy": "11", "r": "2" }]],
    "pencil": [["path", { "d": "M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z" }], ["path", { "d": "m15 5 4 4" }]],
    "pie-chart": [["path", { "d": "M21 12c.552 0 1.005-.449.95-.998a10 10 0 0 0-8.953-8.951c-.55-.055-.998.398-.998.95v8a1 1 0 0 0 1 1z" }], ["path", { "d": "M21.21 15.89A10 10 0 1 1 8 2.83" }]],
    "play": [["path", { "d": "M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z" }]],
    "plus": [["path", { "d": "M5 12h14" }], ["path", { "d": "M12 5v14" }]],
    "puzzle": [["path", { "d": "M15.39 4.39a1 1 0 0 0 1.68-.474 2.5 2.5 0 1 1 3.014 3.015 1 1 0 0 0-.474 1.68l1.683 1.682a2.414 2.414 0 0 1 0 3.414L19.61 15.39a1 1 0 0 1-1.68-.474 2.5 2.5 0 1 0-3.014 3.015 1 1 0 0 1 .474 1.68l-1.683 1.682a2.414 2.414 0 0 1-3.414 0L8.61 19.61a1 1 0 0 0-1.68.474 2.5 2.5 0 1 1-3.014-3.015 1 1 0 0 0 .474-1.68l-1.683-1.682a2.414 2.414 0 0 1 0-3.414L4.39 8.61a1 1 0 0 1 1.68.474 2.5 2.5 0 1 0 3.014-3.015 1 1 0 0 1-.474-1.68l1.683-1.682a2.414 2.414 0 0 1 3.414 0z" }]],
    "radio": [["path", { "d": "M16.247 7.761a6 6 0 0 1 0 8.478" }], ["path", { "d": "M19.075 4.933a10 10 0 0 1 0 14.134" }], ["path", { "d": "M4.925 19.067a10 10 0 0 1 0-14.134" }], ["path", { "d": "M7.753 16.239a6 6 0 0 1 0-8.478" }], ["circle", { "cx": "12", "cy": "12", "r": "2" }]],
    "refresh-cw": [["path", { "d": "M3 12a9 9 0 0 1 9-9 9.75 9.75 0 0 1 6.74 2.74L21 8" }], ["path", { "d": "M21 3v5h-5" }], ["path", { "d": "M21 12a9 9 0 0 1-9 9 9.75 9.75 0 0 1-6.74-2.74L3 16" }], ["path", { "d": "M8 16H3v5" }]],
    "rotate-ccw": [["path", { "d": "M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" }], ["path", { "d": "M3 3v5h5" }]],
    "rotate-cw": [["path", { "d": "M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" }], ["path", { "d": "M21 3v5h-5" }]],
    "route": [["circle", { "cx": "6", "cy": "19", "r": "3" }], ["path", { "d": "M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15" }], ["circle", { "cx": "18", "cy": "5", "r": "3" }]],
    "save": [["path", { "d": "M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" }], ["path", { "d": "M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7" }], ["path", { "d": "M7 3v4a1 1 0 0 0 1 1h7" }]],
    "search": [["path", { "d": "m21 21-4.34-4.34" }], ["circle", { "cx": "11", "cy": "11", "r": "8" }]],
    "server": [["rect", { "width": "20", "height": "8", "x": "2", "y": "2", "rx": "2", "ry": "2" }], ["rect", { "width": "20", "height": "8", "x": "2", "y": "14", "rx": "2", "ry": "2" }], ["line", { "x1": "6", "x2": "6.01", "y1": "6", "y2": "6" }], ["line", { "x1": "6", "x2": "6.01", "y1": "18", "y2": "18" }]],
    "settings": [["path", { "d": "M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915" }], ["circle", { "cx": "12", "cy": "12", "r": "3" }]],
    "shield": [["path", { "d": "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }]],
    "shield-alert": [["path", { "d": "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }], ["path", { "d": "M12 8v4" }], ["path", { "d": "M12 16h.01" }]],
    "shield-check": [["path", { "d": "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z" }], ["path", { "d": "m9 12 2 2 4-4" }]],
    "sliders-horizontal": [["path", { "d": "M10 5H3" }], ["path", { "d": "M12 19H3" }], ["path", { "d": "M14 3v4" }], ["path", { "d": "M16 17v4" }], ["path", { "d": "M21 12h-9" }], ["path", { "d": "M21 19h-5" }], ["path", { "d": "M21 5h-7" }], ["path", { "d": "M8 10v4" }], ["path", { "d": "M8 12H3" }]],
    "snowflake": [["path", { "d": "m10 20-1.25-2.5L6 18" }], ["path", { "d": "M10 4 8.75 6.5 6 6" }], ["path", { "d": "m14 20 1.25-2.5L18 18" }], ["path", { "d": "m14 4 1.25 2.5L18 6" }], ["path", { "d": "m17 21-3-6h-4" }], ["path", { "d": "m17 3-3 6 1.5 3" }], ["path", { "d": "M2 12h6.5L10 9" }], ["path", { "d": "m20 10-1.5 2 1.5 2" }], ["path", { "d": "M22 12h-6.5L14 15" }], ["path", { "d": "m4 10 1.5 2L4 14" }], ["path", { "d": "m7 21 3-6-1.5-3" }], ["path", { "d": "m7 3 3 6h4" }]],
    "sparkles": [["path", { "d": "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" }], ["path", { "d": "M20 2v4" }], ["path", { "d": "M22 4h-4" }], ["circle", { "cx": "4", "cy": "20", "r": "2" }]],
    "square": [["rect", { "width": "18", "height": "18", "x": "3", "y": "3", "rx": "2" }]],
    "square-check": [["rect", { "width": "18", "height": "18", "x": "3", "y": "3", "rx": "2" }], ["path", { "d": "m9 12 2 2 4-4" }]],
    "square-pen": [["path", { "d": "M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" }], ["path", { "d": "M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z" }]],
    "star": [["path", { "d": "M11.525 2.295a.53.53 0 0 1 .95 0l2.31 4.679a2.123 2.123 0 0 0 1.595 1.16l5.166.756a.53.53 0 0 1 .294.904l-3.736 3.638a2.123 2.123 0 0 0-.611 1.878l.882 5.14a.53.53 0 0 1-.771.56l-4.618-2.428a2.122 2.122 0 0 0-1.973 0L6.396 21.01a.53.53 0 0 1-.77-.56l.881-5.139a2.122 2.122 0 0 0-.611-1.879L2.16 9.795a.53.53 0 0 1 .294-.906l5.165-.755a2.122 2.122 0 0 0 1.597-1.16z" }]],
    "table": [["path", { "d": "M12 3v18" }], ["rect", { "width": "18", "height": "18", "x": "3", "y": "3", "rx": "2" }], ["path", { "d": "M3 9h18" }], ["path", { "d": "M3 15h18" }]],
    "table-2": [["path", { "d": "M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18" }]],
    "terminal": [["path", { "d": "M12 19h8" }], ["path", { "d": "m4 17 6-6-6-6" }]],
    "timer": [["line", { "x1": "10", "x2": "14", "y1": "2", "y2": "2" }], ["line", { "x1": "12", "x2": "15", "y1": "14", "y2": "11" }], ["circle", { "cx": "12", "cy": "14", "r": "8" }]],
    "toggle-left": [["circle", { "cx": "9", "cy": "12", "r": "3" }], ["rect", { "width": "20", "height": "14", "x": "2", "y": "5", "rx": "7" }]],
    "toggle-right": [["circle", { "cx": "15", "cy": "12", "r": "3" }], ["rect", { "width": "20", "height": "14", "x": "2", "y": "5", "rx": "7" }]],
    "trash-2": [["path", { "d": "M10 11v6" }], ["path", { "d": "M14 11v6" }], ["path", { "d": "M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" }], ["path", { "d": "M3 6h18" }], ["path", { "d": "M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" }]],
    "triangle-alert": [["path", { "d": "m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" }], ["path", { "d": "M12 9v4" }], ["path", { "d": "M12 17h.01" }]],
    "user": [["path", { "d": "M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" }], ["circle", { "cx": "12", "cy": "7", "r": "4" }]],
    "user-cog": [["path", { "d": "M10 15H6a4 4 0 0 0-4 4v2" }], ["path", { "d": "m14.305 16.53.923-.382" }], ["path", { "d": "m15.228 13.852-.923-.383" }], ["path", { "d": "m16.852 12.228-.383-.923" }], ["path", { "d": "m16.852 17.772-.383.924" }], ["path", { "d": "m19.148 12.228.383-.923" }], ["path", { "d": "m19.53 18.696-.382-.924" }], ["path", { "d": "m20.772 13.852.924-.383" }], ["path", { "d": "m20.772 16.148.924.383" }], ["circle", { "cx": "18", "cy": "15", "r": "3" }], ["circle", { "cx": "9", "cy": "7", "r": "4" }]],
    "user-plus": [["path", { "d": "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }], ["circle", { "cx": "9", "cy": "7", "r": "4" }], ["line", { "x1": "19", "x2": "19", "y1": "8", "y2": "14" }], ["line", { "x1": "22", "x2": "16", "y1": "11", "y2": "11" }]],
    "user-x": [["path", { "d": "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }], ["circle", { "cx": "9", "cy": "7", "r": "4" }], ["line", { "x1": "17", "x2": "22", "y1": "8", "y2": "13" }], ["line", { "x1": "22", "x2": "17", "y1": "8", "y2": "13" }]],
    "users": [["path", { "d": "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" }], ["path", { "d": "M16 3.128a4 4 0 0 1 0 7.744" }], ["path", { "d": "M22 21v-2a4 4 0 0 0-3-3.87" }], ["circle", { "cx": "9", "cy": "7", "r": "4" }]],
    "volume-2": [["path", { "d": "M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" }], ["path", { "d": "M16 9a5 5 0 0 1 0 6" }], ["path", { "d": "M19.364 18.364a9 9 0 0 0 0-12.728" }]],
    "wrench": [["path", { "d": "M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.106-3.105c.32-.322.863-.22.983.218a6 6 0 0 1-8.259 7.057l-7.91 7.91a1 1 0 0 1-2.999-3l7.91-7.91a6 6 0 0 1 7.057-8.259c.438.12.54.662.219.984z" }]],
    "x": [["path", { "d": "M18 6 6 18" }], ["path", { "d": "m6 6 12 12" }]],
    "zap": [["path", { "d": "M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z" }]],
    "zoom-in": [["circle", { "cx": "11", "cy": "11", "r": "8" }], ["line", { "x1": "21", "x2": "16.65", "y1": "21", "y2": "16.65" }], ["line", { "x1": "11", "x2": "11", "y1": "8", "y2": "14" }], ["line", { "x1": "8", "x2": "14", "y1": "11", "y2": "11" }]],
    "zoom-out": [["circle", { "cx": "11", "cy": "11", "r": "8" }], ["line", { "x1": "21", "x2": "16.65", "y1": "21", "y2": "16.65" }], ["line", { "x1": "8", "x2": "14", "y1": "11", "y2": "11" }]]
  };
  function resolveIconName(nameOrClass = "") {
    if (!nameOrClass) return "sparkles";
    const trimmed = nameOrClass.trim();
    if (trimmed in LUCIDE_ICONS) return trimmed;
    const tokens = trimmed.split(/\s+/);
    for (const tok of tokens) {
      if (tok.startsWith("lucide-")) {
        const candidate = tok.slice("lucide-".length);
        if (candidate in LUCIDE_ICONS) return candidate;
      }
      if (tok.startsWith("fa-")) {
        const mapped = FA_TO_LUCIDE[tok];
        if (mapped) return mapped;
        const bare = tok.slice(3);
        if (bare in LUCIDE_ICONS) return bare;
      }
    }
    return "sparkles";
  }

  // ../richuff-ui/src/core/dom.ts
  function cn(...parts) {
    return parts.filter((p) => Boolean(p)).join(" ");
  }
  function getZoom() {
    if (typeof document === "undefined" || typeof getComputedStyle === "undefined") return 1;
    const raw = getComputedStyle(document.documentElement).getPropertyValue("zoom");
    const z = parseFloat(raw);
    return Number.isFinite(z) && z > 0 ? z : 1;
  }
  function computePopperPosition(triggerEl, { minWidth = 210, fullWidth = false, maxPopperHeight = 240, gap = 6 } = {}) {
    const rect = triggerEl.getBoundingClientRect();
    const zoom = getZoom();
    const viewW = window.innerWidth / zoom;
    const viewH = window.innerHeight / zoom;
    const leftRaw = rect.left / zoom;
    const topRaw = rect.top / zoom;
    const bottomRaw = rect.bottom / zoom;
    const triggerWidth = rect.width / zoom;
    const width = Math.min(viewW - 16, Math.max(triggerWidth, fullWidth ? triggerWidth : minWidth));
    const spaceBelow = viewH - bottomRaw;
    const dropUp = spaceBelow < maxPopperHeight + gap && topRaw > spaceBelow;
    const left = Math.max(8, Math.min(leftRaw, viewW - width - 8));
    return {
      top: dropUp ? topRaw - gap : bottomRaw + gap,
      left,
      width,
      dropUp
    };
  }
  function normalizeSelectOptions(options = []) {
    return options.map((opt) => {
      if (typeof opt === "string" || typeof opt === "number") {
        return { value: String(opt), label: String(opt), disabled: false, group: null };
      }
      return {
        value: opt.value ?? "",
        label: opt.label ?? opt.value ?? "",
        disabled: Boolean(opt.disabled),
        group: opt.group ?? null
      };
    });
  }
  function createSvgElement(name, { className = "", size = "1.08em", strokeWidth = 1.75, title = "", spin = false } = {}) {
    const svgNS = "http://www.w3.org/2000/svg";
    const iconKey = resolveIconName(name);
    const nodes = LUCIDE_ICONS[iconKey] ?? [];
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("xmlns", svgNS);
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", String(size));
    svg.setAttribute("height", String(size));
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", String(strokeWidth));
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("class", cn("rui-icon", spin ? "rui-spin" : "", className));
    if (!title) {
      svg.setAttribute("aria-hidden", "true");
    } else {
      const titleEl = document.createElementNS(svgNS, "title");
      titleEl.textContent = title;
      svg.appendChild(titleEl);
    }
    for (const [tag, attrs] of nodes) {
      const child = document.createElementNS(svgNS, tag);
      for (const [k, v] of Object.entries(attrs)) {
        child.setAttribute(k, String(v));
      }
      svg.appendChild(child);
    }
    return svg;
  }

  // ../richuff-ui/src/core/tooltip.ts
  function initTooltip({
    root = typeof document !== "undefined" ? document : null,
    delay = 180,
    quickDelay = 40,
    selector = "[title], [data-tooltip]"
  } = {}) {
    if (!root || typeof document === "undefined") {
      return { destroy() {
      } };
    }
    const tip = document.createElement("div");
    tip.className = "rui-tooltip";
    tip.setAttribute("role", "tooltip");
    document.body.appendChild(tip);
    let activeTarget = null;
    let showTimer = null;
    const hideTip = () => {
      if (showTimer !== null) {
        clearTimeout(showTimer);
        showTimer = null;
      }
      activeTarget = null;
      tip.classList.remove("rui-tooltip-visible");
    };
    const positionAndShow = (el, text) => {
      if (!text || !document.contains(el)) return;
      tip.textContent = text;
      tip.classList.remove("rui-tooltip-bottom");
      tip.style.left = "0px";
      tip.style.top = "0px";
      const zoom = getZoom();
      const rect = el.getBoundingClientRect();
      const tipRect = tip.getBoundingClientRect();
      const vw = window.innerWidth / zoom;
      const vh = window.innerHeight / zoom;
      const gap = 8;
      let left = rect.left / zoom + rect.width / zoom / 2 - tipRect.width / zoom / 2;
      left = Math.max(10, Math.min(left, vw - tipRect.width / zoom - 10));
      let top = rect.top / zoom - tipRect.height / zoom - gap;
      let isBottom = false;
      if (top < 8) {
        top = rect.bottom / zoom + gap;
        isBottom = true;
        if (top + tipRect.height / zoom > vh - 8) {
          top = Math.max(8, vh - tipRect.height / zoom - 8);
        }
      }
      tip.style.left = `${Math.round(left)}px`;
      tip.style.top = `${Math.round(top)}px`;
      if (isBottom) tip.classList.add("rui-tooltip-bottom");
      tip.classList.add("rui-tooltip-visible");
    };
    const extractTooltip = (el) => {
      const rawTitle = el.getAttribute("title");
      if (rawTitle !== null) {
        const trimmed = rawTitle.trim();
        if (trimmed) {
          el.setAttribute("data-tooltip", trimmed);
        } else {
          el.removeAttribute("data-tooltip");
        }
        el.removeAttribute("title");
      }
      return (el.getAttribute("data-tooltip") ?? "").trim();
    };
    const onEnter = (e) => {
      const eventTarget = e.target;
      if (!(eventTarget instanceof Element)) {
        if (activeTarget) hideTip();
        return;
      }
      const target = eventTarget.closest(selector);
      if (!target) {
        if (activeTarget) hideTip();
        return;
      }
      const text = extractTooltip(target);
      if (!text) {
        hideTip();
        return;
      }
      if (activeTarget === target && tip.classList.contains("rui-tooltip-visible")) return;
      if (showTimer !== null) clearTimeout(showTimer);
      activeTarget = target;
      const wait = tip.classList.contains("rui-tooltip-visible") ? quickDelay : delay;
      showTimer = setTimeout(() => {
        if (activeTarget === target) positionAndShow(target, text);
      }, wait);
    };
    const onLeave = (e) => {
      if (!activeTarget) return;
      const mouseEvent = e;
      const related = mouseEvent.relatedTarget;
      if (related instanceof Node && activeTarget.contains(related)) return;
      hideTip();
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") hideTip();
    };
    root.addEventListener("mouseover", onEnter, true);
    root.addEventListener("mouseout", onLeave, true);
    root.addEventListener("mousedown", hideTip, true);
    root.addEventListener("scroll", hideTip, true);
    root.addEventListener("keydown", onKeyDown, true);
    return {
      destroy() {
        hideTip();
        root.removeEventListener("mouseover", onEnter, true);
        root.removeEventListener("mouseout", onLeave, true);
        root.removeEventListener("mousedown", hideTip, true);
        root.removeEventListener("scroll", hideTip, true);
        root.removeEventListener("keydown", onKeyDown, true);
        tip.remove();
      }
    };
  }

  // ../richuff-ui/src/core/toast.ts
  var containerEl = null;
  function ensureContainer() {
    if (typeof document === "undefined") return null;
    if (containerEl && document.body.contains(containerEl)) return containerEl;
    containerEl = document.createElement("div");
    containerEl.className = "rui-toast-container";
    containerEl.setAttribute("aria-live", "polite");
    document.body.appendChild(containerEl);
    return containerEl;
  }
  var ICON_BY_TYPE = {
    success: { name: "circle-check", color: "#10b981" },
    error: { name: "circle-alert", color: "#f43f5e" },
    warning: { name: "triangle-alert", color: "#f59e0b" },
    info: { name: "info", color: "#4f46e5" }
  };
  function show(message, typeOrOptions = "success") {
    const opts = typeof typeOrOptions === "string" ? { type: typeOrOptions } : typeOrOptions;
    const type = opts.type && opts.type in ICON_BY_TYPE ? opts.type : "info";
    const duration = opts.duration ?? 3200;
    const container = ensureContainer();
    if (!container) return () => {
    };
    const el = document.createElement("div");
    el.className = cn("rui-toast", `rui-toast--${type}`);
    el.setAttribute("role", "status");
    const bar = document.createElement("span");
    bar.className = "rui-toast__bar";
    el.appendChild(bar);
    const iconMeta = ICON_BY_TYPE[type];
    const icon = createSvgElement(iconMeta.name, { size: 16 });
    icon.style.color = iconMeta.color;
    el.appendChild(icon);
    const msgSpan = document.createElement("span");
    msgSpan.className = "rui-toast__msg";
    msgSpan.textContent = message;
    el.appendChild(msgSpan);
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "rui-btn rui-btn--ghost rui-btn--sm";
    closeBtn.style.padding = "4px";
    closeBtn.setAttribute("aria-label", "\u5173\u95ED\u901A\u77E5");
    closeBtn.appendChild(createSvgElement("x", { size: 14 }));
    el.appendChild(closeBtn);
    let timer = null;
    const dismiss = () => {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      el.remove();
    };
    closeBtn.addEventListener("click", dismiss);
    container.appendChild(el);
    if (duration > 0) {
      timer = setTimeout(dismiss, duration);
    }
    return dismiss;
  }
  var toast = {
    show,
    success: (msg, duration) => show(msg, { type: "success", duration }),
    error: (msg, duration) => show(msg, { type: "error", duration }),
    warning: (msg, duration) => show(msg, { type: "warning", duration }),
    info: (msg, duration) => show(msg, { type: "info", duration }),
    clear: () => {
      if (containerEl) {
        containerEl.innerHTML = "";
      }
    }
  };

  // ../richuff-ui/src/vanilla/components/Icon.ts
  function createIcon(name, options = {}) {
    return createSvgElement(name, options);
  }

  // ../richuff-ui/src/vanilla/components/Button.ts
  function createButton({
    label = "",
    variant = "primary",
    size = "md",
    icon = "",
    loading = false,
    disabled = false,
    tooltip = "",
    className = "",
    type = "button",
    onClick
  } = {}) {
    const btn = document.createElement("button");
    btn.type = type;
    btn.className = cn("rui-btn", `rui-btn--${variant}`, `rui-btn--${size}`, className);
    btn.disabled = Boolean(disabled || loading);
    if (tooltip) btn.setAttribute("data-tooltip", tooltip);
    let currentLabel = label;
    let currentLoading = loading;
    const renderInner = (isLoading, text, iconName) => {
      btn.innerHTML = "";
      if (isLoading) {
        btn.appendChild(createSvgElement("loader-circle", { spin: true, size: 14 }));
      } else if (iconName) {
        btn.appendChild(createSvgElement(iconName, { size: 14 }));
      }
      if (text) {
        const span = document.createElement("span");
        span.textContent = text;
        btn.appendChild(span);
      }
    };
    renderInner(currentLoading, currentLabel, icon);
    if (onClick) btn.addEventListener("click", onClick);
    return {
      el: btn,
      setLoading(nextLoading, nextLabel = currentLabel) {
        currentLoading = nextLoading;
        currentLabel = nextLabel;
        btn.disabled = Boolean(disabled || nextLoading);
        renderInner(nextLoading, nextLabel, icon);
      },
      setLabel(nextLabel) {
        currentLabel = nextLabel;
        renderInner(currentLoading, nextLabel, icon);
      },
      destroy() {
        if (onClick) btn.removeEventListener("click", onClick);
        btn.remove();
      }
    };
  }

  // ../richuff-ui/src/vanilla/components/Card.ts
  function createCard({
    title = "",
    headerExtra = null,
    content = null,
    variant = "default",
    interactive = false,
    className = ""
  } = {}) {
    const card = document.createElement("div");
    const variantClass = variant === "soft" ? "rui-card--soft" : variant === "recessed" ? "rui-card--recessed" : "";
    card.className = cn("rui-card", variantClass, interactive ? "rui-card--interactive" : "", className);
    if (title || headerExtra) {
      const header = document.createElement("div");
      header.className = "rui-card__header";
      if (title) {
        const h = document.createElement("h3");
        h.className = "rui-card__title";
        h.textContent = title;
        header.appendChild(h);
      }
      if (headerExtra) header.appendChild(headerExtra);
      card.appendChild(header);
    }
    const body = document.createElement("div");
    body.className = "rui-card__body";
    if (typeof content === "string") {
      body.textContent = content;
    } else if (content) {
      body.appendChild(content);
    }
    card.appendChild(body);
    return {
      el: card,
      bodyEl: body,
      destroy: () => card.remove()
    };
  }

  // ../richuff-ui/src/vanilla/components/Badge.ts
  function createBadge({
    label = "",
    variant = "neutral",
    dotStatus = "",
    className = ""
  } = {}) {
    const badge = document.createElement("span");
    badge.className = cn("rui-badge", `rui-badge--${variant}`, className);
    if (dotStatus) {
      const dot = document.createElement("span");
      dot.className = cn("rui-status-dot", `rui-status-dot--${dotStatus}`);
      badge.appendChild(dot);
    }
    const txt = document.createElement("span");
    txt.textContent = label;
    badge.appendChild(txt);
    return {
      el: badge,
      setLabel: (next) => {
        txt.textContent = next;
      },
      destroy: () => badge.remove()
    };
  }

  // ../richuff-ui/src/core/tableSort.ts
  function isColumnSortable(col) {
    if (col.sortable === false) return false;
    return Boolean(
      col.sortable === true || typeof col.sortValue === "function" || typeof col.sortBy === "string" || Array.isArray(col.sortBy)
    );
  }
  function getCellSortValue(col, row, idx) {
    if (typeof col.sortValue === "function") return col.sortValue(row, idx);
    if (Array.isArray(col.sortBy)) {
      for (const k of col.sortBy) {
        const v = row[k];
        if (v != null && v !== "") return v;
      }
      return void 0;
    }
    if (typeof col.sortBy === "string") return row[col.sortBy];
    return row[col.key];
  }
  function isEmptySortValue(v) {
    return v == null || v === "" || typeof v === "number" && Number.isNaN(v);
  }
  function compareSortValues(a, b) {
    const na = typeof a === "number" ? a : Number(a);
    const nb = typeof b === "number" ? b : Number(b);
    if (!Number.isNaN(na) && !Number.isNaN(nb) && String(a).trim() !== "" && String(b).trim() !== "") {
      return na - nb;
    }
    return String(a).localeCompare(String(b), "zh-Hans-CN", { numeric: true, sensitivity: "base" });
  }
  function sortTableRows(rows, columns, sort) {
    if (!rows.length || !sort || !sort.key || !sort.dir) return rows;
    const col = columns.find((c) => c.key === sort.key);
    if (!col || !isColumnSortable(col)) return rows;
    const sign = sort.dir === "desc" ? -1 : 1;
    return rows.map((row, idx) => ({ row, idx, v: getCellSortValue(col, row, idx) })).sort((x, y) => {
      const xe = isEmptySortValue(x.v);
      const ye = isEmptySortValue(y.v);
      if (xe && ye) return x.idx - y.idx;
      if (xe) return 1;
      if (ye) return -1;
      const c = compareSortValues(x.v, y.v);
      return c === 0 ? x.idx - y.idx : c * sign;
    }).map((x) => x.row);
  }
  function cycleSortState(current, key) {
    if (!current || current.key !== key || !current.dir) return { key, dir: "asc" };
    if (current.dir === "asc") return { key, dir: "desc" };
    return { key: "", dir: "" };
  }

  // ../richuff-ui/src/vanilla/components/Table.ts
  var SVG_NS = "http://www.w3.org/2000/svg";
  function createSortIcon(dir) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 10 14");
    svg.setAttribute("width", "7");
    svg.setAttribute("height", "10");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.6");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    const up = document.createElementNS(SVG_NS, "path");
    up.setAttribute("class", "th-sort__up");
    up.setAttribute("d", "M2 5.5 5 2.5l3 3");
    const down = document.createElementNS(SVG_NS, "path");
    down.setAttribute("class", "th-sort__down");
    down.setAttribute("d", "M2 8.5 5 11.5l3-3");
    svg.appendChild(up);
    svg.appendChild(down);
    const wrap = svg;
    if (dir) wrap.dataset.dir = dir;
    return wrap;
  }
  function createTable({
    columns,
    data,
    striped = false,
    emptyText = "\u6682\u65E0\u6570\u636E",
    className = "",
    defaultSort = null,
    sortState,
    onSortChange
  }) {
    let currentData = data;
    let currentSort = sortState !== void 0 ? sortState ?? { key: "", dir: "" } : defaultSort ?? { key: "", dir: "" };
    const wrap = document.createElement("div");
    wrap.className = cn("rui-table-wrap", className);
    const table = document.createElement("table");
    table.className = cn("rui-table", striped ? "rui-table--striped" : "");
    const thead = document.createElement("thead");
    const tbody = document.createElement("tbody");
    table.appendChild(thead);
    table.appendChild(tbody);
    wrap.appendChild(table);
    const renderHead = () => {
      thead.innerHTML = "";
      const headRow = document.createElement("tr");
      for (const col of columns) {
        const th = document.createElement("th");
        const canSort = isColumnSortable(col);
        const active = Boolean(canSort && currentSort.key === col.key && currentSort.dir);
        const dir = active ? currentSort.dir : "";
        th.className = cn(
          col.align === "right" ? "is-num" : "",
          col.align === "center" ? "is-center" : "",
          canSort ? "is-sortable" : "",
          active ? "is-sorted" : ""
        );
        if (col.width) th.style.width = col.width;
        if (col.align) th.style.textAlign = col.align;
        if (active) th.setAttribute("aria-sort", dir === "asc" ? "ascending" : "descending");
        if (canSort) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "th-btn";
          btn.title = dir === "" ? "\u70B9\u51FB\u6309\u6B64\u5217\u5347\u5E8F" : dir === "asc" ? "\u70B9\u51FB\u6539\u4E3A\u964D\u5E8F" : "\u70B9\u51FB\u6062\u590D\u9ED8\u8BA4\u987A\u5E8F";
          const lbl = document.createElement("span");
          lbl.className = "th-label";
          lbl.textContent = col.title;
          const iconWrap = document.createElement("i");
          iconWrap.className = cn("th-sort", dir ? `is-${dir}` : "");
          iconWrap.setAttribute("aria-hidden", "true");
          iconWrap.appendChild(createSortIcon(dir));
          btn.appendChild(lbl);
          btn.appendChild(iconWrap);
          btn.addEventListener("click", () => {
            const next = cycleSortState(currentSort, col.key);
            onSortChange?.(next);
            if (sortState === void 0) {
              currentSort = next;
              renderHead();
              renderBody();
            }
          });
          th.appendChild(btn);
        } else {
          const lbl = document.createElement("span");
          lbl.className = "th-label";
          lbl.textContent = col.title;
          th.appendChild(lbl);
        }
        headRow.appendChild(th);
      }
      thead.appendChild(headRow);
    };
    const renderBody = () => {
      tbody.innerHTML = "";
      const rows = sortTableRows(currentData, columns, currentSort);
      if (rows.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = Math.max(1, columns.length);
        td.className = "rui-table__empty";
        td.textContent = emptyText;
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
      }
      for (const row of rows) {
        const tr = document.createElement("tr");
        for (const col of columns) {
          const td = document.createElement("td");
          if (col.align) td.style.textAlign = col.align;
          const val = row[col.key];
          td.textContent = val == null ? "\u2014" : String(val);
          tr.appendChild(td);
        }
        tbody.appendChild(tr);
      }
    };
    renderHead();
    renderBody();
    return {
      el: wrap,
      setData: (nextData) => {
        currentData = nextData;
        renderBody();
      },
      setSort: (nextSort) => {
        currentSort = nextSort ?? { key: "", dir: "" };
        renderHead();
        renderBody();
      },
      destroy: () => wrap.remove()
    };
  }

  // ../richuff-ui/src/vanilla/components/Empty.ts
  function createEmpty({
    description = "\u6682\u65E0\u76F8\u5173\u6570\u636E",
    icon = "inbox",
    action = null,
    className = ""
  } = {}) {
    const el = document.createElement("div");
    el.className = cn("rui-empty", className);
    el.appendChild(createSvgElement(icon, { size: 28, className: "rui-empty__icon" }));
    const desc = document.createElement("p");
    desc.className = "rui-empty__desc";
    desc.textContent = description;
    el.appendChild(desc);
    if (action) el.appendChild(action);
    return { el, destroy: () => el.remove() };
  }

  // ../richuff-ui/src/vanilla/components/Descriptions.ts
  function createDescriptions({
    title = "",
    columns = 2,
    items,
    className = ""
  }) {
    const root = document.createElement("div");
    root.className = cn("rui-descriptions", className);
    if (title) {
      const head = document.createElement("div");
      head.className = "rui-descriptions__title";
      head.textContent = title;
      root.appendChild(head);
    }
    const grid = document.createElement("div");
    grid.className = "rui-descriptions__grid";
    grid.style.setProperty("--rui-desc-cols", String(Math.max(1, columns)));
    for (const item of items) {
      const cell = document.createElement("div");
      cell.className = "rui-descriptions__cell";
      if (item.span && item.span > 1) cell.style.gridColumn = `span ${item.span}`;
      const lbl = document.createElement("span");
      lbl.className = "rui-descriptions__label";
      lbl.textContent = item.label;
      const val = document.createElement("span");
      val.className = "rui-descriptions__value";
      val.textContent = item.value;
      cell.append(lbl, val);
      grid.appendChild(cell);
    }
    root.appendChild(grid);
    return { el: root, destroy: () => root.remove() };
  }

  // ../richuff-ui/src/vanilla/components/Input.ts
  function createInput({
    value = "",
    placeholder = "",
    disabled = false,
    textarea = false,
    rows = 3,
    type = "text",
    className = "",
    onInput,
    onChange
  } = {}) {
    const el = document.createElement(textarea ? "textarea" : "input");
    el.className = cn(textarea ? "rui-textarea" : "rui-input", className);
    if (el instanceof HTMLInputElement) {
      el.type = type;
    } else {
      el.rows = rows;
    }
    el.value = value;
    el.placeholder = placeholder;
    el.disabled = Boolean(disabled);
    if (onInput) el.addEventListener("input", (e) => onInput(el.value, e));
    if (onChange) el.addEventListener("change", (e) => onChange(el.value, e));
    return {
      el,
      getValue: () => el.value,
      setValue: (v) => {
        el.value = v;
      },
      destroy: () => el.remove()
    };
  }

  // ../richuff-ui/src/vanilla/components/Checkbox.ts
  function createCheckbox({
    checked = false,
    indeterminate = false,
    label = "",
    disabled = false,
    className = "",
    onChange
  } = {}) {
    let state = Boolean(checked);
    let indet = Boolean(indeterminate);
    const root = document.createElement("label");
    root.className = cn("rui-checkbox", disabled ? "is-disabled" : "", className);
    const box = document.createElement("button");
    box.type = "button";
    box.setAttribute("role", "checkbox");
    box.disabled = Boolean(disabled);
    root.appendChild(box);
    if (label) {
      const span = document.createElement("span");
      span.textContent = label;
      root.appendChild(span);
    }
    const sync = () => {
      box.setAttribute("aria-checked", indet ? "mixed" : String(state));
      box.className = cn(
        "rui-checkbox__box",
        state ? "is-checked" : "",
        !state && indet ? "is-indeterminate" : ""
      );
      box.innerHTML = "";
      if (state) box.appendChild(createSvgElement("check", { size: 12, strokeWidth: 2.5 }));
      else if (indet) box.appendChild(createSvgElement("minus", { size: 12, strokeWidth: 2.5 }));
    };
    box.addEventListener("click", () => {
      if (disabled) return;
      indet = false;
      state = !state;
      sync();
      onChange?.(state);
    });
    sync();
    return {
      el: root,
      isChecked: () => state,
      setChecked: (v) => {
        indet = false;
        state = Boolean(v);
        sync();
      },
      destroy: () => root.remove()
    };
  }

  // ../richuff-ui/src/vanilla/components/Switch.ts
  function createSwitch({
    checked = false,
    label = "",
    disabled = false,
    className = "",
    onChange
  } = {}) {
    let state = Boolean(checked);
    const root = document.createElement("label");
    root.className = cn("rui-switch", disabled ? "rui-switch--disabled" : "", className);
    const track = document.createElement("button");
    track.type = "button";
    track.setAttribute("role", "switch");
    track.setAttribute("aria-checked", String(state));
    track.disabled = Boolean(disabled);
    track.className = cn("rui-switch__track", state ? "is-checked" : "");
    const thumb = document.createElement("span");
    thumb.className = "rui-switch__thumb";
    track.appendChild(thumb);
    root.appendChild(track);
    if (label) {
      const labelEl = document.createElement("span");
      labelEl.textContent = label;
      root.appendChild(labelEl);
    }
    const setChecked = (next, emit = false) => {
      state = Boolean(next);
      track.setAttribute("aria-checked", String(state));
      track.classList.toggle("is-checked", state);
      if (emit && onChange) onChange(state);
    };
    track.addEventListener("click", () => {
      if (!disabled) setChecked(!state, true);
    });
    return {
      el: root,
      isChecked: () => state,
      setChecked: (v) => setChecked(v, false),
      destroy: () => root.remove()
    };
  }

  // ../richuff-ui/src/vanilla/components/Select.ts
  function createSelect({
    options = [],
    value = "",
    placeholder = "\u8BF7\u9009\u62E9...",
    searchPlaceholder = "\u5FEB\u901F\u8FC7\u6EE4...",
    searchable = "auto",
    fullWidth = false,
    disabled = false,
    className = "",
    onChange
  } = {}) {
    let items = normalizeSelectOptions(options);
    let currentValue = value;
    let isOpen = false;
    let query = "";
    let popperEl = null;
    const root = document.createElement("div");
    root.className = cn("rui-select", fullWidth ? "rui-select--full" : "", className);
    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "rui-select__trigger";
    trigger.disabled = Boolean(disabled);
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    const valueSpan = document.createElement("span");
    valueSpan.className = "rui-select__value";
    const chevron = createSvgElement("chevron-down", { className: "rui-select__chevron", size: 14 });
    trigger.appendChild(valueSpan);
    trigger.appendChild(chevron);
    root.appendChild(trigger);
    const syncTriggerLabel = () => {
      const selected = items.find((i) => i.value === currentValue) ?? null;
      valueSpan.textContent = selected ? selected.label : placeholder;
      valueSpan.classList.toggle("is-placeholder", !selected);
      trigger.setAttribute("data-tooltip", selected ? selected.label : "");
    };
    const positionPopper = () => {
      if (!popperEl) return;
      const coords = computePopperPosition(trigger, { fullWidth });
      popperEl.style.left = `${coords.left}px`;
      popperEl.style.top = `${coords.top}px`;
      popperEl.style.width = `${coords.width}px`;
      popperEl.classList.toggle("is-drop-up", coords.dropUp);
      popperEl.style.transform = coords.dropUp ? "translateY(-100%)" : "none";
      popperEl.style.transformOrigin = coords.dropUp ? "bottom center" : "top center";
    };
    const onDocPointer = (e) => {
      const target = e.target;
      if (!(target instanceof Node)) return;
      if (root.contains(target) || popperEl && popperEl.contains(target)) return;
      close();
    };
    const onDocKey = (e) => {
      if (e.key === "Escape") close();
    };
    const onViewportChange = (e) => {
      if (popperEl && e.target instanceof Node && popperEl.contains(e.target)) return;
      positionPopper();
    };
    const close = () => {
      if (!isOpen) return;
      isOpen = false;
      query = "";
      trigger.classList.remove("is-open");
      trigger.setAttribute("aria-expanded", "false");
      if (popperEl) {
        popperEl.remove();
        popperEl = null;
      }
      document.removeEventListener("mousedown", onDocPointer);
      document.removeEventListener("keydown", onDocKey);
      window.removeEventListener("scroll", onViewportChange, true);
      window.removeEventListener("resize", onViewportChange);
    };
    const renderList = (listEl) => {
      listEl.innerHTML = "";
      const q = query.trim().toLowerCase();
      const filtered = q ? items.filter(
        (i) => i.label.toLowerCase().includes(q) || i.value.toLowerCase().includes(q) || Boolean(i.group && i.group.toLowerCase().includes(q))
      ) : items;
      if (!filtered.length) {
        const empty = document.createElement("div");
        empty.className = "rui-select-popper__empty";
        empty.textContent = "\u672A\u627E\u5230\u5339\u914D\u9879";
        listEl.appendChild(empty);
        return;
      }
      let lastGroup = null;
      for (const item of filtered) {
        if (item.group && item.group !== lastGroup) {
          const grp = document.createElement("div");
          grp.className = "rui-select-popper__group";
          grp.textContent = item.group;
          listEl.appendChild(grp);
          lastGroup = item.group;
        }
        const selected = item.value === currentValue;
        const row = document.createElement("div");
        row.role = "option";
        row.setAttribute("aria-selected", String(selected));
        row.className = cn("rui-select-popper__item", selected ? "is-selected" : "", item.disabled ? "is-disabled" : "");
        const lbl = document.createElement("span");
        lbl.textContent = item.label;
        lbl.style.overflow = "hidden";
        lbl.style.textOverflow = "ellipsis";
        lbl.style.whiteSpace = "nowrap";
        row.appendChild(lbl);
        if (selected) {
          const chk = createSvgElement("check", { size: 13 });
          chk.style.color = "var(--rui-brand-primary)";
          row.appendChild(chk);
        }
        row.addEventListener("click", (e) => {
          e.stopPropagation();
          if (item.disabled) return;
          currentValue = item.value;
          syncTriggerLabel();
          close();
          if (onChange) onChange(item.value, item);
        });
        listEl.appendChild(row);
      }
    };
    const open = () => {
      if (isOpen || disabled) return;
      isOpen = true;
      trigger.classList.add("is-open");
      trigger.setAttribute("aria-expanded", "true");
      popperEl = document.createElement("div");
      popperEl.className = "rui-select-popper";
      popperEl.setAttribute("role", "listbox");
      const listEl = document.createElement("div");
      listEl.className = "rui-select-popper__list";
      const showSearch = searchable === true || searchable === "auto" && items.length > 6;
      if (showSearch) {
        const searchWrap = document.createElement("div");
        searchWrap.className = "rui-select-popper__search";
        const searchInput = document.createElement("input");
        searchInput.type = "text";
        searchInput.className = "rui-input";
        searchInput.style.padding = "6px 10px";
        searchInput.style.fontSize = "12px";
        searchInput.placeholder = searchPlaceholder;
        searchInput.addEventListener("input", () => {
          query = searchInput.value;
          renderList(listEl);
        });
        searchInput.addEventListener("click", (e) => e.stopPropagation());
        searchWrap.appendChild(searchInput);
        popperEl.appendChild(searchWrap);
        setTimeout(() => searchInput.focus(), 10);
      }
      renderList(listEl);
      popperEl.appendChild(listEl);
      document.body.appendChild(popperEl);
      positionPopper();
      document.addEventListener("mousedown", onDocPointer);
      document.addEventListener("keydown", onDocKey);
      window.addEventListener("scroll", onViewportChange, true);
      window.addEventListener("resize", onViewportChange);
    };
    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      if (isOpen) close();
      else open();
    });
    syncTriggerLabel();
    return {
      el: root,
      getValue: () => currentValue,
      setValue(nextVal) {
        currentValue = nextVal;
        syncTriggerLabel();
      },
      setOptions(nextOptions) {
        items = normalizeSelectOptions(nextOptions);
        syncTriggerLabel();
      },
      open,
      close,
      destroy() {
        close();
        root.remove();
      }
    };
  }

  // ../richuff-ui/src/vanilla/components/Tabs.ts
  function createTabs({
    items = [],
    value = "",
    className = "",
    onChange
  } = {}) {
    const firstItem = items[0];
    let current = value || (firstItem ? typeof firstItem === "string" ? firstItem : firstItem.value : "");
    const root = document.createElement("div");
    root.className = cn("rui-tabs", className);
    root.setAttribute("role", "tablist");
    const buttons = /* @__PURE__ */ new Map();
    const updateActive = () => {
      for (const [val, btn] of buttons.entries()) {
        const active = val === current;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", String(active));
      }
    };
    for (const item of items) {
      const val = typeof item === "string" ? item : item.value;
      const label = typeof item === "string" ? item : item.label;
      const icon = typeof item === "string" ? void 0 : item.icon;
      const btn = document.createElement("button");
      btn.type = "button";
      btn.role = "tab";
      btn.className = cn("rui-tab", val === current ? "is-active" : "");
      btn.setAttribute("aria-selected", String(val === current));
      if (icon) btn.appendChild(createSvgElement(icon, { size: 13 }));
      const span = document.createElement("span");
      span.textContent = label;
      btn.appendChild(span);
      btn.addEventListener("click", () => {
        if (current === val) return;
        current = val;
        updateActive();
        if (onChange) onChange(val);
      });
      buttons.set(val, btn);
      root.appendChild(btn);
    }
    return {
      el: root,
      getValue: () => current,
      setValue: (v) => {
        current = v;
        updateActive();
      },
      destroy: () => root.remove()
    };
  }

  // ../richuff-ui/src/vanilla/components/Dropdown.ts
  function createDropdown({
    trigger,
    items,
    className = "",
    onSelect
  }) {
    let menuEl = null;
    const root = document.createElement("div");
    root.className = cn("rui-dropdown", className);
    root.appendChild(trigger);
    const onDocClick = (e) => {
      const t = e.target;
      if (t instanceof Node && (root.contains(t) || menuEl && menuEl.contains(t))) return;
      close();
    };
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    const close = () => {
      if (!menuEl) return;
      menuEl.remove();
      menuEl = null;
      document.removeEventListener("mousedown", onDocClick);
      document.removeEventListener("keydown", onKey);
    };
    const open = () => {
      if (menuEl) return;
      menuEl = document.createElement("div");
      menuEl.className = "rui-dropdown-menu";
      menuEl.setAttribute("role", "menu");
      for (const item of items) {
        if (item.divided) {
          const div = document.createElement("div");
          div.className = "rui-dropdown-menu__divider";
          menuEl.appendChild(div);
        }
        const btn = document.createElement("button");
        btn.type = "button";
        btn.disabled = Boolean(item.disabled);
        btn.className = cn("rui-dropdown-menu__item", item.danger ? "is-danger" : "");
        if (item.icon) btn.appendChild(createSvgElement(item.icon, { size: 14 }));
        const span = document.createElement("span");
        span.textContent = item.label;
        btn.appendChild(span);
        btn.addEventListener("click", () => {
          if (item.disabled) return;
          close();
          onSelect?.(item.key, item);
        });
        menuEl.appendChild(btn);
      }
      document.body.appendChild(menuEl);
      const pos = computePopperPosition(trigger, { minWidth: 168 });
      menuEl.style.left = `${pos.left}px`;
      menuEl.style.top = `${pos.top}px`;
      menuEl.style.transform = pos.dropUp ? "translateY(-100%)" : "none";
      document.addEventListener("mousedown", onDocClick);
      document.addEventListener("keydown", onKey);
    };
    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      if (menuEl) close();
      else open();
    });
    return {
      el: root,
      close,
      destroy: () => {
        close();
        root.remove();
      }
    };
  }

  // ../richuff-ui/src/vanilla/components/Alert.ts
  var ALERT_ICONS = {
    info: "info",
    success: "circle-check",
    warning: "triangle-alert",
    error: "circle-alert"
  };
  function createAlert({
    title,
    description = "",
    type = "info",
    closable = false,
    className = "",
    onClose
  }) {
    const el = document.createElement("div");
    el.setAttribute("role", "alert");
    el.className = cn("rui-alert", `rui-alert--${type}`, className);
    el.appendChild(createSvgElement(ALERT_ICONS[type], { size: 16 }));
    const body = document.createElement("div");
    body.className = "rui-alert__body";
    const titleEl = document.createElement("div");
    titleEl.className = "rui-alert__title";
    titleEl.textContent = title;
    body.appendChild(titleEl);
    if (description) {
      const descEl = document.createElement("div");
      descEl.className = "rui-alert__desc";
      descEl.textContent = description;
      body.appendChild(descEl);
    }
    el.appendChild(body);
    if (closable) {
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "rui-btn rui-btn--ghost rui-btn--sm";
      closeBtn.style.padding = "3px";
      closeBtn.setAttribute("aria-label", "\u5173\u95ED\u63D0\u793A");
      closeBtn.appendChild(createSvgElement("x", { size: 14 }));
      closeBtn.addEventListener("click", () => {
        onClose?.();
        el.remove();
      });
      el.appendChild(closeBtn);
    }
    return { el, destroy: () => el.remove() };
  }

  // ../richuff-ui/src/vanilla/components/Modal.ts
  function createModal({
    title = "",
    content = null,
    footer = null,
    closeOnBackdrop = true,
    onClose
  } = {}) {
    let backdrop = null;
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    const close = () => {
      if (!backdrop) return;
      document.removeEventListener("keydown", onKey);
      backdrop.remove();
      backdrop = null;
      if (onClose) onClose();
    };
    const open = () => {
      if (backdrop || typeof document === "undefined") return;
      backdrop = document.createElement("div");
      backdrop.className = "rui-modal-backdrop";
      if (closeOnBackdrop) {
        backdrop.addEventListener("mousedown", (e) => {
          if (e.target === backdrop) close();
        });
      }
      const panel = document.createElement("div");
      panel.className = "rui-modal";
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-modal", "true");
      const header = document.createElement("div");
      header.className = "rui-modal__header";
      const h = document.createElement("h3");
      h.className = "rui-modal__title";
      h.textContent = title;
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "rui-btn rui-btn--ghost rui-btn--sm";
      closeBtn.style.padding = "5px";
      closeBtn.setAttribute("aria-label", "\u5173\u95ED\u5F39\u7A97");
      closeBtn.appendChild(createSvgElement("x", { size: 15 }));
      closeBtn.addEventListener("click", close);
      header.appendChild(h);
      header.appendChild(closeBtn);
      panel.appendChild(header);
      const body = document.createElement("div");
      body.className = "rui-modal__body";
      if (typeof content === "string") body.textContent = content;
      else if (content) body.appendChild(content);
      panel.appendChild(body);
      if (footer) {
        const foot = document.createElement("div");
        foot.className = "rui-modal__footer";
        foot.appendChild(footer);
        panel.appendChild(foot);
      }
      backdrop.appendChild(panel);
      document.body.appendChild(backdrop);
      document.addEventListener("keydown", onKey);
    };
    return { open, close, destroy: close };
  }

  // ../richuff-ui/src/vanilla/components/Drawer.ts
  function createDrawer({
    title = "",
    placement = "right",
    content = null,
    footer = null,
    closeOnBackdrop = true,
    onClose
  } = {}) {
    let backdrop = null;
    const onKey = (e) => {
      if (e.key === "Escape") close();
    };
    const close = () => {
      if (!backdrop) return;
      document.removeEventListener("keydown", onKey);
      backdrop.remove();
      backdrop = null;
      onClose?.();
    };
    const open = () => {
      if (backdrop || typeof document === "undefined") return;
      backdrop = document.createElement("div");
      backdrop.className = cn("rui-drawer-backdrop", `rui-drawer-backdrop--${placement}`);
      if (closeOnBackdrop) {
        backdrop.addEventListener("mousedown", (e) => {
          if (e.target === backdrop) close();
        });
      }
      const panel = document.createElement("div");
      panel.className = "rui-drawer";
      panel.setAttribute("role", "dialog");
      panel.setAttribute("aria-modal", "true");
      const head = document.createElement("div");
      head.className = "rui-drawer__header";
      const h = document.createElement("h3");
      h.className = "rui-drawer__title";
      h.textContent = title;
      const closeBtn = document.createElement("button");
      closeBtn.type = "button";
      closeBtn.className = "rui-btn rui-btn--ghost rui-btn--sm";
      closeBtn.style.padding = "5px";
      closeBtn.appendChild(createSvgElement("x", { size: 15 }));
      closeBtn.addEventListener("click", close);
      head.append(h, closeBtn);
      panel.appendChild(head);
      const body = document.createElement("div");
      body.className = "rui-drawer__body";
      if (typeof content === "string") body.textContent = content;
      else if (content) body.appendChild(content);
      panel.appendChild(body);
      if (footer) {
        const foot = document.createElement("div");
        foot.className = "rui-drawer__footer";
        foot.appendChild(footer);
        panel.appendChild(foot);
      }
      backdrop.appendChild(panel);
      document.body.appendChild(backdrop);
      document.addEventListener("keydown", onKey);
    };
    return { open, close, destroy: close };
  }

  // ../richuff-ui/src/vanilla/components/Popconfirm.ts
  function createPopconfirm({
    trigger,
    title,
    confirmText = "\u786E\u5B9A",
    cancelText = "\u53D6\u6D88",
    className = "",
    onConfirm,
    onCancel
  }) {
    let panelEl = null;
    const root = document.createElement("div");
    root.className = cn("rui-popconfirm", className);
    root.appendChild(trigger);
    const onDocClick = (e) => {
      const t = e.target;
      if (t instanceof Node && (root.contains(t) || panelEl && panelEl.contains(t))) return;
      close();
    };
    const close = () => {
      if (!panelEl) return;
      panelEl.remove();
      panelEl = null;
      document.removeEventListener("mousedown", onDocClick);
    };
    const open = () => {
      if (panelEl) return;
      panelEl = document.createElement("div");
      panelEl.className = "rui-popconfirm-panel";
      const head = document.createElement("div");
      head.className = "rui-popconfirm-panel__head";
      const warnIcon = createSvgElement("triangle-alert", { size: 15 });
      warnIcon.style.color = "#f59e0b";
      const titleSpan = document.createElement("span");
      titleSpan.textContent = title;
      head.append(warnIcon, titleSpan);
      const actions = document.createElement("div");
      actions.className = "rui-popconfirm-panel__actions";
      const cancelBtn = document.createElement("button");
      cancelBtn.type = "button";
      cancelBtn.className = "rui-btn rui-btn--secondary rui-btn--sm";
      cancelBtn.textContent = cancelText;
      cancelBtn.addEventListener("click", () => {
        close();
        onCancel?.();
      });
      const okBtn = document.createElement("button");
      okBtn.type = "button";
      okBtn.className = "rui-btn rui-btn--primary rui-btn--sm";
      okBtn.textContent = confirmText;
      okBtn.addEventListener("click", () => {
        close();
        onConfirm?.();
      });
      actions.append(cancelBtn, okBtn);
      panelEl.append(head, actions);
      document.body.appendChild(panelEl);
      const pos = computePopperPosition(trigger, { minWidth: 248, maxPopperHeight: 140 });
      panelEl.style.left = `${pos.left}px`;
      panelEl.style.top = `${pos.top}px`;
      panelEl.style.transform = pos.dropUp ? "translateY(-100%)" : "none";
      document.addEventListener("mousedown", onDocClick);
    };
    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      if (panelEl) close();
      else open();
    });
    return {
      el: root,
      close,
      destroy: () => {
        close();
        root.remove();
      }
    };
  }

  // ../richuff-ui/src/vanilla/components/Skeleton.ts
  function createSkeleton({
    width = "100%",
    height = "16px",
    rounded = "8px",
    className = ""
  } = {}) {
    const el = document.createElement("div");
    el.className = cn("rui-skeleton", className);
    el.style.width = width;
    el.style.height = height;
    el.style.borderRadius = rounded;
    return { el, destroy: () => el.remove() };
  }

  // src/panel/styles.css
  var styles_default = '/* agy-db \u2014 \u57FA\u4E8E Richuff UI Light-Glass \u8BBE\u8BA1\u4EE4\u724C\u7684\u5DE5\u4F5C\u533A\u6837\u5F0F */\n\n#__agy_db_item__ {\n  display: flex;\n}\n#__agy_db_item__ .agy-ic {\n  width: 16px;\n  height: 16px;\n  flex: 0 0 16px;\n  opacity: 0.9;\n  color: #4f46e5;\n}\n\n/* \u786E\u4FDD\u5F39\u51FA\u5C42\u53E0\u5728 Antigravity UI \u53CA\u5DE5\u4F5C\u533A\u4E4B\u4E0A */\n#__agy_db_root__ {\n  position: fixed;\n  inset: 0;\n  z-index: 2147480000;\n  display: none;\n  align-items: center;\n  justify-content: center;\n  padding: 18px;\n  background: rgba(15, 23, 42, 0.45);\n  backdrop-filter: blur(5px);\n  -webkit-backdrop-filter: blur(5px);\n  font-family: var(--rui-font-sans);\n  font-size: 13px;\n  line-height: 1.5;\n  color: var(--rui-text-primary);\n  box-sizing: border-box;\n}\n#__agy_db_root__.is-open {\n  display: flex;\n  animation: huiContentEnter 180ms var(--rui-ease);\n}\n#__agy_db_root__ *,\n#__agy_db_root__ *::before,\n#__agy_db_root__ *::after,\n.adb-portal-scope *,\n.adb-portal-scope *::before,\n.adb-portal-scope *::after {\n  box-sizing: border-box;\n}\n\n/* \u63D0\u5347 Richuff UI \u6302\u8F7D\u5230 body \u7684\u95E8\u6237\u5C42 z-index\uFF0C\u907F\u514D\u88AB\u5BBF\u4E3B\u9875\u906E\u6321 */\n.rui-modal-backdrop,\n.rui-drawer-backdrop {\n  z-index: 2147481000 !important;\n  font-family: var(--rui-font-sans);\n  color: var(--rui-text-primary);\n}\n.rui-select-popper,\n.rui-dropdown-menu,\n.rui-popconfirm-panel {\n  z-index: 2147482000 !important;\n  font-family: var(--rui-font-sans);\n  color: var(--rui-text-primary);\n}\n.rui-toast-container {\n  z-index: 2147483000 !important;\n}\n.rui-tooltip {\n  z-index: 2147483500 !important;\n}\n\n/* \u4E3B\u7A97\u53E3\u5BB9\u5668 */\n.adb-shell {\n  width: min(1440px, calc(100vw - 36px));\n  height: min(920px, calc(100vh - 36px));\n  display: flex;\n  flex-direction: column;\n  background: var(--rui-surface-canvas);\n  border: 1px solid rgba(255, 255, 255, 0.72);\n  border-radius: 20px;\n  box-shadow: 0 28px 80px -16px rgba(15, 23, 42, 0.36), 0 0 0 1px rgba(15, 23, 42, 0.08);\n  overflow: hidden;\n  color: var(--rui-text-primary);\n}\n\n/* \u9876\u680F */\n.adb-topbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  min-height: 54px;\n  padding: 8px 16px;\n  background: rgba(255, 255, 255, 0.92);\n  backdrop-filter: blur(12px);\n  border-bottom: 1px solid var(--rui-border-hairline);\n  flex-shrink: 0;\n}\n.adb-topbar-left {\n  display: flex;\n  align-items: center;\n  gap: 10px;\n  min-width: 0;\n  flex: 1;\n}\n.adb-brand {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  font-size: 14.5px;\n  font-weight: 700;\n  letter-spacing: -0.015em;\n  color: var(--rui-text-primary);\n  white-space: nowrap;\n}\n.adb-brand-icon {\n  width: 30px;\n  height: 30px;\n  border-radius: 10px;\n  display: grid;\n  place-items: center;\n  background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%);\n  color: #ffffff;\n  box-shadow: 0 4px 12px rgba(79, 70, 229, 0.28);\n  flex-shrink: 0;\n}\n.adb-active-pill {\n  display: inline-flex;\n  align-items: center;\n  gap: 8px;\n  min-width: 0;\n  max-width: 460px;\n  padding: 4px 10px;\n  border-radius: 999px;\n  background: #ffffff;\n  border: 1px solid var(--rui-border-hairline);\n  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.03);\n}\n.adb-active-name {\n  font-size: 12.5px;\n  font-weight: 600;\n  color: var(--rui-text-primary);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.adb-active-meta {\n  font-size: 11.5px;\n  font-family: var(--rui-font-mono);\n  color: var(--rui-text-muted);\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.adb-topbar-right {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex-wrap: wrap;\n}\n.adb-action-group {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding-right: 8px;\n  border-right: 1px solid var(--rui-border-hairline);\n}\n\n/* \u4E3B\u4F53\u5E03\u5C40 */\n.adb-body {\n  display: flex;\n  flex: 1;\n  min-height: 0;\n  overflow: hidden;\n}\n.adb-sidebar {\n  width: 280px;\n  flex: 0 0 280px;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  padding: 12px;\n  background: rgba(255, 255, 255, 0.78);\n  border-right: 1px solid var(--rui-border-hairline);\n  min-height: 0;\n  transition: width 180ms var(--rui-ease), padding 180ms var(--rui-ease);\n}\n.adb-shell[data-sidebar-collapsed="true"] .adb-sidebar {\n  width: 0;\n  flex-basis: 0;\n  padding: 0;\n  border-right: none;\n  overflow: hidden;\n}\n.adb-side-block {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n.adb-side-label {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  font-size: 11.5px;\n  font-weight: 600;\n  color: var(--rui-text-muted);\n  padding: 0 2px;\n}\n.adb-side-search {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n.adb-db-select-row {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n}\n.adb-db-select-row .rui-select {\n  flex: 1;\n  min-width: 0;\n}\n.adb-side-search .rui-input {\n  padding: 6px 10px;\n  font-size: 12.5px;\n}\n.adb-table-list {\n  flex: 1;\n  min-height: 0;\n  overflow-y: auto;\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  padding-right: 2px;\n}\n.adb-table-item {\n  width: 100%;\n  border: 1px solid transparent;\n  background: transparent;\n  border-radius: 10px;\n  padding: 3px 4px 3px 6px;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 4px;\n  font-family: var(--rui-font-sans);\n  color: var(--rui-text-secondary);\n  transition: background-color 140ms var(--rui-ease), border-color 140ms var(--rui-ease), color 140ms var(--rui-ease);\n}\n.adb-table-item:hover {\n  background: #ffffff;\n  border-color: var(--rui-border-hairline);\n  color: var(--rui-text-primary);\n}\n.adb-table-item.is-active {\n  background: var(--rui-brand-soft);\n  border-color: rgba(79, 70, 229, 0.24);\n  color: var(--rui-brand-hover);\n  font-weight: 600;\n}\n.adb-table-item__main {\n  flex: 1;\n  min-width: 0;\n  border: none;\n  background: transparent;\n  padding: 4px 2px;\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 6px;\n  cursor: pointer;\n  text-align: left;\n  font: inherit;\n  color: inherit;\n}\n.adb-table-item__left {\n  display: flex;\n  align-items: center;\n  gap: 7px;\n  min-width: 0;\n  flex: 1;\n}\n.adb-table-item__name {\n  font-size: 12.5px;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n.adb-table-item__meta {\n  font-size: 11px;\n  font-family: var(--rui-font-mono);\n  color: var(--rui-text-muted);\n  flex-shrink: 0;\n}\n.adb-table-item__more {\n  width: 24px;\n  height: 24px;\n  flex: 0 0 24px;\n  border: none;\n  border-radius: 7px;\n  background: transparent;\n  color: var(--rui-text-muted);\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  cursor: pointer;\n  opacity: 0.45;\n  transition: opacity 120ms var(--rui-ease), background-color 120ms var(--rui-ease), color 120ms var(--rui-ease);\n}\n.adb-table-item:hover .adb-table-item__more,\n.adb-table-item.is-active .adb-table-item__more,\n.adb-table-item__more:focus-visible {\n  opacity: 1;\n}\n.adb-table-item__more:hover {\n  background: rgba(79, 70, 229, 0.1);\n  color: var(--rui-brand-primary);\n}\n\n/* \u53F3\u4FA7\u5DE5\u4F5C\u533A */\n.adb-main {\n  flex: 1;\n  min-width: 0;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  padding: 14px 16px;\n  gap: 12px;\n  overflow: hidden;\n}\n.adb-main-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 12px;\n  flex-wrap: wrap;\n  flex-shrink: 0;\n}\n.adb-main-content {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n  overflow: hidden;\n}\n.adb-scroll-pane {\n  flex: 1;\n  min-height: 0;\n  overflow: auto;\n  display: flex;\n  flex-direction: column;\n  gap: 12px;\n}\n\n/* \u5DE5\u5177\u6761\u4E0E\u8868\u683C\u589E\u5F3A */\n.adb-toolbar {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  flex-wrap: wrap;\n  padding: 10px 12px;\n  background: #ffffff;\n  border: 1px solid var(--rui-border-hairline);\n  border-radius: 14px;\n  box-shadow: var(--rui-shadow-card);\n  flex-shrink: 0;\n}\n.adb-toolbar-group {\n  display: flex;\n  align-items: center;\n  gap: 8px;\n  flex-wrap: wrap;\n  min-width: 0;\n}\n.adb-grid-box {\n  flex: 1;\n  min-height: 0;\n  display: flex;\n  flex-direction: column;\n  background: #ffffff;\n  border: 1px solid var(--rui-border-hairline);\n  border-radius: 14px;\n  box-shadow: var(--rui-shadow-card);\n  overflow: hidden;\n}\n.adb-grid-scroll {\n  flex: 1;\n  min-height: 0;\n  overflow: auto;\n}\n.adb-grid-scroll .rui-table-wrap {\n  border: none;\n  border-radius: 0;\n  overflow: visible;\n}\n.adb-grid-scroll .rui-table th {\n  position: sticky;\n  top: 0;\n  z-index: 2;\n  background: #f8fafc;\n  white-space: nowrap;\n}\n.adb-grid-scroll .rui-table th .th-label[data-col-insert="true"] {\n  cursor: pointer;\n  border-radius: 5px;\n  padding: 2px 4px;\n  margin: -2px -4px;\n  transition: background-color 120ms var(--rui-ease), color 120ms var(--rui-ease);\n}\n.adb-grid-scroll .rui-table th .th-label[data-col-insert="true"]:hover {\n  background: var(--rui-brand-soft);\n  color: var(--rui-brand-primary);\n}\n.adb-grid-scroll .rui-table td {\n  max-width: 280px;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n  font-family: var(--rui-font-mono);\n  font-size: 12px;\n  cursor: pointer;\n}\n.adb-null-chip {\n  display: inline-block;\n  padding: 1px 6px;\n  border-radius: 6px;\n  background: #f1f5f9;\n  color: #94a3b8;\n  font-size: 11px;\n  font-style: italic;\n}\n.adb-grid-footer {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  flex-wrap: wrap;\n  padding: 10px 14px;\n  border-top: 1px solid var(--rui-border-hairline);\n  background: #f8fafc;\n  flex-shrink: 0;\n}\n.adb-query-preview {\n  font-family: var(--rui-font-mono);\n  font-size: 11.5px;\n  color: var(--rui-text-muted);\n  max-width: 520px;\n  overflow: hidden;\n  text-overflow: ellipsis;\n  white-space: nowrap;\n}\n\n/* \u67E5\u8BE2\u63A7\u5236\u53F0 */\n.adb-console-editor {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n}\n.adb-sql-textarea {\n  font-family: var(--rui-font-mono) !important;\n  font-size: 12.5px !important;\n  line-height: 1.55 !important;\n  min-height: 118px;\n  resize: vertical;\n}\n.adb-snippets {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex-wrap: wrap;\n}\n.adb-code-pre {\n  margin: 0;\n  padding: 12px 14px;\n  border-radius: 12px;\n  background: #f8fafc;\n  border: 1px solid var(--rui-border-hairline);\n  font-family: var(--rui-font-mono);\n  font-size: 12px;\n  line-height: 1.55;\n  color: var(--rui-text-primary);\n  white-space: pre-wrap;\n  word-break: break-word;\n  overflow: auto;\n  max-height: 420px;\n}\n\n/* \u8868\u5355\u5E03\u5C40 */\n.adb-form-grid {\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 12px;\n}\n.adb-field {\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n}\n.adb-field--full {\n  grid-column: 1 / -1;\n}\n.adb-field label {\n  font-size: 12px;\n  font-weight: 600;\n  color: var(--rui-text-secondary);\n}\n.adb-scan-list {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  max-height: 220px;\n  overflow-y: auto;\n  margin-top: 8px;\n}\n.adb-scan-item {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding: 8px 10px;\n  border-radius: 10px;\n  border: 1px solid var(--rui-border-hairline);\n  background: #f8fafc;\n  cursor: pointer;\n}\n.adb-scan-item:hover {\n  background: #ffffff;\n  border-color: var(--rui-brand-primary);\n}\n\n/* \u5386\u53F2\u5361\u7247 */\n.adb-history-item {\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  padding: 12px 14px;\n  border-radius: 12px;\n  background: #ffffff;\n  border: 1px solid var(--rui-border-hairline);\n}\n.adb-history-head {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n}\n.adb-history-sql {\n  font-family: var(--rui-font-mono);\n  font-size: 12px;\n  color: var(--rui-text-primary);\n  background: #f8fafc;\n  border-radius: 8px;\n  padding: 7px 10px;\n  white-space: pre-wrap;\n  word-break: break-word;\n}\n\n/* \u6B22\u8FCE\u7A7A\u72B6\u6001 */\n.adb-welcome {\n  margin: auto;\n  width: min(640px, 100%);\n}\n.adb-driver-chips {\n  display: flex;\n  flex-wrap: wrap;\n  justify-content: center;\n  gap: 8px;\n  margin-top: 12px;\n}\n\n/* \u8868\u683C\u589E\u5F3A\uFF1A\u5217\u5BBD\u62D6\u62FD\u3001\u9996\u5217\u56FA\u5B9A\u3001\u52FE\u9009\u6846\u3001\u53CC\u51FB\u884C\u5185\u7F16\u8F91 */\n.adb-grid-scroll .rui-table th {\n  position: sticky;\n  top: 0;\n  z-index: 2;\n  background: #f8fafc;\n  white-space: nowrap;\n}\n.adb-col-resizer {\n  position: absolute;\n  top: 4px;\n  right: 0;\n  bottom: 4px;\n  width: 6px;\n  cursor: col-resize;\n  border-radius: 3px;\n  transition: background-color 120ms var(--rui-ease);\n}\n.adb-col-resizer:hover,\n.adb-col-resizer.is-resizing {\n  background: var(--rui-brand-primary);\n}\n.adb-grid-scroll .rui-table th.adb-sticky-col,\n.adb-grid-scroll .rui-table td.adb-sticky-col {\n  position: sticky;\n  left: 0;\n  z-index: 3;\n  background: #ffffff;\n  box-shadow: 2px 0 6px -2px rgba(15, 23, 42, 0.12);\n}\n.adb-grid-scroll .rui-table th.adb-sticky-col {\n  z-index: 5;\n  background: #f8fafc;\n}\n.adb-grid-scroll .rui-table th.adb-sticky-col-2,\n.adb-grid-scroll .rui-table td.adb-sticky-col-2 {\n  position: sticky;\n  left: 38px;\n  z-index: 3;\n  background: #ffffff;\n  box-shadow: 2px 0 6px -2px rgba(15, 23, 42, 0.12);\n}\n.adb-grid-scroll .rui-table th.adb-sticky-col-2 {\n  z-index: 5;\n  background: #f8fafc;\n}\n.adb-grid-scroll .rui-table tbody tr:nth-child(even) td.adb-sticky-col,\n.adb-grid-scroll .rui-table tbody tr:nth-child(even) td.adb-sticky-col-2 {\n  background: #f8fafc;\n}\n.adb-grid-scroll .rui-table th.adb-check-col,\n.adb-grid-scroll .rui-table td.adb-check-col {\n  width: 38px;\n  min-width: 38px;\n  max-width: 38px;\n  padding: 6px 8px !important;\n  text-align: center;\n  cursor: default;\n}\n.adb-check-col input[type="checkbox"] {\n  width: 15px;\n  height: 15px;\n  accent-color: var(--rui-brand-primary);\n  cursor: pointer;\n  vertical-align: middle;\n}\n.adb-grid-scroll .rui-table td.adb-cell-editable:hover {\n  outline: 1px dashed rgba(91, 92, 240, 0.45);\n  outline-offset: -2px;\n}\n.adb-inline-input {\n  width: 100%;\n  min-width: 90px;\n  padding: 2px 6px;\n  border-radius: 6px;\n  border: 1.5px solid var(--rui-brand-primary);\n  background: #ffffff;\n  font-family: var(--rui-font-mono);\n  font-size: 12px;\n  color: var(--rui-text-primary);\n  outline: none;\n  box-shadow: 0 0 0 3px rgba(91, 92, 240, 0.14);\n}\n.adb-row-actions-col {\n  width: 1%;\n  white-space: nowrap;\n  text-align: right;\n}\n\n/* \u5217\u663E\u793A\u9009\u62E9\u5668\u5F39\u51FA\u5C42 */\n.adb-popover-anchor {\n  position: relative;\n  display: inline-flex;\n}\n.adb-col-picker-panel {\n  position: fixed;\n  z-index: 2147482400;\n  width: 240px;\n  max-height: 320px;\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n  padding: 10px 12px;\n  border-radius: 14px;\n  background: #ffffff;\n  border: 1px solid var(--rui-border-hairline);\n  box-shadow: 0 18px 42px -12px rgba(15, 23, 42, 0.22);\n  font-family: var(--rui-font-sans);\n}\n.adb-col-picker-list {\n  overflow-y: auto;\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  max-height: 220px;\n  padding-right: 4px;\n}\n\n/* \u67E5\u8BE2\u63A7\u5236\u53F0\u591A\u6807\u7B7E\u4E0E\u81EA\u52A8\u8865\u5168 */\n.adb-qtabs {\n  display: flex;\n  align-items: center;\n  gap: 6px;\n  flex-wrap: nowrap;\n  overflow-x: auto;\n  padding-bottom: 2px;\n}\n.adb-qtab {\n  display: inline-flex;\n  align-items: center;\n  gap: 6px;\n  padding: 5px 10px;\n  border-radius: 10px;\n  border: 1px solid var(--rui-border-hairline);\n  background: rgba(255, 255, 255, 0.72);\n  color: var(--rui-text-secondary);\n  font-size: 12px;\n  font-weight: 500;\n  cursor: pointer;\n  white-space: nowrap;\n  transition: all 120ms var(--rui-ease);\n}\n.adb-qtab:hover {\n  background: #ffffff;\n  color: var(--rui-text-primary);\n}\n.adb-qtab.is-active {\n  background: var(--rui-brand-soft);\n  border-color: rgba(91, 92, 240, 0.35);\n  color: var(--rui-brand-primary);\n  font-weight: 600;\n}\n.adb-qtab-close {\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  width: 16px;\n  height: 16px;\n  border-radius: 50%;\n  border: none;\n  background: transparent;\n  color: inherit;\n  opacity: 0.65;\n  cursor: pointer;\n  padding: 0;\n  font-size: 12px;\n  line-height: 1;\n}\n.adb-qtab-close:hover {\n  background: rgba(15, 23, 42, 0.08);\n  opacity: 1;\n}\n.adb-editor-box {\n  position: relative;\n}\n.adb-autocomplete {\n  position: absolute;\n  left: 10px;\n  right: 10px;\n  top: calc(100% + 4px);\n  z-index: 2147482300;\n  max-height: 210px;\n  overflow-y: auto;\n  padding: 6px;\n  border-radius: 12px;\n  background: #ffffff;\n  border: 1px solid var(--rui-border-hairline);\n  box-shadow: 0 14px 36px -10px rgba(15, 23, 42, 0.22);\n  display: flex;\n  flex-direction: column;\n  gap: 2px;\n}\n.adb-ac-item {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 8px;\n  padding: 6px 10px;\n  border-radius: 8px;\n  cursor: pointer;\n  font-size: 12px;\n}\n.adb-ac-item:hover,\n.adb-ac-item.is-active {\n  background: var(--rui-brand-soft);\n  color: var(--rui-brand-primary);\n}\n.adb-ac-name {\n  font-family: var(--rui-font-mono);\n  font-weight: 600;\n}\n.adb-ac-kind {\n  font-size: 11px;\n  color: var(--rui-text-muted);\n}\n\n/* Schema Diff \u6837\u5F0F */\n.adb-diff-summary {\n  display: grid;\n  grid-template-columns: repeat(4, minmax(0, 1fr));\n  gap: 8px;\n}\n.adb-diff-stat {\n  padding: 10px 12px;\n  border-radius: 12px;\n  background: #f8fafc;\n  border: 1px solid var(--rui-border-hairline);\n  text-align: center;\n}\n.adb-diff-stat-val {\n  font-size: 18px;\n  font-weight: 700;\n  color: var(--rui-text-primary);\n}\n.adb-diff-stat-lbl {\n  font-size: 11px;\n  color: var(--rui-text-muted);\n  margin-top: 2px;\n}\n.adb-diff-section {\n  display: flex;\n  flex-direction: column;\n  gap: 8px;\n  max-height: 360px;\n  overflow-y: auto;\n}\n.adb-diff-item {\n  padding: 10px 12px;\n  border-radius: 12px;\n  background: #ffffff;\n  border: 1px solid var(--rui-border-hairline);\n  display: flex;\n  flex-direction: column;\n  gap: 6px;\n}\n.adb-diff-line {\n  font-family: var(--rui-font-mono);\n  font-size: 12px;\n  padding: 3px 8px;\n  border-radius: 6px;\n}\n.adb-diff-line--add {\n  background: rgba(16, 185, 129, 0.12);\n  color: #047857;\n}\n.adb-diff-line--del {\n  background: rgba(239, 68, 68, 0.12);\n  color: #b91c1c;\n}\n.adb-diff-line--chg {\n  background: rgba(245, 158, 11, 0.14);\n  color: #b45309;\n}\n.adb-tunnel-box {\n  grid-column: 1 / -1;\n  padding: 12px;\n  border-radius: 12px;\n  background: #f8fafc;\n  border: 1px solid var(--rui-border-hairline);\n  display: grid;\n  grid-template-columns: repeat(2, minmax(0, 1fr));\n  gap: 10px;\n}\n';

  // src/panel/api.ts
  function getApiEndpoint() {
    const w = window;
    const port = Number(w.__AGY_DB_PORT__) || 18762;
    const token = String(w.__AGY_DB_TOKEN__ || "");
    return { baseUrl: `http://127.0.0.1:${port}`, token };
  }
  async function apiRequest(method, pathname, body) {
    const { baseUrl, token } = getApiEndpoint();
    const res = await fetch(`${baseUrl}${pathname}`, {
      method,
      headers: {
        "Content-Type": "application/json",
        ...token ? { "X-Agy-Db-Token": token } : {}
      },
      body: body !== void 0 ? JSON.stringify(body) : void 0
    });
    const data = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
    if (!res.ok && !data.needsConfirmation) {
      throw new Error(data.error || `\u8BF7\u6C42\u5931\u8D25 (${res.status})`);
    }
    return data;
  }

  // src/panel/state.ts
  var queryTabSeq = 1;
  function createQueryTab(title, query = "") {
    const id = `qtab-${Date.now()}-${queryTabSeq++}`;
    return {
      id,
      title: title || `\u67E5\u8BE2 ${queryTabSeq - 1}`,
      query,
      loading: false,
      result: null,
      explainResult: null,
      error: "",
      viewMode: "table"
    };
  }
  function getActiveQueryTab(state) {
    let found = state.queryTabs.find((t) => t.id === state.activeQueryTabId);
    if (!found) {
      if (state.queryTabs.length === 0) {
        found = createQueryTab("\u67E5\u8BE2 1", state.queryText || "");
        state.queryTabs.push(found);
      } else {
        found = state.queryTabs[0];
      }
      state.activeQueryTabId = found.id;
    }
    return found;
  }
  function loadSavedPref(key, fallback) {
    try {
      const raw = localStorage.getItem(`agy_db:${key}`);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch {
      return fallback;
    }
  }
  function savePref(key, val) {
    try {
      localStorage.setItem(`agy_db:${key}`, JSON.stringify(val));
    } catch {
    }
  }
  function createInitialState() {
    const firstTab = createQueryTab("\u67E5\u8BE2 1", "");
    return {
      isOpen: false,
      sidebarCollapsed: loadSavedPref("sidebarCollapsed", false),
      connections: [],
      activeConnId: loadSavedPref("activeConnId", ""),
      databases: [],
      activeDatabase: "",
      tables: [],
      tableSearch: "",
      tableListScrollTop: 0,
      activeTable: "",
      activeTab: loadSavedPref("activeTab", "data"),
      page: 1,
      pageSize: loadSavedPref("pageSize", 50),
      sortBy: "",
      sortDir: "",
      dataSearch: "",
      dataWhere: "",
      preview: null,
      previewLoading: false,
      previewError: "",
      maskOverride: null,
      stickyFirstCol: loadSavedPref("stickyFirstCol", false),
      hiddenColsByTable: loadSavedPref("hiddenColsByTable", {}),
      colWidthsByTable: loadSavedPref("colWidthsByTable", {}),
      selectedRowIndices: /* @__PURE__ */ new Set(),
      schemaInfo: null,
      schemaLoading: false,
      schemaError: "",
      schemaColumnsCache: {},
      queryTabs: [firstTab],
      activeQueryTabId: firstTab.id,
      queryText: "",
      queryLoading: false,
      queryResult: null,
      queryError: "",
      queryViewMode: "table",
      history: [],
      serviceStatus: ""
    };
  }

  // src/panel/utils.ts
  var DRIVER_META = {
    sqlite: {
      label: "SQLite",
      shortLabel: "SQLite",
      defaultPort: 0,
      badgeVariant: "brand",
      placeholder: "SELECT * FROM sqlite_master WHERE type IN ('table','view');",
      snippets: [
        { label: "\u8868\u6E05\u5355", query: "SELECT name, type, sql FROM sqlite_master WHERE type IN ('table','view') ORDER BY name;" },
        { label: "\u5B8C\u6574\u6027\u68C0\u67E5", query: "PRAGMA quick_check;" },
        { label: "\u6570\u636E\u5E93\u5217\u8868", query: "PRAGMA database_list;" }
      ]
    },
    mysql: {
      label: "MySQL / MariaDB",
      shortLabel: "MySQL",
      defaultPort: 3306,
      badgeVariant: "info",
      placeholder: "SHOW TABLES;",
      snippets: [
        { label: "\u5F53\u524D\u7248\u672C", query: "SELECT VERSION() AS version, DATABASE() AS current_db;" },
        { label: "\u5168\u90E8\u8868", query: "SHOW FULL TABLES;" },
        { label: "\u8FDB\u7A0B\u5217\u8868", query: "SHOW PROCESSLIST;" }
      ]
    },
    postgres: {
      label: "PostgreSQL",
      shortLabel: "PG",
      defaultPort: 5432,
      badgeVariant: "success",
      placeholder: "SELECT table_schema, table_name FROM information_schema.tables WHERE table_schema NOT IN ('pg_catalog','information_schema') LIMIT 50;",
      snippets: [
        { label: "\u7248\u672C\u4E0E\u5E93", query: "SELECT version(), current_database(), current_schema();" },
        { label: "\u8868\u7EDF\u8BA1", query: "SELECT schemaname, relname, n_live_tup FROM pg_stat_user_tables ORDER BY n_live_tup DESC LIMIT 50;" },
        { label: "\u5E93\u5927\u5C0F", query: "SELECT datname, pg_size_pretty(pg_database_size(datname)) AS size FROM pg_database WHERE datistemplate = false;" }
      ]
    },
    mongodb: {
      label: "MongoDB",
      shortLabel: "Mongo",
      defaultPort: 27017,
      badgeVariant: "warning",
      placeholder: '{\n  "collection": "users",\n  "op": "find",\n  "filter": {},\n  "sort": { "_id": -1 },\n  "limit": 50\n}',
      snippets: [
        { label: "\u96C6\u5408\u6E05\u5355", query: '{\n  "op": "listCollections"\n}' },
        { label: "Find \u67E5\u8BE2", query: '{\n  "collection": "users",\n  "op": "find",\n  "filter": {},\n  "limit": 20\n}' },
        { label: "Aggregate \u7EDF\u8BA1", query: '{\n  "collection": "users",\n  "op": "aggregate",\n  "pipeline": [{ "$limit": 20 }]\n}' },
        { label: "Count \u8BA1\u6570", query: '{\n  "collection": "users",\n  "op": "count",\n  "filter": {}\n}' }
      ]
    },
    redis: {
      label: "Redis",
      shortLabel: "Redis",
      defaultPort: 6379,
      badgeVariant: "danger",
      placeholder: "SCAN 0 MATCH * COUNT 50",
      snippets: [
        { label: "DBSIZE", query: "DBSIZE" },
        { label: "SCAN 50", query: "SCAN 0 MATCH * COUNT 50" },
        { label: "INFO keyspace", query: "INFO keyspace" },
        { label: "INFO server", query: "INFO server" }
      ]
    }
  };
  function getDriverBadgeVariant(type) {
    if (type === "mysql") return "brand";
    return DRIVER_META[type]?.badgeVariant || "neutral";
  }
  function formatBytes(bytes) {
    if (bytes === null || bytes === void 0 || !Number.isFinite(Number(bytes))) return "\u2014";
    const b = Number(bytes);
    if (b < 1024) return `${b} B`;
    if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
    if (b < 1024 * 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(2)} MB`;
    return `${(b / (1024 * 1024 * 1024)).toFixed(2)} GB`;
  }
  function formatTime(ts) {
    if (!ts) return "";
    try {
      return new Date(ts).toLocaleString("zh-CN", { hour12: false });
    } catch {
      return String(ts);
    }
  }
  async function copyText(text, label = "\u5185\u5BB9") {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`\u5DF2\u590D\u5236${label}`);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        toast.success(`\u5DF2\u590D\u5236${label}`);
      } catch {
        toast.error("\u590D\u5236\u5931\u8D25\uFF0C\u8BF7\u68C0\u67E5\u526A\u8D34\u677F\u6743\u9650");
      } finally {
        ta.remove();
      }
    }
  }
  function downloadBlob(filename, content, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1e3);
  }
  function exportRowsAsJson(filename, rows) {
    downloadBlob(filename, JSON.stringify(rows, null, 2), "application/json;charset=utf-8");
    toast.success(`\u5DF2\u5BFC\u51FA ${rows.length} \u6761\u8BB0\u5F55 (JSON)`);
  }
  function exportRowsAsCsv(filename, columns, rows) {
    const escCsv = (val) => {
      if (val === null || val === void 0) return "";
      const str = typeof val === "object" ? JSON.stringify(val) : String(val);
      if (/[",\r\n]/.test(str)) return `"${str.replace(/"/g, '""')}"`;
      return str;
    };
    const header = columns.map((c) => escCsv(c.title || c.key)).join(",");
    const body = rows.map((r) => columns.map((c) => escCsv(r[c.key])).join(",")).join("\n");
    downloadBlob(filename, "\uFEFF" + header + "\n" + body, "text/csv;charset=utf-8");
    toast.success(`\u5DF2\u5BFC\u51FA ${rows.length} \u6761\u8BB0\u5F55 (CSV)`);
  }
  function formatCellText(val) {
    if (val === null || val === void 0) return "";
    if (typeof val === "object") {
      try {
        return JSON.stringify(val);
      } catch {
        return String(val);
      }
    }
    return String(val);
  }
  function renderRichDataTable(opts) {
    const activeCols = opts.visibleColumns && opts.visibleColumns.length > 0 ? opts.columns.filter((c) => opts.visibleColumns.includes(c.key)) : opts.columns;
    const displayCols = activeCols.length > 0 ? activeCols : opts.columns;
    const tableCols = displayCols.map((c) => ({
      key: c.key,
      title: c.pk ? `${c.title} (PK)` : c.title,
      sortable: opts.sortable !== false && c.sortable !== false
    }));
    const normalizedRows = opts.rows.map((r) => {
      const out = {};
      for (const c of displayCols) {
        const v = r[c.key];
        if (v === null || v === void 0) out[c.key] = null;
        else if (typeof v === "object") out[c.key] = formatCellText(v);
        else out[c.key] = v;
      }
      return out;
    });
    const tableInst = createTable({
      columns: tableCols,
      data: normalizedRows,
      striped: true,
      emptyText: opts.emptyText || "\u6682\u65E0\u6570\u636E",
      sortState: opts.onSortChange ? { key: opts.sortBy || "", dir: opts.sortDir || "" } : void 0,
      onSortChange: opts.onSortChange
    });
    const theadRow = tableInst.el.querySelector("thead tr");
    const tbodyRows = Array.from(tableInst.el.querySelectorAll("tbody tr"));
    const dataThs = Array.from(tableInst.el.querySelectorAll("thead th"));
    dataThs.forEach((th, colIdx) => {
      const col = displayCols[colIdx];
      if (!col) return;
      const savedW = opts.columnWidths?.[col.key];
      if (savedW && savedW >= 60) {
        th.style.width = `${savedW}px`;
        th.style.minWidth = `${savedW}px`;
      }
      if (opts.onColumnClick) {
        const lbl = th.querySelector(".th-label");
        if (lbl) {
          lbl.dataset.colInsert = "true";
          lbl.setAttribute("data-tooltip", opts.columnTooltip || "\u70B9\u51FB\u5C06\u8BE5\u5B57\u6BB5\u586B\u5165 WHERE \u6761\u4EF6");
          lbl.addEventListener("click", (e) => {
            e.preventDefault();
            e.stopPropagation();
            opts.onColumnClick(col.key);
          });
        }
      }
      if (opts.onColumnResize) {
        const resizer = document.createElement("span");
        resizer.className = "adb-col-resizer";
        resizer.title = "\u62D6\u62FD\u8C03\u6574\u5217\u5BBD";
        resizer.addEventListener("click", (e) => {
          e.preventDefault();
          e.stopPropagation();
        });
        resizer.addEventListener("mousedown", (e) => {
          e.preventDefault();
          e.stopPropagation();
          const startX = e.clientX;
          const startW = Math.max(60, Math.round(th.getBoundingClientRect().width));
          resizer.classList.add("is-resizing");
          let lastW = startW;
          const onMove = (me) => {
            lastW = Math.max(60, Math.min(720, Math.round(startW + (me.clientX - startX))));
            th.style.width = `${lastW}px`;
            th.style.minWidth = `${lastW}px`;
          };
          const onUp = () => {
            resizer.classList.remove("is-resizing");
            window.removeEventListener("mousemove", onMove);
            window.removeEventListener("mouseup", onUp);
            opts.onColumnResize(col.key, lastW);
          };
          window.addEventListener("mousemove", onMove);
          window.addEventListener("mouseup", onUp);
        });
        th.appendChild(resizer);
      }
      if (opts.stickyFirstCol && colIdx === 0) {
        th.classList.add(opts.selectable ? "adb-sticky-col-2" : "adb-sticky-col");
      }
    });
    let clickTimer = null;
    tbodyRows.forEach((tr, rowIdx) => {
      if (opts.rows.length === 0) return;
      const rawRow = opts.rows[rowIdx];
      const tds = Array.from(tr.querySelectorAll("td"));
      displayCols.forEach((col, colIdx) => {
        const td = tds[colIdx];
        if (!td) return;
        const savedW = opts.columnWidths?.[col.key];
        if (savedW && savedW >= 60) {
          td.style.maxWidth = `${savedW}px`;
        }
        if (opts.stickyFirstCol && colIdx === 0) {
          td.classList.add(opts.selectable ? "adb-sticky-col-2" : "adb-sticky-col");
        }
        const rawVal = rawRow?.[col.key];
        const renderCellStatic = (val) => {
          td.innerHTML = "";
          if (val === null || val === void 0) {
            const chip = document.createElement("span");
            chip.className = "adb-null-chip";
            chip.textContent = "NULL";
            td.appendChild(chip);
            td.removeAttribute("data-tooltip");
          } else {
            const displayStr = formatCellText(val);
            td.textContent = displayStr;
            if (displayStr.length > 48) {
              td.setAttribute("data-tooltip", displayStr.slice(0, 320) + (displayStr.length > 320 ? "\u2026" : ""));
            } else {
              td.removeAttribute("data-tooltip");
            }
          }
        };
        if (rawVal === null || rawVal === void 0) {
          renderCellStatic(null);
        } else {
          const displayStr = formatCellText(rawVal);
          if (displayStr.length > 48) {
            td.setAttribute("data-tooltip", displayStr.slice(0, 320) + (displayStr.length > 320 ? "\u2026" : ""));
          }
        }
        if (opts.editable && opts.onCellSave && rawRow) {
          td.classList.add("adb-cell-editable");
          td.addEventListener("dblclick", (e) => {
            e.preventDefault();
            e.stopPropagation();
            if (clickTimer !== null) {
              window.clearTimeout(clickTimer);
              clickTimer = null;
            }
            if (td.querySelector("input.adb-inline-input")) return;
            const origVal = rawRow[col.key];
            const origText = origVal === null || origVal === void 0 ? "" : formatCellText(origVal);
            const inp = document.createElement("input");
            inp.type = "text";
            inp.className = "adb-inline-input";
            inp.value = origText;
            inp.placeholder = "\u8F93\u5165\u65B0\u503C (\u8F93\u5165 NULL \u7F6E\u7A7A)";
            td.innerHTML = "";
            td.appendChild(inp);
            inp.focus();
            inp.select();
            let settled = false;
            const restore = () => {
              if (settled) return;
              settled = true;
              renderCellStatic(origVal);
            };
            const commit = async () => {
              if (settled) return;
              const rawNext = inp.value;
              if (rawNext === origText && origVal !== null && origVal !== void 0) {
                restore();
                return;
              }
              settled = true;
              let coerced = rawNext;
              if (rawNext === "NULL") {
                coerced = null;
              } else if (typeof origVal === "number" && rawNext.trim() !== "" && Number.isFinite(Number(rawNext))) {
                coerced = Number(rawNext);
              } else if (typeof origVal === "boolean" && (rawNext === "true" || rawNext === "false")) {
                coerced = rawNext === "true";
              } else if (origVal !== null && typeof origVal === "object") {
                try {
                  coerced = JSON.parse(rawNext);
                } catch {
                  coerced = rawNext;
                }
              }
              inp.disabled = true;
              try {
                await opts.onCellSave(rawRow, rowIdx, col.key, coerced);
              } catch (err) {
                toast.error(err.message || "\u66F4\u65B0\u5931\u8D25");
                renderCellStatic(origVal);
              }
            };
            inp.addEventListener("click", (ce) => ce.stopPropagation());
            inp.addEventListener("dblclick", (ce) => ce.stopPropagation());
            inp.addEventListener("keydown", (ke) => {
              if (ke.key === "Enter") {
                ke.preventDefault();
                void commit();
              } else if (ke.key === "Escape") {
                ke.preventDefault();
                restore();
              }
            });
            inp.addEventListener("blur", () => {
              if (!settled) restore();
            });
          });
        }
      });
      if (opts.onRowClick && rawRow) {
        tr.addEventListener("click", (e) => {
          if (e.target?.closest("input, button, .adb-check-col, .adb-row-actions-col")) return;
          if (opts.editable) {
            if (clickTimer !== null) window.clearTimeout(clickTimer);
            clickTimer = window.setTimeout(() => {
              clickTimer = null;
              opts.onRowClick(rawRow, rowIdx);
            }, 190);
          } else {
            opts.onRowClick(rawRow, rowIdx);
          }
        });
      }
    });
    if (opts.selectable && theadRow) {
      const selected = opts.selectedIndices || /* @__PURE__ */ new Set();
      const checkTh = document.createElement("th");
      checkTh.className = opts.stickyFirstCol ? "adb-check-col adb-sticky-col" : "adb-check-col";
      const allCb = document.createElement("input");
      allCb.type = "checkbox";
      allCb.title = "\u5168\u9009\u5F53\u524D\u9875";
      allCb.checked = opts.rows.length > 0 && selected.size === opts.rows.length;
      allCb.indeterminate = selected.size > 0 && selected.size < opts.rows.length;
      allCb.addEventListener("click", (e) => e.stopPropagation());
      allCb.addEventListener("change", () => {
        const next = /* @__PURE__ */ new Set();
        if (allCb.checked) {
          for (let i = 0; i < opts.rows.length; i++) next.add(i);
        }
        opts.onSelectionChange?.(next);
      });
      checkTh.appendChild(allCb);
      theadRow.insertBefore(checkTh, theadRow.firstChild);
      if (opts.rows.length === 0) {
        const emptyTd = tableInst.el.querySelector("tbody td[colspan]");
        if (emptyTd) emptyTd.colSpan = emptyTd.colSpan + 1;
      } else {
        tbodyRows.forEach((tr, rowIdx) => {
          const td = document.createElement("td");
          td.className = opts.stickyFirstCol ? "adb-check-col adb-sticky-col" : "adb-check-col";
          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.checked = selected.has(rowIdx);
          cb.addEventListener("click", (e) => e.stopPropagation());
          cb.addEventListener("change", () => {
            const next = new Set(selected);
            if (cb.checked) next.add(rowIdx);
            else next.delete(rowIdx);
            opts.onSelectionChange?.(next);
          });
          td.appendChild(cb);
          tr.insertBefore(td, tr.firstChild);
        });
      }
    }
    if (opts.rowActions && theadRow) {
      const actTh = document.createElement("th");
      actTh.className = "adb-row-actions-col";
      actTh.textContent = "\u64CD\u4F5C";
      theadRow.appendChild(actTh);
      if (opts.rows.length === 0) {
        const emptyTd = tableInst.el.querySelector("tbody td[colspan]");
        if (emptyTd) emptyTd.colSpan = emptyTd.colSpan + 1;
      } else {
        tbodyRows.forEach((tr, rowIdx) => {
          const td = document.createElement("td");
          td.className = "adb-row-actions-col";
          td.addEventListener("click", (e) => e.stopPropagation());
          const content = opts.rowActions(opts.rows[rowIdx], rowIdx);
          if (content) td.appendChild(content);
          tr.appendChild(td);
        });
      }
    }
    return tableInst.el;
  }
  function createSmartPagination(opts) {
    const totalPages = Math.max(1, Math.ceil(opts.total / Math.max(1, opts.pageSize)));
    const page = Math.max(1, Math.min(totalPages, opts.page));
    const root = document.createElement("div");
    root.className = "rui-pagination";
    const makeBtn = (label, targetPage, disabled, active = false) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = active ? "rui-pagination__btn is-active" : "rui-pagination__btn";
      btn.disabled = disabled;
      if (typeof label === "string") btn.textContent = label;
      else btn.appendChild(label);
      if (!disabled && !active) {
        btn.addEventListener("click", () => opts.onChange(targetPage));
      }
      return btn;
    };
    root.appendChild(makeBtn(createIcon("chevron-left", { size: 14 }), page - 1, page <= 1));
    const pages = [];
    if (totalPages <= 7) {
      for (let i = 1; i <= totalPages; i++) pages.push(i);
    } else {
      pages.push(1);
      if (page > 3) pages.push("...");
      const start = Math.max(2, page - 1);
      const end = Math.min(totalPages - 1, page + 1);
      for (let i = start; i <= end; i++) pages.push(i);
      if (page < totalPages - 2) pages.push("...");
      pages.push(totalPages);
    }
    for (const p of pages) {
      if (p === "...") {
        const span = document.createElement("span");
        span.className = "rui-pagination__info";
        span.style.margin = "0 4px";
        span.textContent = "\u2026";
        root.appendChild(span);
      } else {
        root.appendChild(makeBtn(String(p), p, false, p === page));
      }
    }
    root.appendChild(makeBtn(createIcon("chevron-right", { size: 14 }), page + 1, page >= totalPages));
    const info = document.createElement("span");
    info.className = "rui-pagination__info";
    info.textContent = `\u7B2C ${page} / ${totalPages} \u9875 \xB7 \u5171 ${opts.total} \u6761`;
    root.appendChild(info);
    return root;
  }
  function openRowDetailDrawer(opts) {
    const wrap = document.createElement("div");
    wrap.className = "adb-portal-scope";
    wrap.style.display = "flex";
    wrap.style.flexDirection = "column";
    wrap.style.gap = "12px";
    const footer = document.createElement("div");
    footer.style.display = "flex";
    footer.style.gap = "8px";
    let editMode = false;
    const maskedSet = new Set(opts.maskedColumns || []);
    const keys = opts.columns.length > 0 ? opts.columns.map((c) => c.key) : Object.keys(opts.row);
    const jsonStr = JSON.stringify(opts.row, null, 2);
    const renderDrawerBody = () => {
      wrap.innerHTML = "";
      footer.innerHTML = "";
      if (!editMode) {
        const list2 = document.createElement("div");
        list2.style.display = "flex";
        list2.style.flexDirection = "column";
        list2.style.gap = "8px";
        for (const k of keys) {
          const val = opts.row[k];
          const colMeta = opts.columns.find((c) => c.key === k);
          const card = document.createElement("div");
          card.style.padding = "10px 12px";
          card.style.borderRadius = "12px";
          card.style.background = "#f8fafc";
          card.style.border = "1px solid var(--rui-border-hairline)";
          const head = document.createElement("div");
          head.style.display = "flex";
          head.style.alignItems = "center";
          head.style.justifyContent = "space-between";
          head.style.marginBottom = "6px";
          const labelWrap = document.createElement("div");
          labelWrap.style.display = "flex";
          labelWrap.style.alignItems = "center";
          labelWrap.style.gap = "6px";
          const lbl = document.createElement("strong");
          lbl.style.fontSize = "12.5px";
          lbl.textContent = k + (colMeta?.pk ? " (PK)" : "");
          labelWrap.appendChild(lbl);
          if (colMeta?.type) {
            const tp = document.createElement("span");
            tp.style.fontSize = "11px";
            tp.style.color = "var(--rui-text-muted)";
            tp.style.fontFamily = "var(--rui-font-mono)";
            tp.textContent = colMeta.type;
            labelWrap.appendChild(tp);
          }
          const cpBtn = createButton({
            label: "\u590D\u5236",
            variant: "ghost",
            size: "sm",
            onClick: () => void copyText(val === null || val === void 0 ? "NULL" : typeof val === "object" ? JSON.stringify(val, null, 2) : String(val), k)
          });
          head.append(labelWrap, cpBtn.el);
          const valBox = document.createElement("pre");
          valBox.className = "adb-code-pre";
          valBox.style.background = "#ffffff";
          valBox.style.maxHeight = "180px";
          valBox.textContent = val === null || val === void 0 ? "NULL" : typeof val === "object" ? JSON.stringify(val, null, 2) : String(val);
          if (val === null || val === void 0) {
            valBox.style.color = "#94a3b8";
            valBox.style.fontStyle = "italic";
          }
          card.append(head, valBox);
          list2.appendChild(card);
        }
        wrap.appendChild(list2);
        footer.appendChild(createButton({
          label: "\u590D\u5236\u5B8C\u6574 JSON",
          variant: "secondary",
          size: "sm",
          icon: "code-2",
          onClick: () => void copyText(jsonStr, "\u5B8C\u6574 JSON")
        }).el);
        if (opts.editable && opts.onSave) {
          footer.appendChild(createButton({
            label: "\u7F16\u8F91\u6B64\u884C",
            variant: "primary",
            size: "sm",
            icon: "pencil",
            onClick: () => {
              editMode = true;
              renderDrawerBody();
            }
          }).el);
        }
        return;
      }
      const statusBox = document.createElement("div");
      wrap.appendChild(statusBox);
      if (opts.isMongo) {
        const clone = { ...opts.row };
        delete clone._id;
        let docText = JSON.stringify(clone, null, 2);
        const hint = document.createElement("div");
        hint.style.fontSize = "12px";
        hint.style.color = "var(--rui-text-muted)";
        hint.textContent = `\u7F16\u8F91\u6587\u6863\u5B57\u6BB5\uFF08_id: ${String(opts.row._id ?? "")} \u4E0D\u53EF\u53D8\uFF09\uFF1A`;
        const editor = createInput({
          textarea: true,
          rows: 14,
          value: docText,
          className: "adb-sql-textarea",
          onInput: (v) => {
            docText = v;
          }
        });
        wrap.append(hint, editor.el);
        const cancelBtn2 = createButton({
          label: "\u53D6\u6D88",
          variant: "secondary",
          size: "sm",
          onClick: () => {
            editMode = false;
            renderDrawerBody();
          }
        });
        const saveBtn2 = createButton({
          label: "\u4FDD\u5B58\u6587\u6863",
          variant: "primary",
          size: "sm",
          icon: "check",
          onClick: async () => {
            let parsed;
            try {
              parsed = JSON.parse(docText);
            } catch (e) {
              statusBox.innerHTML = "";
              statusBox.appendChild(createAlert({ type: "error", title: "JSON \u683C\u5F0F\u9519\u8BEF", description: e.message }).el);
              return;
            }
            if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
              statusBox.innerHTML = "";
              statusBox.appendChild(createAlert({ type: "error", title: "\u6587\u6863\u5FC5\u987B\u662F JSON \u5BF9\u8C61" }).el);
              return;
            }
            saveBtn2.setLoading(true, "\u4FDD\u5B58\u4E2D...");
            try {
              await opts.onSave(parsed);
              drawer.close();
            } catch (err) {
              statusBox.innerHTML = "";
              statusBox.appendChild(createAlert({ type: "error", title: "\u4FDD\u5B58\u5931\u8D25", description: err.message }).el);
            } finally {
              saveBtn2.setLoading(false, "\u4FDD\u5B58\u6587\u6863");
            }
          }
        });
        footer.append(cancelBtn2.el, saveBtn2.el);
        return;
      }
      if (maskedSet.size > 0) {
        wrap.appendChild(createAlert({
          type: "warning",
          title: "\u5DF2\u8DF3\u8FC7\u8131\u654F\u5B57\u6BB5\u7F16\u8F91",
          description: `\u5F53\u524D\u5F00\u542F\u4E86\u654F\u611F\u5B57\u6BB5\u8131\u654F\uFF08${[...maskedSet].join(", ")}\uFF09\u3002\u5982\u9700\u4FEE\u6539\u8FD9\u4E9B\u5B57\u6BB5\uFF0C\u8BF7\u5148\u5728\u5DE5\u5177\u680F\u5173\u95ED\u300C\u8131\u654F\u300D\u3002`
        }).el);
      }
      const fieldControllers = [];
      const list = document.createElement("div");
      list.style.display = "flex";
      list.style.flexDirection = "column";
      list.style.gap = "10px";
      for (const k of keys) {
        const origVal = opts.row[k];
        const colMeta = opts.columns.find((c) => c.key === k);
        const isMasked = maskedSet.has(k);
        const card = document.createElement("div");
        card.style.padding = "10px 12px";
        card.style.borderRadius = "12px";
        card.style.background = "#f8fafc";
        card.style.border = "1px solid var(--rui-border-hairline)";
        card.style.display = "flex";
        card.style.flexDirection = "column";
        card.style.gap = "6px";
        const head = document.createElement("div");
        head.style.display = "flex";
        head.style.alignItems = "center";
        head.style.justifyContent = "space-between";
        const lbl = document.createElement("strong");
        lbl.style.fontSize = "12.5px";
        lbl.textContent = k + (colMeta?.pk ? " (PK)" : "") + (isMasked ? " \xB7 \u5DF2\u8131\u654F" : "");
        head.appendChild(lbl);
        let isNull = origVal === null || origVal === void 0;
        const origText = isNull ? "" : formatCellText(origVal);
        let currentText = origText;
        const nullCb = createCheckbox({
          checked: isNull,
          label: "NULL",
          disabled: isMasked,
          onChange: (checked) => {
            isNull = checked;
          }
        });
        head.appendChild(nullCb.el);
        const isLong = origText.length > 80 || origText.includes("\n");
        const inp = createInput({
          textarea: isLong,
          rows: isLong ? 3 : void 0,
          value: currentText,
          disabled: isMasked,
          placeholder: isMasked ? "\u8131\u654F\u4FDD\u62A4\u4E2D\uFF08\u4E0D\u53EF\u76F4\u63A5\u8986\u76D6\uFF09" : "\u8F93\u5165\u5B57\u6BB5\u503C",
          onInput: (v) => {
            currentText = v;
            if (v !== "" && isNull) {
              isNull = false;
              nullCb.setChecked(false);
            }
          }
        });
        card.append(head, inp.el);
        list.appendChild(card);
        if (!isMasked) {
          fieldControllers.push({
            key: k,
            origVal,
            getVal: () => {
              if (isNull) {
                return { changed: origVal !== null && origVal !== void 0, value: null };
              }
              if (currentText === origText && origVal !== null && origVal !== void 0) {
                return { changed: false, value: origVal };
              }
              let coerced = currentText;
              if (typeof origVal === "number" && currentText.trim() !== "" && Number.isFinite(Number(currentText))) {
                coerced = Number(currentText);
              } else if (typeof origVal === "boolean" && (currentText === "true" || currentText === "false")) {
                coerced = currentText === "true";
              } else if (origVal !== null && typeof origVal === "object") {
                try {
                  coerced = JSON.parse(currentText);
                } catch {
                  coerced = currentText;
                }
              }
              return { changed: true, value: coerced };
            }
          });
        }
      }
      wrap.appendChild(list);
      const cancelBtn = createButton({
        label: "\u53D6\u6D88",
        variant: "secondary",
        size: "sm",
        onClick: () => {
          editMode = false;
          renderDrawerBody();
        }
      });
      const saveBtn = createButton({
        label: "\u4FDD\u5B58\u4FEE\u6539",
        variant: "primary",
        size: "sm",
        icon: "check",
        onClick: async () => {
          const changes = {};
          for (const fc of fieldControllers) {
            const r = fc.getVal();
            if (r.changed) changes[fc.key] = r.value;
          }
          if (Object.keys(changes).length === 0) {
            toast.info("\u672A\u68C0\u6D4B\u5230\u5B57\u6BB5\u4FEE\u6539");
            editMode = false;
            renderDrawerBody();
            return;
          }
          saveBtn.setLoading(true, "\u4FDD\u5B58\u4E2D...");
          try {
            await opts.onSave(changes);
            drawer.close();
          } catch (err) {
            statusBox.innerHTML = "";
            statusBox.appendChild(createAlert({ type: "error", title: "\u66F4\u65B0\u5931\u8D25", description: err.message }).el);
          } finally {
            saveBtn.setLoading(false, "\u4FDD\u5B58\u4FEE\u6539");
          }
        }
      });
      footer.append(cancelBtn.el, saveBtn.el);
    };
    const drawer = createDrawer({
      title: opts.title,
      placement: "right",
      content: wrap,
      footer
    });
    renderDrawerBody();
    drawer.open();
  }

  // src/panel/views/connections.ts
  function openConnectionModal(opts) {
    const editing = opts.editing || null;
    let driverType = editing?.type || opts.presetType || "sqlite";
    let useUriMode = Boolean(editing?.hasUri && !editing?.host);
    let sslEnabled = Boolean(editing?.ssl);
    let readOnlyEnabled = editing ? editing.readOnly !== false : true;
    let maskSensitiveEnabled = editing ? editing.maskSensitive !== false : true;
    const origTunnel = editing?.sshTunnel;
    let sshEnabled = Boolean(origTunnel?.enabled);
    let sshAgyServer = origTunnel?.agySshServer || "";
    let sshHost = origTunnel?.host || "";
    let sshPort = String(origTunnel?.port || 22);
    let sshUser = origTunnel?.username || "";
    let sshPassword = "";
    let sshKeyPath = origTunnel?.privateKeyPath || "";
    let sshPassphrase = "";
    let agySshServers = [];
    let sshServersLoaded = false;
    const formWrap = document.createElement("div");
    formWrap.className = "adb-portal-scope";
    formWrap.style.display = "flex";
    formWrap.style.flexDirection = "column";
    formWrap.style.gap = "12px";
    const statusHost = document.createElement("div");
    const fieldsHost = document.createElement("div");
    fieldsHost.className = "adb-form-grid";
    const scanHost = document.createElement("div");
    let nameVal = editing?.name || "";
    let groupVal = editing?.group || "\u9ED8\u8BA4";
    let hostVal = editing?.host || "127.0.0.1";
    let portVal = String(editing?.port || DRIVER_META[driverType].defaultPort || "");
    let userVal = editing?.user || (driverType === "postgres" ? "postgres" : driverType === "mysql" ? "root" : "");
    let passwordVal = "";
    let dbVal = editing?.database || (driverType === "redis" ? "0" : driverType === "postgres" ? "postgres" : "");
    let filePathVal = editing?.filePath || "";
    let authSourceVal = editing?.authSource || "";
    let uriVal = "";
    const setStatusAlert = (type, title, desc = "") => {
      statusHost.innerHTML = "";
      statusHost.appendChild(createAlert({ type, title, description: desc }).el);
    };
    const renderFormFields = () => {
      fieldsHost.innerHTML = "";
      scanHost.innerHTML = "";
      const typeField = document.createElement("div");
      typeField.className = "adb-field";
      const typeLbl = document.createElement("label");
      typeLbl.textContent = "\u6570\u636E\u5E93\u7C7B\u578B";
      const typeSel = createSelect({
        fullWidth: true,
        searchable: false,
        value: driverType,
        options: [
          { value: "sqlite", label: "SQLite\uFF08\u672C\u5730\u6587\u4EF6\uFF09" },
          { value: "mysql", label: "MySQL / MariaDB" },
          { value: "postgres", label: "PostgreSQL" },
          { value: "mongodb", label: "MongoDB" },
          { value: "redis", label: "Redis" }
        ],
        onChange: (next) => {
          const nextType = next;
          driverType = nextType;
          if (!editing) {
            portVal = DRIVER_META[nextType].defaultPort ? String(DRIVER_META[nextType].defaultPort) : "";
            if (nextType === "postgres" && (!userVal || userVal === "root")) userVal = "postgres";
            if (nextType === "mysql" && (!userVal || userVal === "postgres")) userVal = "root";
            if (nextType === "redis" && !dbVal) dbVal = "0";
            if (nextType === "postgres" && !dbVal) dbVal = "postgres";
          }
          renderFormFields();
        }
      });
      typeField.append(typeLbl, typeSel.el);
      fieldsHost.appendChild(typeField);
      const nameField = document.createElement("div");
      nameField.className = "adb-field";
      const nameLbl = document.createElement("label");
      nameLbl.textContent = "\u8FDE\u63A5\u540D\u79F0";
      const nameInput = createInput({
        value: nameVal,
        placeholder: "\u4F8B\u5982\uFF1A\u672C\u5730\u4E1A\u52A1\u5E93 / \u6D4B\u8BD5 Redis",
        onInput: (v) => {
          nameVal = v;
        }
      });
      nameField.append(nameLbl, nameInput.el);
      fieldsHost.appendChild(nameField);
      if (driverType === "sqlite") {
        const pathField = document.createElement("div");
        pathField.className = "adb-field adb-field--full";
        const pathLbl = document.createElement("label");
        pathLbl.textContent = "SQLite \u6587\u4EF6\u8DEF\u5F84";
        const row = document.createElement("div");
        row.style.display = "flex";
        row.style.gap = "8px";
        const pathInput = createInput({
          value: filePathVal,
          placeholder: "\u4F8B\u5982\uFF1AD:\\data\\app.db",
          onInput: (v) => {
            filePathVal = v;
          }
        });
        pathInput.el.style.flex = "1";
        const scanBtn = createButton({
          label: "\u626B\u63CF\u672C\u5730\u6587\u4EF6",
          variant: "soft",
          size: "sm",
          icon: "search",
          onClick: async () => {
            scanBtn.setLoading(true, "\u626B\u63CF\u4E2D...");
            try {
              const dir = filePathVal && !/\.(db|sqlite|sqlite3|db3)$/i.test(filePathVal) ? filePathVal : void 0;
              const res = await apiRequest(
                "POST",
                "/api/connections/scan-sqlite",
                { dir }
              );
              scanHost.innerHTML = "";
              if (!res.files || res.files.length === 0) {
                scanHost.appendChild(createAlert({
                  type: "info",
                  title: "\u672A\u626B\u63CF\u5230 .db / .sqlite \u6587\u4EF6",
                  description: "\u53EF\u76F4\u63A5\u5728\u4E0A\u65B9\u8F93\u5165\u6846\u586B\u5165\u5B8C\u6574\u8DEF\u5F84\uFF0C\u6216\u5148\u5728\u8DEF\u5F84\u6846\u586B\u5165\u7236\u76EE\u5F55\u518D\u70B9\u51FB\u626B\u63CF\u3002"
                }).el);
                return;
              }
              const list = document.createElement("div");
              list.className = "adb-scan-list";
              for (const f of res.files) {
                const item = document.createElement("div");
                item.className = "adb-scan-item";
                const left = document.createElement("div");
                left.style.minWidth = "0";
                const n = document.createElement("div");
                n.style.fontWeight = "600";
                n.style.fontSize = "12.5px";
                n.textContent = f.name;
                const p = document.createElement("div");
                p.style.fontSize = "11px";
                p.style.fontFamily = "var(--rui-font-mono)";
                p.style.color = "var(--rui-text-muted)";
                p.style.overflow = "hidden";
                p.style.textOverflow = "ellipsis";
                p.textContent = f.filePath;
                left.append(n, p);
                const sz = document.createElement("span");
                sz.style.fontSize = "11.5px";
                sz.style.color = "var(--rui-text-muted)";
                sz.textContent = formatBytes(f.sizeBytes);
                item.append(left, sz);
                item.addEventListener("click", () => {
                  filePathVal = f.filePath;
                  pathInput.setValue(f.filePath);
                  if (!nameVal) {
                    nameVal = f.name.replace(/\.(db|sqlite|sqlite3|db3)$/i, "");
                    nameInput.setValue(nameVal);
                  }
                  scanHost.innerHTML = "";
                });
                list.appendChild(item);
              }
              scanHost.appendChild(list);
            } catch (err) {
              toast.error(err.message);
            } finally {
              scanBtn.setLoading(false, "\u626B\u63CF\u672C\u5730\u6587\u4EF6");
            }
          }
        });
        row.append(pathInput.el, scanBtn.el);
        pathField.append(pathLbl, row);
        fieldsHost.appendChild(pathField);
      } else {
        const modeRow = document.createElement("div");
        modeRow.className = "adb-field adb-field--full";
        const uriSwitch = createSwitch({
          checked: useUriMode,
          label: "\u4F7F\u7528\u8FDE\u63A5 URI\uFF08Connection String\uFF09",
          onChange: (checked) => {
            useUriMode = checked;
            renderFormFields();
          }
        });
        modeRow.appendChild(uriSwitch.el);
        fieldsHost.appendChild(modeRow);
        if (useUriMode) {
          const uriField = document.createElement("div");
          uriField.className = "adb-field adb-field--full";
          const uriLbl = document.createElement("label");
          uriLbl.textContent = editing?.hasUri ? "\u8FDE\u63A5 URI\uFF08\u7559\u7A7A\u4FDD\u6301\u5DF2\u4FDD\u5B58\u51ED\u636E\u4E0D\u53D8\uFF09" : "\u8FDE\u63A5 URI";
          const uriInput = createInput({
            value: uriVal,
            placeholder: editing?.uriMasked || `${driverType}://user:password@127.0.0.1:${DRIVER_META[driverType].defaultPort}`,
            onInput: (v) => {
              uriVal = v;
            }
          });
          uriField.append(uriLbl, uriInput.el);
          fieldsHost.appendChild(uriField);
        } else {
          const addField = (label, val, placeholder, onInput, inputType = "text", full = false) => {
            const f = document.createElement("div");
            f.className = full ? "adb-field adb-field--full" : "adb-field";
            const l = document.createElement("label");
            l.textContent = label;
            const inp = createInput({ value: val, placeholder, type: inputType, onInput });
            f.append(l, inp.el);
            fieldsHost.appendChild(f);
          };
          addField("\u4E3B\u673A\u5730\u5740", hostVal, "127.0.0.1", (v) => {
            hostVal = v;
          });
          addField("\u7AEF\u53E3", portVal, String(DRIVER_META[driverType].defaultPort), (v) => {
            portVal = v;
          });
          addField(
            driverType === "redis" ? "\u7528\u6237\u540D\uFF08\u53EF\u9009\uFF0CRedis 6+ ACL\uFF09" : "\u7528\u6237\u540D",
            userVal,
            driverType === "mongodb" ? "\u53EF\u9009" : "\u7528\u6237\u540D",
            (v) => {
              userVal = v;
            }
          );
          addField(
            editing?.hasPassword ? "\u5BC6\u7801\uFF08\u7559\u7A7A\u4FDD\u6301\u5DF2\u4FDD\u5B58\u5BC6\u7801\uFF09" : "\u5BC6\u7801",
            passwordVal,
            editing?.hasPassword ? "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\uFF08\u5DF2\u52A0\u5BC6\u4FDD\u5B58\uFF09" : "\u53EF\u9009",
            (v) => {
              passwordVal = v;
            },
            "password"
          );
          addField(
            driverType === "redis" ? "DB \u7D22\u5F15 (0-15)" : "\u9ED8\u8BA4\u6570\u636E\u5E93",
            dbVal,
            driverType === "redis" ? "0" : driverType === "mongodb" ? "admin / test" : "\u6570\u636E\u5E93\u540D\u79F0",
            (v) => {
              dbVal = v;
            }
          );
          if (driverType === "mongodb") {
            addField("Auth Source\uFF08\u53EF\u9009\uFF09", authSourceVal, "admin", (v) => {
              authSourceVal = v;
            });
          } else {
            addField("\u5206\u7EC4\uFF08\u53EF\u9009\uFF09", groupVal, "\u9ED8\u8BA4", (v) => {
              groupVal = v;
            });
          }
        }
        const sslRow = document.createElement("div");
        sslRow.className = "adb-field adb-field--full";
        sslRow.appendChild(createSwitch({
          checked: sslEnabled,
          label: "\u542F\u7528 SSL / TLS \u52A0\u5BC6\u8FDE\u63A5",
          onChange: (v) => {
            sslEnabled = v;
          }
        }).el);
        fieldsHost.appendChild(sslRow);
        const sshRow = document.createElement("div");
        sshRow.className = "adb-field adb-field--full";
        sshRow.appendChild(createSwitch({
          checked: sshEnabled,
          label: "\u901A\u8FC7 SSH \u96A7\u9053\u8F6C\u53D1\uFF08\u590D\u7528 agy-ssh \u670D\u52A1\u5668\u6216\u81EA\u5B9A\u4E49 SSH \u8DF3\u677F\u673A\uFF09",
          onChange: (v) => {
            sshEnabled = v;
            renderFormFields();
          }
        }).el);
        fieldsHost.appendChild(sshRow);
        if (sshEnabled) {
          const tBox = document.createElement("div");
          tBox.className = "adb-tunnel-box";
          const srvField = document.createElement("div");
          srvField.className = "adb-field adb-field--full";
          const srvLbl = document.createElement("label");
          srvLbl.textContent = "SSH \u8DF3\u677F\u6765\u6E90";
          const srvOpts = [
            { value: "", label: "\u81EA\u5B9A\u4E49 SSH \u8DF3\u677F\u673A\uFF08\u624B\u52A8\u586B\u5199\u4E3B\u673A\u4E0E\u51ED\u636E\uFF09" },
            ...agySshServers.map((s) => ({
              value: s.name,
              label: `[agy-ssh] ${s.name} (${s.user ? `${s.user}@` : ""}${s.hostname}:${s.port})`
            }))
          ];
          const srvSel = createSelect({
            fullWidth: true,
            searchable: agySshServers.length > 5,
            value: sshAgyServer,
            options: srvOpts,
            onChange: (val) => {
              sshAgyServer = val;
              renderFormFields();
            }
          });
          srvField.append(srvLbl, srvSel.el);
          tBox.appendChild(srvField);
          if (sshAgyServer) {
            const tip = document.createElement("div");
            tip.className = "adb-field adb-field--full";
            tip.style.fontSize = "12px";
            tip.style.color = "var(--rui-text-muted)";
            tip.textContent = `\u8FDE\u63A5\u65F6\u5C06\u81EA\u52A8\u590D\u7528 ~/.agy-ssh \u4E2D\u300C${sshAgyServer}\u300D\u7684\u670D\u52A1\u5668\u914D\u7F6E\u4E0E\u52A0\u5BC6\u51ED\u636E\uFF0C\u5EFA\u7ACB\u672C\u5730\u968F\u673A\u7AEF\u53E3\u5B89\u5168\u8F6C\u53D1\u3002`;
            tBox.appendChild(tip);
          } else {
            const addSshField = (label, val, placeholder, onInput, inputType = "text", full = false) => {
              const f = document.createElement("div");
              f.className = full ? "adb-field adb-field--full" : "adb-field";
              const l = document.createElement("label");
              l.textContent = label;
              const inp = createInput({ value: val, placeholder, type: inputType, onInput });
              f.append(l, inp.el);
              tBox.appendChild(f);
            };
            addSshField("SSH \u8DF3\u677F\u4E3B\u673A", sshHost, "\u5982 10.0.0.10 \u6216 bastion.example.com", (v) => {
              sshHost = v;
            });
            addSshField("SSH \u7AEF\u53E3", sshPort, "22", (v) => {
              sshPort = v;
            });
            addSshField("SSH \u7528\u6237\u540D", sshUser, "root / ubuntu", (v) => {
              sshUser = v;
            });
            addSshField(
              origTunnel?.hasPassword ? "SSH \u5BC6\u7801\uFF08\u7559\u7A7A\u4FDD\u6301\u5DF2\u4FDD\u5B58\uFF09" : "SSH \u5BC6\u7801\uFF08\u4E0E\u79C1\u94A5\u4E8C\u9009\u4E00\uFF09",
              sshPassword,
              origTunnel?.hasPassword ? "\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022\uFF08\u5DF2\u52A0\u5BC6\u4FDD\u5B58\uFF09" : "\u53EF\u9009",
              (v) => {
                sshPassword = v;
              },
              "password"
            );
            addSshField("\u79C1\u94A5\u8DEF\u5F84\uFF08\u53EF\u9009\uFF09", sshKeyPath, "~/.ssh/id_ed25519", (v) => {
              sshKeyPath = v;
            });
            addSshField(
              origTunnel?.hasPassphrase ? "\u79C1\u94A5\u53E3\u4EE4\uFF08\u7559\u7A7A\u4FDD\u6301\u5DF2\u4FDD\u5B58\uFF09" : "\u79C1\u94A5\u53E3\u4EE4\uFF08\u53EF\u9009\uFF09",
              sshPassphrase,
              "\u65E0\u53E3\u4EE4\u53EF\u7559\u7A7A",
              (v) => {
                sshPassphrase = v;
              },
              "password"
            );
          }
          fieldsHost.appendChild(tBox);
        }
      }
      const roRow = document.createElement("div");
      roRow.className = "adb-field adb-field--full";
      roRow.appendChild(createSwitch({
        checked: readOnlyEnabled,
        label: "\u53EA\u8BFB\u4FDD\u62A4\u6A21\u5F0F\uFF08\u63A8\u8350\uFF1A\u4EC5\u5141\u8BB8\u6D4F\u89C8\u4E0E\u53EA\u8BFB\u67E5\u8BE2\uFF0C\u5F7B\u5E95\u62E6\u622A\u5199\u5165/DDL\uFF09",
        onChange: (v) => {
          readOnlyEnabled = v;
        }
      }).el);
      fieldsHost.appendChild(roRow);
      const maskRow = document.createElement("div");
      maskRow.className = "adb-field adb-field--full";
      maskRow.appendChild(createSwitch({
        checked: maskSensitiveEnabled,
        label: "\u654F\u611F\u5217\u81EA\u52A8\u8131\u654F\uFF08\u81EA\u52A8\u906E\u853D password / secret / token / phone / id_card \u7B49\u5217\uFF0C\u4FDD\u62A4\u9690\u79C1\u4E0E AI \u4E0A\u4E0B\u6587\uFF09",
        onChange: (v) => {
          maskSensitiveEnabled = v;
        }
      }).el);
      fieldsHost.appendChild(maskRow);
    };
    renderFormFields();
    formWrap.append(statusHost, fieldsHost, scanHost);
    if (!sshServersLoaded) {
      sshServersLoaded = true;
      void apiRequest("GET", "/api/ssh-servers").then((res) => {
        agySshServers = res.servers || [];
        if (sshEnabled) renderFormFields();
      }).catch(() => {
      });
    }
    const collectPayload = () => ({
      ...editing ? { id: editing.id } : {},
      name: nameVal.trim(),
      type: driverType,
      group: groupVal.trim() || "\u9ED8\u8BA4",
      host: hostVal.trim() || "127.0.0.1",
      port: portVal ? Number(portVal) : DRIVER_META[driverType].defaultPort,
      user: userVal.trim(),
      ...passwordVal ? { password: passwordVal } : {},
      database: dbVal.trim(),
      filePath: filePathVal.trim(),
      authSource: authSourceVal.trim(),
      ...useUriMode && uriVal.trim() ? { uri: uriVal.trim() } : {},
      ...!useUriMode && editing?.hasUri ? { clearUri: true } : {},
      ssl: sslEnabled,
      readOnly: readOnlyEnabled,
      maskSensitive: maskSensitiveEnabled,
      sshTunnel: driverType === "sqlite" || !sshEnabled ? { enabled: false } : {
        enabled: true,
        agySshServer: sshAgyServer.trim(),
        host: sshHost.trim(),
        port: Number(sshPort) || 22,
        username: sshUser.trim(),
        privateKeyPath: sshKeyPath.trim(),
        ...sshPassword ? { password: sshPassword } : {},
        ...sshPassphrase ? { passphrase: sshPassphrase } : {}
      }
    });
    const footer = document.createElement("div");
    footer.style.display = "flex";
    footer.style.alignItems = "center";
    footer.style.justifyContent = "space-between";
    footer.style.width = "100%";
    const testBtn = createButton({
      label: "\u6D4B\u8BD5\u8FDE\u63A5",
      variant: "soft",
      size: "sm",
      icon: "zap",
      onClick: async () => {
        const payload = collectPayload();
        testBtn.setLoading(true, "\u6D4B\u8BD5\u4E2D...");
        try {
          const res = await apiRequest(
            "POST",
            "/api/connections/test",
            payload
          );
          setStatusAlert(
            "success",
            `\u8FDE\u63A5\u6210\u529F (${res.latencyMs ?? 0} ms)`,
            [res.version, res.summary].filter(Boolean).join(" \xB7 ")
          );
        } catch (err) {
          setStatusAlert("error", "\u8FDE\u63A5\u5931\u8D25", err.message);
        } finally {
          testBtn.setLoading(false, "\u6D4B\u8BD5\u8FDE\u63A5");
        }
      }
    });
    const rightBtns = document.createElement("div");
    rightBtns.style.display = "flex";
    rightBtns.style.gap = "8px";
    const cancelBtn = createButton({
      label: "\u53D6\u6D88",
      variant: "secondary",
      size: "sm",
      onClick: () => modal.close()
    });
    const saveBtn = createButton({
      label: editing ? "\u4FDD\u5B58\u4FEE\u6539" : "\u4FDD\u5B58\u8FDE\u63A5",
      variant: "primary",
      size: "sm",
      icon: "check",
      onClick: async () => {
        const payload = collectPayload();
        if (!payload.name) {
          setStatusAlert("error", "\u8BF7\u586B\u5199\u8FDE\u63A5\u540D\u79F0");
          return;
        }
        if (payload.type === "sqlite" && !payload.filePath) {
          setStatusAlert("error", "\u8BF7\u586B\u5199\u6216\u626B\u63CF SQLite \u6587\u4EF6\u8DEF\u5F84");
          return;
        }
        saveBtn.setLoading(true, "\u4FDD\u5B58\u4E2D...");
        try {
          const res = await apiRequest(
            editing ? "PUT" : "POST",
            "/api/connections",
            payload
          );
          toast.success(editing ? `\u5DF2\u66F4\u65B0\u8FDE\u63A5 "${res.connection.name}"` : `\u5DF2\u4FDD\u5B58\u8FDE\u63A5 "${res.connection.name}"`);
          modal.close();
          opts.onSaved(res.connection, res.connections);
        } catch (err) {
          setStatusAlert("error", "\u4FDD\u5B58\u5931\u8D25", err.message);
        } finally {
          saveBtn.setLoading(false, editing ? "\u4FDD\u5B58\u4FEE\u6539" : "\u4FDD\u5B58\u8FDE\u63A5");
        }
      }
    });
    rightBtns.append(cancelBtn.el, saveBtn.el);
    footer.append(testBtn.el, rightBtns);
    const modal = createModal({
      title: editing ? `\u7F16\u8F91\u8FDE\u63A5 \xB7 ${editing.name}` : "\u65B0\u5EFA\u6570\u636E\u5E93\u8FDE\u63A5",
      content: formWrap,
      footer,
      closeOnBackdrop: false
    });
    modal.open();
  }

  // src/panel/views/dangerConfirm.ts
  function openDangerConfirmModal(opts) {
    const wrap = document.createElement("div");
    wrap.className = "adb-portal-scope";
    wrap.style.display = "flex";
    wrap.style.flexDirection = "column";
    wrap.style.gap = "12px";
    if (opts.isReadOnly) {
      wrap.appendChild(createAlert({
        type: "warning",
        title: "\u5F53\u524D\u8FDE\u63A5\u5904\u4E8E\u53EA\u8BFB\u4FDD\u62A4\u6A21\u5F0F",
        description: "\u5DF2\u62E6\u622A\u9AD8\u5371\u7834\u574F\u6027\u64CD\u4F5C\u3002\u5982\u9700\u6267\u884C\u5220\u5E93\u3001\u5220\u8868\u6216\u6E05\u7A7A\u6570\u636E\uFF0C\u8BF7\u5148\u70B9\u51FB\u9876\u90E8\u300C\u7F16\u8F91\u300D\u5173\u95ED\u300C\u53EA\u8BFB\u4FDD\u62A4\u6A21\u5F0F\u300D\u3002"
      }).el);
      const footer2 = document.createElement("div");
      footer2.style.display = "flex";
      footer2.style.gap = "8px";
      footer2.appendChild(createButton({
        label: "\u77E5\u9053\u4E86",
        variant: "secondary",
        size: "sm",
        onClick: () => modal2.close()
      }).el);
      if (opts.onEditConnection) {
        footer2.appendChild(createButton({
          label: "\u53BB\u7F16\u8F91\u8FDE\u63A5",
          variant: "primary",
          size: "sm",
          icon: "pencil",
          onClick: () => {
            modal2.close();
            opts.onEditConnection();
          }
        }).el);
      }
      const modal2 = createModal({
        title: opts.title,
        content: wrap,
        footer: footer2
      });
      modal2.open();
      return;
    }
    wrap.appendChild(createAlert({
      type: "error",
      title: "\u9AD8\u5371\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500",
      description: opts.warning
    }).el);
    const field = document.createElement("div");
    field.className = "adb-field";
    const lbl = document.createElement("label");
    lbl.textContent = `\u8BF7\u8F93\u5165\u76EE\u6807\u540D\u79F0\u300C${opts.targetName}\u300D\u4EE5\u786E\u8BA4\uFF1A`;
    let typed = "";
    const confirmBtn = createButton({
      label: opts.actionLabel,
      variant: "danger",
      size: "sm",
      icon: "trash-2",
      disabled: true,
      onClick: async () => {
        if (typed !== opts.targetName) return;
        confirmBtn.setLoading(true, "\u6267\u884C\u4E2D...");
        try {
          await opts.onConfirm();
          modal.close();
        } catch (err) {
          toast.error(err.message);
        } finally {
          confirmBtn.setLoading(false, opts.actionLabel);
        }
      }
    });
    const inp = createInput({
      value: "",
      placeholder: opts.targetName,
      onInput: (v) => {
        typed = v.trim();
        confirmBtn.el.disabled = typed !== opts.targetName;
      }
    });
    inp.el.style.fontFamily = "var(--rui-font-mono)";
    field.append(lbl, inp.el);
    wrap.appendChild(field);
    const footer = document.createElement("div");
    footer.style.display = "flex";
    footer.style.gap = "8px";
    footer.appendChild(createButton({
      label: "\u53D6\u6D88",
      variant: "secondary",
      size: "sm",
      onClick: () => modal.close()
    }).el);
    footer.appendChild(confirmBtn.el);
    const modal = createModal({
      title: opts.title,
      content: wrap,
      footer,
      closeOnBackdrop: false
    });
    modal.open();
  }

  // src/panel/views/dataGrid.ts
  function extractRowKeys(row, cols, isMongo) {
    if (isMongo) {
      return { _id: row._id };
    }
    const pkCols = cols.filter((c) => c.pk);
    if (pkCols.length > 0) {
      const out = {};
      for (const c of pkCols) out[c.key] = row[c.key];
      return out;
    }
    const fallback = {};
    for (const c of cols.slice(0, 12)) {
      if (c.key in row) fallback[c.key] = row[c.key];
    }
    return fallback;
  }
  function detectRedisKeyType(state) {
    const item = state.tables.find((t) => t.name === state.activeTable);
    if (item?.type && item.type !== "key") return item.type.toLowerCase();
    const qp = String(state.preview?.queryPreview || "").toUpperCase();
    if (qp.startsWith("HGETALL")) return "hash";
    if (qp.startsWith("LRANGE")) return "list";
    if (qp.startsWith("SMEMBERS")) return "set";
    if (qp.startsWith("ZRANGE")) return "zset";
    if (qp.startsWith("XRANGE")) return "stream";
    return "string";
  }
  function openInsertRowModal(opts) {
    const wrap = document.createElement("div");
    wrap.className = "adb-portal-scope";
    wrap.style.display = "flex";
    wrap.style.flexDirection = "column";
    wrap.style.gap = "12px";
    const statusHost = document.createElement("div");
    wrap.appendChild(statusHost);
    const isMongo = opts.conn.type === "mongodb";
    let mongoJson = "{\n  \n}";
    const valuesMap = {};
    if (isMongo) {
      const hint = document.createElement("div");
      hint.style.fontSize = "12px";
      hint.style.color = "var(--rui-text-muted)";
      hint.textContent = "\u8F93\u5165\u8981\u63D2\u5165\u7684 JSON \u6587\u6863\uFF08\u4E0D\u586B _id \u5C06\u81EA\u52A8\u751F\u6210 ObjectId\uFF09\uFF1A";
      const editor = createInput({
        textarea: true,
        rows: 10,
        value: mongoJson,
        className: "adb-sql-textarea",
        onInput: (v) => {
          mongoJson = v;
        }
      });
      wrap.append(hint, editor.el);
    } else {
      const grid = document.createElement("div");
      grid.className = "adb-form-grid";
      grid.style.maxHeight = "380px";
      grid.style.overflowY = "auto";
      for (const col of opts.columns) {
        valuesMap[col.key] = { raw: "", isNull: false, type: col.type, pk: col.pk };
        const field = document.createElement("div");
        field.className = "adb-field";
        const head = document.createElement("div");
        head.style.display = "flex";
        head.style.alignItems = "center";
        head.style.justifyContent = "space-between";
        const lbl = document.createElement("label");
        lbl.textContent = col.pk ? `${col.key} (PK)` : col.key;
        const nullCb = createCheckbox({
          checked: false,
          label: "NULL",
          onChange: (checked) => {
            valuesMap[col.key].isNull = checked;
          }
        });
        head.append(lbl, nullCb.el);
        const inp = createInput({
          value: "",
          placeholder: col.pk ? `${col.type || "\u4E3B\u952E"}\uFF08\u7559\u7A7A\u4F7F\u7528\u81EA\u589E/\u9ED8\u8BA4\uFF09` : col.type || "\u7559\u7A7A\u4F7F\u7528\u9ED8\u8BA4",
          onInput: (v) => {
            valuesMap[col.key].raw = v;
            if (v !== "") {
              valuesMap[col.key].isNull = false;
              nullCb.setChecked(false);
            }
          }
        });
        field.append(head, inp.el);
        grid.appendChild(field);
      }
      wrap.appendChild(grid);
    }
    const footer = document.createElement("div");
    footer.style.display = "flex";
    footer.style.gap = "8px";
    const cancelBtn = createButton({ label: "\u53D6\u6D88", variant: "secondary", size: "sm", onClick: () => modal.close() });
    const submitBtn = createButton({
      label: "\u786E\u8BA4\u65B0\u589E",
      variant: "primary",
      size: "sm",
      icon: "plus",
      onClick: async () => {
        let rowPayload = {};
        if (isMongo) {
          try {
            const parsed = JSON.parse(mongoJson);
            if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
              throw new Error("\u6587\u6863\u5FC5\u987B\u662F JSON \u5BF9\u8C61");
            }
            rowPayload = parsed;
          } catch (err) {
            statusHost.innerHTML = "";
            statusHost.appendChild(createAlert({ type: "error", title: "JSON \u89E3\u6790\u5931\u8D25", description: err.message }).el);
            return;
          }
        } else {
          for (const [k, info] of Object.entries(valuesMap)) {
            if (info.isNull) {
              rowPayload[k] = null;
            } else if (info.raw !== "") {
              const tp = String(info.type || "").toLowerCase();
              if (/(int|num|dec|float|double|real|serial)/.test(tp) && Number.isFinite(Number(info.raw))) {
                rowPayload[k] = Number(info.raw);
              } else if (/bool/.test(tp) && (info.raw === "true" || info.raw === "false")) {
                rowPayload[k] = info.raw === "true";
              } else {
                rowPayload[k] = info.raw;
              }
            }
          }
          if (Object.keys(rowPayload).length === 0) {
            statusHost.innerHTML = "";
            statusHost.appendChild(createAlert({ type: "error", title: "\u8BF7\u81F3\u5C11\u586B\u5199\u4E00\u4E2A\u5B57\u6BB5\u503C" }).el);
            return;
          }
        }
        submitBtn.setLoading(true, "\u5199\u5165\u4E2D...");
        try {
          await apiRequest("POST", "/api/db/row/insert", {
            connection: opts.conn.id,
            database: opts.database || void 0,
            table: opts.table,
            row: rowPayload
          });
          toast.success(`\u5DF2\u5411 ${opts.table} \u65B0\u589E 1 \u6761\u8BB0\u5F55`);
          modal.close();
          opts.onInserted();
        } catch (err) {
          statusHost.innerHTML = "";
          statusHost.appendChild(createAlert({ type: "error", title: "\u65B0\u589E\u5931\u8D25", description: err.message }).el);
        } finally {
          submitBtn.setLoading(false, "\u786E\u8BA4\u65B0\u589E");
        }
      }
    });
    footer.append(cancelBtn.el, submitBtn.el);
    const modal = createModal({
      title: isMongo ? `\u65B0\u589E\u6587\u6863 \xB7 ${opts.table}` : `\u65B0\u589E\u8BB0\u5F55 \xB7 ${opts.table}`,
      content: wrap,
      footer,
      closeOnBackdrop: false
    });
    modal.open();
  }
  function openRedisSetKeyModal(opts) {
    let keyVal = opts.presetKey || "";
    let typeVal = opts.presetType || "string";
    let fieldVal = opts.presetField || "";
    let scoreVal = opts.presetScore || "0";
    let valueVal = opts.presetValue || "";
    let ttlVal = "";
    const wrap = document.createElement("div");
    wrap.className = "adb-portal-scope";
    wrap.style.display = "flex";
    wrap.style.flexDirection = "column";
    wrap.style.gap = "12px";
    const statusHost = document.createElement("div");
    const fieldsHost = document.createElement("div");
    fieldsHost.className = "adb-form-grid";
    wrap.append(statusHost, fieldsHost);
    const renderFields = () => {
      fieldsHost.innerHTML = "";
      const keyField = document.createElement("div");
      keyField.className = "adb-field";
      const keyLbl = document.createElement("label");
      keyLbl.textContent = "Key \u540D\u79F0";
      const keyInp = createInput({
        value: keyVal,
        disabled: Boolean(opts.presetKey),
        placeholder: "\u5982 user:1001",
        onInput: (v) => {
          keyVal = v;
        }
      });
      keyField.append(keyLbl, keyInp.el);
      const typeField = document.createElement("div");
      typeField.className = "adb-field";
      const typeLbl = document.createElement("label");
      typeLbl.textContent = "\u6570\u636E\u7C7B\u578B";
      const typeSel = createSelect({
        fullWidth: true,
        searchable: false,
        disabled: Boolean(opts.presetKey),
        value: typeVal,
        options: [
          { value: "string", label: "String" },
          { value: "hash", label: "Hash (HSET)" },
          { value: "list", label: "List (RPUSH)" },
          { value: "set", label: "Set (SADD)" },
          { value: "zset", label: "ZSet (ZADD)" }
        ],
        onChange: (next) => {
          typeVal = next;
          renderFields();
        }
      });
      typeField.append(typeLbl, typeSel.el);
      fieldsHost.append(keyField, typeField);
      if (typeVal === "hash") {
        const fDiv = document.createElement("div");
        fDiv.className = "adb-field adb-field--full";
        const fLbl = document.createElement("label");
        fLbl.textContent = "Hash Field\uFF08\u952E\u540D\uFF09";
        const fInp = createInput({
          value: fieldVal,
          placeholder: "\u5982 name / email",
          onInput: (v) => {
            fieldVal = v;
          }
        });
        fDiv.append(fLbl, fInp.el);
        fieldsHost.appendChild(fDiv);
      }
      if (typeVal === "zset") {
        const sDiv = document.createElement("div");
        sDiv.className = "adb-field adb-field--full";
        const sLbl = document.createElement("label");
        sLbl.textContent = "Score\uFF08\u6570\u5B57\u5206\u503C\uFF09";
        const sInp = createInput({
          value: scoreVal,
          placeholder: "0",
          onInput: (v) => {
            scoreVal = v;
          }
        });
        sDiv.append(sLbl, sInp.el);
        fieldsHost.appendChild(sDiv);
      }
      const vDiv = document.createElement("div");
      vDiv.className = "adb-field adb-field--full";
      const vLbl = document.createElement("label");
      vLbl.textContent = typeVal === "set" || typeVal === "zset" ? "Member \u503C" : "Value \u5185\u5BB9";
      const vInp = createInput({
        textarea: true,
        rows: 4,
        value: valueVal,
        className: "adb-sql-textarea",
        placeholder: "\u8F93\u5165\u5B57\u7B26\u4E32\u6216 JSON \u503C...",
        onInput: (v) => {
          valueVal = v;
        }
      });
      vDiv.append(vLbl, vInp.el);
      fieldsHost.appendChild(vDiv);
      if (!opts.presetKey) {
        const ttlDiv = document.createElement("div");
        ttlDiv.className = "adb-field adb-field--full";
        const ttlLbl = document.createElement("label");
        ttlLbl.textContent = "\u8FC7\u671F\u65F6\u95F4 TTL\uFF08\u79D2\uFF0C\u7559\u7A7A\u6C38\u4E0D\u8FC7\u671F\uFF09";
        const ttlInp = createInput({
          value: ttlVal,
          placeholder: "\u4F8B\u5982 3600\uFF08-1 \u6216\u7559\u7A7A\u8868\u793A\u6C38\u4E0D\u8FC7\u671F\uFF09",
          onInput: (v) => {
            ttlVal = v;
          }
        });
        ttlDiv.append(ttlLbl, ttlInp.el);
        fieldsHost.appendChild(ttlDiv);
      }
    };
    renderFields();
    const footer = document.createElement("div");
    footer.style.display = "flex";
    footer.style.gap = "8px";
    const cancelBtn = createButton({ label: "\u53D6\u6D88", variant: "secondary", size: "sm", onClick: () => modal.close() });
    const saveBtn = createButton({
      label: "\u5199\u5165 Redis",
      variant: "primary",
      size: "sm",
      icon: "check",
      onClick: async () => {
        if (!keyVal.trim()) {
          statusHost.innerHTML = "";
          statusHost.appendChild(createAlert({ type: "error", title: "\u8BF7\u586B\u5199 Key \u540D\u79F0" }).el);
          return;
        }
        saveBtn.setLoading(true, "\u5199\u5165\u4E2D...");
        try {
          await apiRequest("POST", "/api/db/redis/set", {
            connection: opts.conn.id,
            database: opts.database || "0",
            key: keyVal.trim(),
            type: typeVal,
            field: typeVal === "hash" ? fieldVal : void 0,
            score: typeVal === "zset" ? Number(scoreVal) : void 0,
            value: valueVal,
            ttl: ttlVal.trim() !== "" ? Number(ttlVal) : void 0
          });
          toast.success(`\u5DF2\u66F4\u65B0 Redis Key: ${keyVal.trim()}`);
          modal.close();
          opts.onSaved(keyVal.trim());
        } catch (err) {
          statusHost.innerHTML = "";
          statusHost.appendChild(createAlert({ type: "error", title: "\u5199\u5165\u5931\u8D25", description: err.message }).el);
        } finally {
          saveBtn.setLoading(false, "\u5199\u5165 Redis");
        }
      }
    });
    footer.append(cancelBtn.el, saveBtn.el);
    const modal = createModal({
      title: opts.presetKey ? `\u7F16\u8F91 Redis Key \xB7 ${opts.presetKey}` : "\u65B0\u589E Redis Key",
      content: wrap,
      footer,
      closeOnBackdrop: false
    });
    modal.open();
  }
  function openRedisTtlModal(opts) {
    let ttlVal = "-1";
    const wrap = document.createElement("div");
    wrap.className = "adb-portal-scope";
    wrap.style.display = "flex";
    wrap.style.flexDirection = "column";
    wrap.style.gap = "10px";
    const statusHost = document.createElement("div");
    const inp = createInput({
      value: ttlVal,
      placeholder: "\u79D2\u6570\uFF08>0 \u8BBE\u7F6E EXPIRE\uFF0C<=0 \u6267\u884C PERSIST \u6C38\u4E0D\u8FC7\u671F\uFF09",
      onInput: (v) => {
        ttlVal = v;
      }
    });
    const presets = document.createElement("div");
    presets.style.display = "flex";
    presets.style.gap = "6px";
    presets.style.flexWrap = "wrap";
    for (const p of [
      { label: "60 \u79D2", val: "60" },
      { label: "10 \u5206\u949F", val: "600" },
      { label: "1 \u5C0F\u65F6", val: "3600" },
      { label: "24 \u5C0F\u65F6", val: "86400" },
      { label: "\u6C38\u4E0D\u8FC7\u671F (-1)", val: "-1" }
    ]) {
      presets.appendChild(createButton({
        label: p.label,
        variant: "soft",
        size: "sm",
        onClick: () => {
          ttlVal = p.val;
          inp.setValue(p.val);
        }
      }).el);
    }
    wrap.append(statusHost, inp.el, presets);
    const footer = document.createElement("div");
    footer.style.display = "flex";
    footer.style.gap = "8px";
    footer.appendChild(createButton({ label: "\u53D6\u6D88", variant: "secondary", size: "sm", onClick: () => modal.close() }).el);
    const saveBtn = createButton({
      label: "\u5E94\u7528 TTL",
      variant: "primary",
      size: "sm",
      icon: "clock",
      onClick: async () => {
        saveBtn.setLoading(true, "\u66F4\u65B0\u4E2D...");
        try {
          const res = await apiRequest("POST", "/api/db/redis/ttl", {
            connection: opts.conn.id,
            database: opts.database || "0",
            key: opts.key,
            ttl: Number(ttlVal)
          });
          toast.success(res.ttl > 0 ? `\u5DF2\u8BBE\u7F6E ${opts.key} TTL \u4E3A ${res.ttl}s` : `\u5DF2\u5C06 ${opts.key} \u8BBE\u4E3A\u6C38\u4E0D\u8FC7\u671F`);
          modal.close();
          opts.onUpdated();
        } catch (err) {
          statusHost.innerHTML = "";
          statusHost.appendChild(createAlert({ type: "error", title: "\u8BBE\u7F6E\u5931\u8D25", description: err.message }).el);
        } finally {
          saveBtn.setLoading(false, "\u5E94\u7528 TTL");
        }
      }
    });
    footer.appendChild(saveBtn.el);
    const modal = createModal({
      title: `\u8BBE\u7F6E TTL \xB7 ${opts.key}`,
      content: wrap,
      footer
    });
    modal.open();
  }
  function renderDataGridView(container, state, activeConn, actions) {
    container.innerHTML = "";
    if (!state.activeTable && !state.previewError) {
      container.appendChild(createEmpty({
        icon: "table",
        description: activeConn.type === "redis" ? "\u5728\u5DE6\u4FA7\u9009\u62E9\u4EFB\u610F Redis Key\uFF0C\u6216\u9009\u62E9\u300C* (\u5168\u90E8 Keys)\u300D\u67E5\u770B\u952E\u503C\u5185\u5BB9" : "\u8BF7\u5728\u5DE6\u4FA7\u9009\u62E9\u4E00\u5F20\u8868\u6216\u96C6\u5408\u4EE5\u6D4F\u89C8\u6570\u636E"
      }).el);
      return;
    }
    let whereInputRef = null;
    const rows = state.preview?.rows || [];
    const cols = state.preview?.columns || [];
    const isReadOnly = activeConn.readOnly !== false;
    const isRedis = activeConn.type === "redis";
    const isMongo = activeConn.type === "mongodb";
    const tableKey = `${activeConn.id}:${state.activeDatabase || "default"}:${state.activeTable}`;
    const hiddenCols = state.hiddenColsByTable[tableKey] || [];
    const visibleColumns = cols.map((c) => c.key).filter((k) => !hiddenCols.includes(k));
    const colWidths = state.colWidthsByTable[tableKey] || {};
    const effectiveMaskOn = state.maskOverride !== null ? state.maskOverride : activeConn.maskSensitive !== false;
    const maskedColumns = state.preview?.maskedColumns || [];
    const redisKeyType = isRedis && state.activeTable !== "*" ? detectRedisKeyType(state) : "";
    if (state.activeTable) {
      const toolbar = document.createElement("div");
      toolbar.className = "adb-toolbar";
      const leftGroup = document.createElement("div");
      leftGroup.className = "adb-toolbar-group";
      if (isRedis && state.activeTable !== "*") {
        leftGroup.appendChild(createButton({
          label: "\u8FD4\u56DE Keys",
          variant: "soft",
          size: "sm",
          icon: "layers",
          onClick: () => actions.selectTable("*")
        }).el);
      }
      const searchInput = createInput({
        value: state.dataSearch,
        placeholder: isRedis ? "Key \u6A21\u5F0F\u6216\u503C\u8FC7\u6EE4..." : isMongo ? "\u5168\u6587\u641C\u7D22\u5B57\u7B26\u4E32\u5B57\u6BB5..." : "\u5FEB\u901F\u6A21\u7CCA\u641C\u7D22\u5168\u90E8\u5217...",
        onInput: (v) => {
          state.dataSearch = v;
        }
      });
      searchInput.el.style.width = "190px";
      searchInput.el.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          state.page = 1;
          actions.reloadPreview();
        }
      });
      leftGroup.appendChild(searchInput.el);
      if (!isRedis) {
        const whereInput = createInput({
          value: state.dataWhere,
          placeholder: isMongo ? 'JSON \u8FC7\u6EE4: {"status":"active"}' : "WHERE \u6761\u4EF6\uFF08\u5982 id > 10\uFF09",
          onInput: (v) => {
            state.dataWhere = v;
          }
        });
        whereInputRef = whereInput;
        whereInput.el.style.width = "210px";
        whereInput.el.style.fontFamily = "var(--rui-font-mono)";
        whereInput.el.style.fontSize = "12px";
        whereInput.el.addEventListener("keydown", (e) => {
          if (e.key === "Enter") {
            state.page = 1;
            actions.reloadPreview();
          }
        });
        leftGroup.appendChild(whereInput.el);
      }
      leftGroup.appendChild(createButton({
        label: "\u67E5\u8BE2",
        variant: "primary",
        size: "sm",
        icon: "search",
        onClick: () => {
          state.page = 1;
          actions.reloadPreview();
        }
      }).el);
      if (state.dataSearch || state.dataWhere || state.sortBy) {
        leftGroup.appendChild(createButton({
          label: "\u91CD\u7F6E",
          variant: "ghost",
          size: "sm",
          onClick: () => {
            state.dataSearch = "";
            state.dataWhere = "";
            state.sortBy = "";
            state.sortDir = "";
            state.page = 1;
            actions.reloadPreview();
          }
        }).el);
      }
      const rightGroup = document.createElement("div");
      rightGroup.className = "adb-toolbar-group";
      if (isRedis) {
        if (state.activeTable === "*") {
          rightGroup.appendChild(createButton({
            label: "\u65B0\u589E Key",
            variant: "soft",
            size: "sm",
            icon: "plus",
            disabled: isReadOnly,
            tooltip: isReadOnly ? "\u53EA\u8BFB\u6A21\u5F0F\u7981\u6B62\u65B0\u589E Key\uFF0C\u8BF7\u7F16\u8F91\u8FDE\u63A5\u5173\u95ED\u300C\u53EA\u8BFB\u4FDD\u62A4\u300D" : "\u65B0\u5EFA Redis Key",
            onClick: () => openRedisSetKeyModal({
              conn: activeConn,
              database: state.activeDatabase || "0",
              onSaved: () => {
                actions.reloadTables();
                actions.reloadPreview();
              }
            })
          }).el);
        } else {
          rightGroup.appendChild(createButton({
            label: redisKeyType === "string" ? "\u7F16\u8F91\u503C" : "\u65B0\u589E/\u7F16\u8F91\u9879",
            variant: "soft",
            size: "sm",
            icon: "pencil",
            disabled: isReadOnly || redisKeyType === "stream",
            tooltip: isReadOnly ? "\u53EA\u8BFB\u6A21\u5F0F\u7981\u6B62\u7F16\u8F91\uFF0C\u8BF7\u7F16\u8F91\u8FDE\u63A5\u5173\u95ED\u300C\u53EA\u8BFB\u4FDD\u62A4\u300D" : `\u7F16\u8F91\u5F53\u524D ${redisKeyType.toUpperCase()} Key`,
            onClick: () => openRedisSetKeyModal({
              conn: activeConn,
              database: state.activeDatabase || "0",
              presetKey: state.activeTable,
              presetType: redisKeyType,
              presetValue: redisKeyType === "string" && rows[0] ? typeof rows[0].value === "object" ? JSON.stringify(rows[0].value, null, 2) : String(rows[0].value ?? "") : "",
              onSaved: () => actions.reloadPreview()
            })
          }).el);
          rightGroup.appendChild(createButton({
            label: "TTL",
            variant: "secondary",
            size: "sm",
            icon: "clock",
            disabled: isReadOnly,
            tooltip: isReadOnly ? "\u53EA\u8BFB\u6A21\u5F0F\u7981\u6B62\u4FEE\u6539 TTL" : "\u8BBE\u7F6E Key \u8FC7\u671F\u65F6\u95F4 (EXPIRE / PERSIST)",
            onClick: () => openRedisTtlModal({
              conn: activeConn,
              database: state.activeDatabase || "0",
              key: state.activeTable,
              onUpdated: () => {
                actions.reloadTables();
                actions.reloadPreview();
              }
            })
          }).el);
        }
      } else {
        rightGroup.appendChild(createButton({
          label: "\u65B0\u589E\u884C",
          variant: "soft",
          size: "sm",
          icon: "plus",
          disabled: isReadOnly || !isMongo && cols.length === 0,
          tooltip: isReadOnly ? "\u53EA\u8BFB\u6A21\u5F0F\u7981\u6B62\u65B0\u589E\uFF0C\u8BF7\u7F16\u8F91\u8FDE\u63A5\u5173\u95ED\u300C\u53EA\u8BFB\u4FDD\u62A4\u300D" : "\u5411\u5F53\u524D\u8868/\u96C6\u5408\u63D2\u5165\u65B0\u8BB0\u5F55",
          onClick: () => openInsertRowModal({
            conn: activeConn,
            database: state.activeDatabase,
            table: state.activeTable,
            columns: cols,
            onInserted: () => actions.reloadPreview()
          })
        }).el);
        if (!isReadOnly && state.selectedRowIndices.size > 0) {
          const delTrigger = createButton({
            label: `\u5220\u9664 (${state.selectedRowIndices.size})`,
            variant: "danger",
            size: "sm",
            icon: "trash-2"
          });
          const delPop = createPopconfirm({
            trigger: delTrigger.el,
            title: `\u786E\u8BA4\u5220\u9664\u9009\u4E2D\u7684 ${state.selectedRowIndices.size} \u6761\u8BB0\u5F55\uFF1F\u6B64\u64CD\u4F5C\u4E0D\u53EF\u64A4\u9500\u3002`,
            confirmText: "\u786E\u8BA4\u5220\u9664",
            onConfirm: async () => {
              const rowsKeys = Array.from(state.selectedRowIndices).map((idx) => rows[idx]).filter(Boolean).map((r) => extractRowKeys(r, cols, isMongo));
              try {
                const res = await apiRequest("POST", "/api/db/row/delete", {
                  connection: activeConn.id,
                  database: state.activeDatabase || void 0,
                  table: state.activeTable,
                  rowsKeys
                });
                state.selectedRowIndices.clear();
                toast.success(`\u5DF2\u5220\u9664 ${res.deletedRows ?? rowsKeys.length} \u6761\u8BB0\u5F55`);
                actions.reloadPreview();
              } catch (err) {
                toast.error(err.message);
              }
            }
          });
          rightGroup.appendChild(delPop.el);
        }
      }
      rightGroup.appendChild(createButton({
        label: effectiveMaskOn ? maskedColumns.length > 0 ? `\u8131\u654F(${maskedColumns.length})` : "\u8131\u654F" : "\u539F\u6587",
        variant: effectiveMaskOn ? "soft" : "ghost",
        size: "sm",
        icon: effectiveMaskOn ? "shield-check" : "shield-alert",
        tooltip: effectiveMaskOn ? "\u654F\u611F\u5B57\u6BB5\u81EA\u52A8\u8131\u654F\u5DF2\u5F00\u542F\uFF08\u70B9\u51FB\u5207\u6362\u4E3A\u663E\u793A\u539F\u6587\uFF09" : "\u8131\u654F\u4FDD\u62A4\u5DF2\u4E34\u65F6\u5173\u95ED\uFF08\u70B9\u51FB\u91CD\u65B0\u5F00\u542F\u8131\u654F\uFF09",
        onClick: () => {
          state.maskOverride = !effectiveMaskOn;
          actions.reloadPreview();
        }
      }).el);
      rightGroup.appendChild(createButton({
        label: "\u56FA\u5B9A\u9996\u5217",
        variant: state.stickyFirstCol ? "soft" : "ghost",
        size: "sm",
        icon: "layers",
        tooltip: "\u5DE6\u53F3\u6EDA\u52A8\u65F6\u56FA\u5B9A\u9996\u5217",
        onClick: () => {
          state.stickyFirstCol = !state.stickyFirstCol;
          savePref("stickyFirstCol", state.stickyFirstCol);
          actions.rerender();
        }
      }).el);
      if (cols.length > 1) {
        const colBtn = createButton({
          label: hiddenCols.length > 0 ? `\u5217 (${visibleColumns.length}/${cols.length})` : "\u5217",
          variant: hiddenCols.length > 0 ? "soft" : "ghost",
          size: "sm",
          icon: "sliders-horizontal",
          tooltip: "\u52FE\u9009\u663E\u793A\u7684\u5217 / \u91CD\u7F6E\u5217\u5BBD",
          onClick: (e) => {
            e.stopPropagation();
            const existing = document.getElementById("__agy_db_col_picker__");
            if (existing) {
              existing.remove();
              return;
            }
            const rect = colBtn.el.getBoundingClientRect();
            const panel = document.createElement("div");
            panel.id = "__agy_db_col_picker__";
            panel.className = "adb-col-picker-panel";
            panel.style.top = `${Math.min(window.innerHeight - 330, rect.bottom + 6)}px`;
            panel.style.left = `${Math.max(12, Math.min(window.innerWidth - 252, rect.right - 240))}px`;
            const head = document.createElement("div");
            head.style.display = "flex";
            head.style.alignItems = "center";
            head.style.justifyContent = "space-between";
            const title = document.createElement("strong");
            title.style.fontSize = "12px";
            title.textContent = "\u663E\u793A\u5217\u914D\u7F6E";
            const resetBtn = createButton({
              label: "\u5168\u9009/\u91CD\u7F6E",
              variant: "ghost",
              size: "sm",
              onClick: () => {
                delete state.hiddenColsByTable[tableKey];
                delete state.colWidthsByTable[tableKey];
                savePref("hiddenColsByTable", state.hiddenColsByTable);
                savePref("colWidthsByTable", state.colWidthsByTable);
                panel.remove();
                actions.rerender();
              }
            });
            head.append(title, resetBtn.el);
            const list = document.createElement("div");
            list.className = "adb-col-picker-list";
            for (const c of cols) {
              const cb = createCheckbox({
                checked: !hiddenCols.includes(c.key),
                label: c.pk ? `${c.key} (PK)` : c.key,
                onChange: (checked) => {
                  const curHidden = new Set(state.hiddenColsByTable[tableKey] || []);
                  if (checked) curHidden.delete(c.key);
                  else {
                    if (cols.length - curHidden.size <= 1) {
                      toast.warning("\u81F3\u5C11\u4FDD\u7559\u663E\u793A 1 \u5217");
                      cb.setChecked(true);
                      return;
                    }
                    curHidden.add(c.key);
                  }
                  state.hiddenColsByTable[tableKey] = Array.from(curHidden);
                  savePref("hiddenColsByTable", state.hiddenColsByTable);
                  actions.rerender();
                }
              });
              list.appendChild(cb.el);
            }
            panel.append(head, list);
            document.body.appendChild(panel);
            const onDocClick = (ev) => {
              if (!panel.contains(ev.target) && ev.target !== colBtn.el) {
                panel.remove();
                document.removeEventListener("mousedown", onDocClick);
              }
            };
            window.setTimeout(() => document.addEventListener("mousedown", onDocClick), 0);
          }
        });
        rightGroup.appendChild(colBtn.el);
      }
      const pageSizeSel = createSelect({
        searchable: false,
        value: String(state.pageSize),
        options: [
          { value: "25", label: "25 / \u9875" },
          { value: "50", label: "50 / \u9875" },
          { value: "100", label: "100 / \u9875" },
          { value: "200", label: "200 / \u9875" }
        ],
        onChange: (val) => {
          state.pageSize = Number(val) || 50;
          savePref("pageSize", state.pageSize);
          state.page = 1;
          actions.reloadPreview();
        }
      });
      pageSizeSel.el.style.minWidth = "102px";
      rightGroup.appendChild(pageSizeSel.el);
      const exportTrigger = createButton({
        label: "\u5BFC\u51FA",
        variant: "secondary",
        size: "sm",
        icon: "download",
        disabled: rows.length === 0,
        tooltip: "\u5BFC\u51FA\u5F53\u524D\u9875\u6216\u6574\u8868\u6570\u636E\uFF08CSV / JSON\uFF09"
      });
      const exportDropdown = createDropdown({
        trigger: exportTrigger.el,
        items: [
          { key: "page-csv", label: `\u5BFC\u51FA\u5F53\u524D\u9875 CSV (${rows.length} \u884C)`, icon: "download" },
          { key: "page-json", label: `\u5BFC\u51FA\u5F53\u524D\u9875 JSON (${rows.length} \u884C)`, icon: "code-2" },
          { key: "full-csv", label: "\u5BFC\u51FA\u5168\u8868 CSV (\u6700\u591A 5 \u4E07\u884C)", icon: "cloud-download", divided: true },
          { key: "full-json", label: "\u5BFC\u51FA\u5168\u8868 JSON (\u6700\u591A 5 \u4E07\u884C)", icon: "file-up" }
        ],
        onSelect: async (key) => {
          if (key === "page-csv") {
            exportRowsAsCsv(`${state.activeTable}.csv`, cols, rows);
          } else if (key === "page-json") {
            exportRowsAsJson(`${state.activeTable}.json`, rows);
          } else if (key === "full-csv" || key === "full-json") {
            const fmt = key === "full-csv" ? "csv" : "json";
            toast.info(`\u6B63\u5728\u540E\u53F0\u5206\u6279\u5BFC\u51FA\u5168\u8868 (${fmt.toUpperCase()})...`);
            try {
              const res = await apiRequest("POST", "/api/db/export", {
                connection: activeConn.id,
                database: state.activeDatabase || void 0,
                table: state.activeTable,
                format: fmt,
                maxRows: 5e4,
                sortBy: state.sortBy,
                sortDir: state.sortDir,
                search: state.dataSearch,
                where: state.dataWhere,
                maskSensitive: effectiveMaskOn
              });
              downloadBlob(
                res.filename,
                res.content,
                fmt === "csv" ? "text/csv;charset=utf-8" : "application/json;charset=utf-8"
              );
              toast.success(
                `\u5DF2\u5BFC\u51FA ${res.rowCount} \u6761\u5168\u8868\u6570\u636E (${fmt.toUpperCase()})${res.truncated ? " \xB7 \u5DF2\u8FBE 5 \u4E07\u884C\u4E0A\u9650" : ""}`
              );
            } catch (err) {
              toast.error(`\u5168\u8868\u5BFC\u51FA\u5931\u8D25: ${err.message}`);
            }
          }
        }
      });
      rightGroup.appendChild(exportDropdown.el);
      rightGroup.appendChild(createButton({
        label: "",
        variant: "ghost",
        size: "sm",
        icon: "refresh-cw",
        tooltip: "\u5237\u65B0\u6570\u636E",
        onClick: () => actions.reloadPreview()
      }).el);
      toolbar.append(leftGroup, rightGroup);
      container.appendChild(toolbar);
    }
    if (state.previewError) {
      container.appendChild(createAlert({
        type: "error",
        title: state.activeTable ? "\u67E5\u8BE2\u6216\u8FC7\u6EE4\u6761\u4EF6\u6267\u884C\u5931\u8D25" : "\u52A0\u8F7D\u6570\u636E\u5E93\u5BF9\u8C61\u5931\u8D25",
        description: state.previewError,
        closable: true,
        onClose: () => {
          state.previewError = "";
        }
      }).el);
      if (!state.activeTable || !state.preview) return;
    }
    const gridBox = document.createElement("div");
    gridBox.className = "adb-grid-box";
    if (state.previewLoading && !state.preview) {
      const skelWrap = document.createElement("div");
      skelWrap.style.padding = "18px";
      skelWrap.style.display = "flex";
      skelWrap.style.flexDirection = "column";
      skelWrap.style.gap = "10px";
      for (let i = 0; i < 7; i++) {
        skelWrap.appendChild(createSkeleton({ height: "28px", width: i === 0 ? "60%" : "100%" }).el);
      }
      gridBox.appendChild(skelWrap);
      container.appendChild(gridBox);
      return;
    }
    const scrollArea = document.createElement("div");
    scrollArea.className = "adb-grid-scroll";
    const canInlineEditRow = !isReadOnly && (!isRedis || state.activeTable !== "*" && (redisKeyType === "string" || redisKeyType === "hash"));
    if (!state.preview || cols.length === 0) {
      scrollArea.appendChild(createEmpty({
        icon: "inbox",
        description: "\u5F53\u524D\u7ED3\u679C\u96C6\u4E3A\u7A7A"
      }).el);
    } else {
      const canDeleteRedisSubItem = !isReadOnly && isRedis && state.activeTable !== "*" && ["hash", "set", "zset", "list"].includes(redisKeyType);
      const tableEl = renderRichDataTable({
        columns: cols,
        rows,
        visibleColumns,
        columnWidths: colWidths,
        onColumnResize: (colKey, widthPx) => {
          if (!state.colWidthsByTable[tableKey]) state.colWidthsByTable[tableKey] = {};
          state.colWidthsByTable[tableKey][colKey] = widthPx;
          savePref("colWidthsByTable", state.colWidthsByTable);
        },
        stickyFirstCol: state.stickyFirstCol,
        selectable: !isReadOnly && !isRedis,
        selectedIndices: state.selectedRowIndices,
        onSelectionChange: (next) => {
          state.selectedRowIndices = next;
          actions.rerender();
        },
        editable: canInlineEditRow,
        onCellSave: async (row, _rowIdx, colKey, nextVal) => {
          if (effectiveMaskOn && maskedColumns.includes(colKey)) {
            throw new Error(`\u5217 "${colKey}" \u5F53\u524D\u5904\u4E8E\u8131\u654F\u4FDD\u62A4\uFF0C\u8BF7\u5148\u5173\u95ED\u5DE5\u5177\u680F\u300C\u8131\u654F\u300D\u518D\u4FEE\u6539`);
          }
          if (isRedis) {
            if (redisKeyType === "string" && colKey === "value") {
              await apiRequest("POST", "/api/db/redis/set", {
                connection: activeConn.id,
                database: state.activeDatabase || "0",
                key: state.activeTable,
                type: "string",
                value: nextVal
              });
              toast.success("\u5DF2\u66F4\u65B0 Redis String \u503C");
              actions.reloadPreview();
              return;
            }
            if (redisKeyType === "hash" && colKey === "value") {
              await apiRequest("POST", "/api/db/redis/set", {
                connection: activeConn.id,
                database: state.activeDatabase || "0",
                key: state.activeTable,
                type: "hash",
                field: String(row.field ?? ""),
                value: nextVal
              });
              toast.success(`\u5DF2\u66F4\u65B0 Hash \u5B57\u6BB5 ${String(row.field ?? "")}`);
              actions.reloadPreview();
              return;
            }
            throw new Error("\u8BF7\u53CC\u51FB Value \u5217\u8FDB\u884C\u884C\u5185\u7F16\u8F91");
          }
          const keyValues = extractRowKeys(row, cols, isMongo);
          await apiRequest("POST", "/api/db/row/update", {
            connection: activeConn.id,
            database: state.activeDatabase || void 0,
            table: state.activeTable,
            keyValues,
            changes: { [colKey]: nextVal }
          });
          toast.success(`\u5DF2\u66F4\u65B0\u5B57\u6BB5 ${colKey}`);
          actions.reloadPreview();
        },
        rowActions: canDeleteRedisSubItem ? (row) => {
          const trigger = createButton({
            label: "",
            variant: "ghost",
            size: "sm",
            icon: "trash-2",
            tooltip: "\u5220\u9664\u6B64\u9879"
          });
          const pop = createPopconfirm({
            trigger: trigger.el,
            title: "\u786E\u8BA4\u4ECE\u8BE5 Redis Key \u4E2D\u79FB\u9664\u6B64\u9879\uFF1F",
            confirmText: "\u79FB\u9664",
            onConfirm: async () => {
              try {
                await apiRequest("POST", "/api/db/redis/remove-field", {
                  connection: activeConn.id,
                  database: state.activeDatabase || "0",
                  key: state.activeTable,
                  type: redisKeyType,
                  field: redisKeyType === "hash" ? row.field : void 0,
                  member: redisKeyType === "list" ? row.value : row.member
                });
                toast.success("\u5DF2\u79FB\u9664\u8BE5\u5B50\u9879");
                actions.reloadPreview();
              } catch (err) {
                toast.error(err.message);
              }
            }
          });
          return pop.el;
        } : void 0,
        sortBy: state.sortBy,
        sortDir: state.sortDir,
        sortable: !isRedis,
        onSortChange: (next) => {
          state.sortBy = next.key;
          state.sortDir = next.dir;
          state.page = 1;
          actions.reloadPreview();
        },
        columnTooltip: isMongo ? "\u70B9\u51FB\u5C06\u8BE5\u5B57\u6BB5\u586B\u5165 JSON \u8FC7\u6EE4\uFF08\u70B9\u51FB\u53F3\u4FA7\u7BAD\u5934\u6392\u5E8F\uFF09" : "\u70B9\u51FB\u5C06\u8BE5\u5B57\u6BB5\u586B\u5165 WHERE \u6761\u4EF6\uFF08\u70B9\u51FB\u53F3\u4FA7\u7BAD\u5934\u6392\u5E8F\uFF09",
        onColumnClick: isRedis ? void 0 : (colKey) => {
          if (!whereInputRef) return;
          const cur = whereInputRef.getValue();
          let nextVal = "";
          if (isMongo) {
            const trimmed = cur.trim();
            if (!trimmed) {
              nextVal = `{"${colKey}": ""}`;
            } else if (trimmed.endsWith("}")) {
              const body = trimmed.slice(0, -1).trimEnd();
              const sep = body === "{" || body.endsWith(",") ? "" : ", ";
              nextVal = `${body}${sep}"${colKey}": ""}`;
            } else {
              nextVal = `${cur} "${colKey}": `;
            }
          } else {
            const ident = /^[A-Za-z_][A-Za-z0-9_]*$/.test(colKey) ? colKey : activeConn.type === "mysql" ? "`" + colKey.replace(/`/g, "``") + "`" : '"' + colKey.replace(/"/g, '""') + '"';
            const trimmed = cur.trimEnd();
            if (!trimmed) {
              nextVal = `${ident} `;
            } else if (/(?:\bAND|\bOR|\(|,)$/i.test(trimmed)) {
              nextVal = `${trimmed} ${ident} `;
            } else {
              nextVal = `${trimmed} AND ${ident} `;
            }
          }
          state.dataWhere = nextVal;
          whereInputRef.setValue(nextVal);
          whereInputRef.el.focus();
          if (whereInputRef.el instanceof HTMLInputElement) {
            const pos = isMongo && nextVal.endsWith('""}') ? nextVal.length - 2 : nextVal.length;
            whereInputRef.el.setSelectionRange(pos, pos);
          }
        },
        onRowClick: (row, idx) => {
          if (isRedis && state.activeTable === "*" && typeof row.key === "string") {
            actions.selectTable(row.key);
            return;
          }
          openRowDetailDrawer({
            title: `${state.activeTable} \xB7 \u7B2C ${(state.page - 1) * state.pageSize + idx + 1} \u6761\u8BE6\u60C5`,
            row,
            columns: cols,
            editable: !isReadOnly && !isRedis,
            isMongo,
            maskedColumns: effectiveMaskOn ? maskedColumns : [],
            onSave: async (changes) => {
              const keyValues = extractRowKeys(row, cols, isMongo);
              await apiRequest("POST", "/api/db/row/update", {
                connection: activeConn.id,
                database: state.activeDatabase || void 0,
                table: state.activeTable,
                keyValues,
                changes
              });
              toast.success("\u5DF2\u4FDD\u5B58\u884C\u4FEE\u6539");
              actions.reloadPreview();
            }
          });
        }
      });
      scrollArea.appendChild(tableEl);
    }
    gridBox.appendChild(scrollArea);
    if (state.preview) {
      const footer = document.createElement("div");
      footer.className = "adb-grid-footer";
      const metaLeft = document.createElement("div");
      metaLeft.style.display = "flex";
      metaLeft.style.alignItems = "center";
      metaLeft.style.gap = "8px";
      metaLeft.style.flexWrap = "wrap";
      const timing = document.createElement("span");
      timing.style.fontSize = "12px";
      timing.style.color = "var(--rui-text-muted)";
      timing.textContent = `\u8017\u65F6 ${state.preview.executionMs ?? 0} ms`;
      metaLeft.appendChild(timing);
      if (canInlineEditRow) {
        metaLeft.appendChild(createBadge({
          label: "\u53CC\u51FB\u5355\u5143\u683C\u53EF\u76F4\u63A5\u7F16\u8F91",
          variant: "neutral"
        }).el);
      }
      if (effectiveMaskOn && maskedColumns.length > 0) {
        metaLeft.appendChild(createBadge({
          label: `\u5DF2\u8131\u654F: ${maskedColumns.join(", ")}`,
          variant: "warning"
        }).el);
      }
      if (state.preview.queryPreview) {
        const qPrev = document.createElement("span");
        qPrev.className = "adb-query-preview";
        qPrev.setAttribute("data-tooltip", state.preview.queryPreview);
        qPrev.textContent = state.preview.queryPreview;
        metaLeft.appendChild(qPrev);
      }
      const pager = createSmartPagination({
        page: state.preview.page,
        pageSize: state.preview.pageSize,
        total: state.preview.total,
        onChange: (nextPage) => {
          state.page = nextPage;
          state.selectedRowIndices.clear();
          actions.reloadPreview();
        }
      });
      footer.append(metaLeft, pager);
      gridBox.appendChild(footer);
    }
    container.appendChild(gridBox);
  }

  // src/panel/views/structure.ts
  var TYPE_PRESETS = {
    sqlite: ["TEXT", "INTEGER", "REAL", "BLOB", "NUMERIC", "DATETIME", "BOOLEAN"],
    mysql: ["VARCHAR(255)", "INT", "BIGINT", "TEXT", "DECIMAL(10,2)", "TINYINT(1)", "DATETIME", "TIMESTAMP", "JSON"],
    postgres: ["VARCHAR(255)", "TEXT", "INTEGER", "BIGINT", "NUMERIC(10,2)", "BOOLEAN", "TIMESTAMPTZ", "JSONB", "UUID"]
  };
  function quotePreviewIdent(name, driver) {
    if (driver === "mysql") return `\`${name.replace(/`/g, "``")}\``;
    return `"${name.replace(/"/g, '""')}"`;
  }
  function buildSqlPreview(opts) {
    const qt = quotePreviewIdent(opts.table, opts.driver);
    const qc = quotePreviewIdent(opts.colName || "new_col", opts.driver);
    const tp = opts.colType.trim() || "TEXT";
    const nullSql = opts.nullable ? "NULL" : "NOT NULL";
    const defSql = opts.hasDefault && opts.defaultVal.trim() !== "" ? ` DEFAULT ${/^-?\d+(?:\.\d+)?$/.test(opts.defaultVal.trim()) || /^(?:CURRENT_TIMESTAMP|NULL|TRUE|FALSE)$/i.test(opts.defaultVal.trim()) ? opts.defaultVal.trim() : `'${opts.defaultVal.trim().replace(/'/g, "''")}'`}` : "";
    if (opts.mode === "add") {
      const cmt = opts.driver === "mysql" && opts.comment.trim() ? ` COMMENT '${opts.comment.trim().replace(/'/g, "''")}'` : "";
      return `ALTER TABLE ${qt} ADD COLUMN ${qc} ${tp} ${nullSql}${defSql}${cmt};`;
    }
    const oldQc = quotePreviewIdent(opts.origName || opts.colName, opts.driver);
    if (opts.driver === "mysql") {
      const cmt = opts.comment.trim() ? ` COMMENT '${opts.comment.trim().replace(/'/g, "''")}'` : "";
      if (opts.origName && opts.colName !== opts.origName) {
        return `ALTER TABLE ${qt} CHANGE COLUMN ${oldQc} ${qc} ${tp} ${nullSql}${defSql}${cmt};`;
      }
      return `ALTER TABLE ${qt} MODIFY COLUMN ${qc} ${tp} ${nullSql}${defSql}${cmt};`;
    }
    if (opts.driver === "postgres") {
      const stmts = [];
      if (opts.origName && opts.colName !== opts.origName) {
        stmts.push(`ALTER TABLE ${qt} RENAME COLUMN ${oldQc} TO ${qc};`);
      }
      stmts.push(`ALTER TABLE ${qt} ALTER COLUMN ${qc} TYPE ${tp} USING ${qc}::${tp};`);
      stmts.push(`ALTER TABLE ${qt} ALTER COLUMN ${qc} ${opts.nullable ? "DROP NOT NULL" : "SET NOT NULL"};`);
      if (opts.hasDefault) {
        stmts.push(
          opts.defaultVal.trim() === "" ? `ALTER TABLE ${qt} ALTER COLUMN ${qc} DROP DEFAULT;` : `ALTER TABLE ${qt} ALTER COLUMN ${qc} SET DEFAULT ${opts.defaultVal.trim()};`
        );
      }
      return stmts.join("\n");
    }
    return `-- SQLite \u5C06\u5728\u5B89\u5168\u4E8B\u52A1\u4E2D\u91CD\u5EFA\u8868\u5E76\u66F4\u65B0 ${oldQc} -> ${qc} (${tp} ${nullSql}${defSql})`;
  }
  function openAlterColumnModal(opts) {
    const isModify = opts.mode === "modify" && Boolean(opts.column);
    const orig = opts.column;
    const driver = opts.conn.type;
    let colName = orig?.name || "";
    let colType = orig?.type || (driver === "sqlite" ? "TEXT" : "VARCHAR(255)");
    let nullable = orig ? orig.nullable !== false : true;
    let defaultVal = orig?.defaultValue != null ? String(orig.defaultValue) : "";
    let hasDefault = orig?.defaultValue != null;
    let commentVal = orig?.comment || "";
    const wrap = document.createElement("div");
    wrap.className = "adb-portal-scope";
    wrap.style.display = "flex";
    wrap.style.flexDirection = "column";
    wrap.style.gap = "12px";
    const statusHost = document.createElement("div");
    const formGrid = document.createElement("div");
    formGrid.className = "adb-form-grid";
    const previewPre = document.createElement("pre");
    previewPre.className = "adb-code-pre";
    previewPre.style.maxHeight = "120px";
    const updatePreview = () => {
      previewPre.textContent = buildSqlPreview({
        driver,
        table: opts.table,
        mode: opts.mode,
        origName: orig?.name,
        colName: colName.trim(),
        colType,
        nullable,
        hasDefault,
        defaultVal,
        comment: commentVal
      });
    };
    const nameField = document.createElement("div");
    nameField.className = "adb-field";
    const nameLbl = document.createElement("label");
    nameLbl.textContent = isModify ? "\u5B57\u6BB5\u540D\u79F0\uFF08\u53EF\u91CD\u547D\u540D\uFF09" : "\u65B0\u5B57\u6BB5\u540D\u79F0";
    const nameInput = createInput({
      value: colName,
      placeholder: "\u5982 status / extra_info",
      onInput: (v) => {
        colName = v;
        updatePreview();
      }
    });
    nameField.append(nameLbl, nameInput.el);
    const typeField = document.createElement("div");
    typeField.className = "adb-field";
    const typeLbl = document.createElement("label");
    typeLbl.textContent = "\u6570\u636E\u7C7B\u578B";
    const typeInput = createInput({
      value: colType,
      placeholder: "\u5982 VARCHAR(255) / BIGINT / TEXT",
      onInput: (v) => {
        colType = v;
        updatePreview();
      }
    });
    typeField.append(typeLbl, typeInput.el);
    const presetField = document.createElement("div");
    presetField.className = "adb-field adb-field--full";
    const presetLbl = document.createElement("label");
    presetLbl.textContent = "\u5E38\u7528\u7C7B\u578B\u5FEB\u6377\u586B\u5145";
    const presetBar = document.createElement("div");
    presetBar.style.display = "flex";
    presetBar.style.flexWrap = "wrap";
    presetBar.style.gap = "6px";
    const presets = TYPE_PRESETS[driver === "mysql" || driver === "postgres" ? driver : "sqlite"];
    for (const p of presets) {
      presetBar.appendChild(createButton({
        label: p,
        variant: "soft",
        size: "sm",
        onClick: () => {
          colType = p;
          typeInput.setValue(p);
          updatePreview();
        }
      }).el);
    }
    presetField.append(presetLbl, presetBar);
    const nullField = document.createElement("div");
    nullField.className = "adb-field";
    const nullLbl = document.createElement("label");
    nullLbl.textContent = "\u7A7A\u503C\u7EA6\u675F";
    const nullCb = createCheckbox({
      checked: nullable,
      label: "\u5141\u8BB8 NULL",
      onChange: (checked) => {
        nullable = checked;
        updatePreview();
      }
    });
    nullField.append(nullLbl, nullCb.el);
    const defField = document.createElement("div");
    defField.className = "adb-field";
    const defHead = document.createElement("div");
    defHead.style.display = "flex";
    defHead.style.alignItems = "center";
    defHead.style.justifyContent = "space-between";
    const defLbl = document.createElement("label");
    defLbl.textContent = "\u9ED8\u8BA4\u503C";
    const defCb = createCheckbox({
      checked: hasDefault,
      label: "\u542F\u7528\u9ED8\u8BA4\u503C",
      onChange: (checked) => {
        hasDefault = checked;
        updatePreview();
      }
    });
    defHead.append(defLbl, defCb.el);
    const defInput = createInput({
      value: defaultVal,
      placeholder: "\u5982 0 / 'pending' / CURRENT_TIMESTAMP",
      onInput: (v) => {
        defaultVal = v;
        if (v !== "" && !hasDefault) {
          hasDefault = true;
          defCb.setChecked(true);
        }
        updatePreview();
      }
    });
    defField.append(defHead, defInput.el);
    formGrid.append(nameField, typeField, presetField, nullField, defField);
    if (driver === "mysql" || driver === "postgres") {
      const cmtField = document.createElement("div");
      cmtField.className = "adb-field adb-field--full";
      const cmtLbl = document.createElement("label");
      cmtLbl.textContent = "\u5B57\u6BB5\u6CE8\u91CA\uFF08\u53EF\u9009\uFF09";
      const cmtInput = createInput({
        value: commentVal,
        placeholder: "\u5B57\u6BB5\u4E1A\u52A1\u8BF4\u660E",
        onInput: (v) => {
          commentVal = v;
          updatePreview();
        }
      });
      cmtField.append(cmtLbl, cmtInput.el);
      formGrid.appendChild(cmtField);
    }
    const sqlLbl = document.createElement("div");
    sqlLbl.style.fontSize = "12px";
    sqlLbl.style.fontWeight = "600";
    sqlLbl.style.color = "var(--rui-text-secondary)";
    sqlLbl.textContent = "\u5C06\u6267\u884C\u7684 DDL \u9884\u89C8";
    updatePreview();
    wrap.append(statusHost, formGrid, sqlLbl, previewPre);
    const footer = document.createElement("div");
    footer.style.display = "flex";
    footer.style.gap = "8px";
    footer.appendChild(createButton({ label: "\u53D6\u6D88", variant: "secondary", size: "sm", onClick: () => modal.close() }).el);
    const submitBtn = createButton({
      label: isModify ? "\u786E\u8BA4\u4FEE\u6539\u5B57\u6BB5" : "\u786E\u8BA4\u65B0\u589E\u5B57\u6BB5",
      variant: "primary",
      size: "sm",
      icon: "check",
      onClick: async () => {
        const nextName = colName.trim();
        if (!nextName) {
          statusHost.innerHTML = "";
          statusHost.appendChild(createAlert({ type: "error", title: "\u8BF7\u586B\u5199\u5B57\u6BB5\u540D\u79F0" }).el);
          return;
        }
        if (!colType.trim()) {
          statusHost.innerHTML = "";
          statusHost.appendChild(createAlert({ type: "error", title: "\u8BF7\u586B\u5199\u6570\u636E\u7C7B\u578B" }).el);
          return;
        }
        submitBtn.setLoading(true, "\u6267\u884C\u4E2D...");
        try {
          await apiRequest("POST", "/api/db/alter-table", {
            connection: opts.conn.id,
            database: opts.database || void 0,
            table: opts.table,
            action: isModify ? "modify" : "add",
            column: isModify ? orig.name : nextName,
            newName: nextName,
            type: colType.trim(),
            nullable,
            defaultValue: defaultVal,
            hasDefault,
            comment: commentVal,
            source: "ui"
          });
          toast.success(isModify ? `\u5DF2\u4FEE\u6539\u5B57\u6BB5 ${nextName}` : `\u5DF2\u65B0\u589E\u5B57\u6BB5 ${nextName}`);
          modal.close();
          opts.onSuccess();
        } catch (err) {
          statusHost.innerHTML = "";
          statusHost.appendChild(createAlert({
            type: "error",
            title: "\u4FEE\u6539\u8868\u7ED3\u6784\u5931\u8D25",
            description: err.message
          }).el);
        } finally {
          submitBtn.setLoading(false, isModify ? "\u786E\u8BA4\u4FEE\u6539\u5B57\u6BB5" : "\u786E\u8BA4\u65B0\u589E\u5B57\u6BB5");
        }
      }
    });
    footer.appendChild(submitBtn.el);
    const modal = createModal({
      title: isModify ? `\u4FEE\u6539\u5B57\u6BB5 \xB7 ${opts.table}.${orig.name}` : `\u65B0\u589E\u5B57\u6BB5 \xB7 ${opts.table}`,
      content: wrap,
      footer,
      closeOnBackdrop: false
    });
    modal.open();
  }
  function renderStructureView(container, state, actions) {
    container.innerHTML = "";
    if (state.schemaError || state.previewError) {
      container.appendChild(createAlert({
        type: "error",
        title: "\u83B7\u53D6\u7ED3\u6784\u4FE1\u606F\u5931\u8D25",
        description: state.schemaError || state.previewError
      }).el);
      return;
    }
    if (!state.activeTable || state.activeTable === "*") {
      container.appendChild(createEmpty({
        icon: "layers",
        description: "\u8BF7\u5728\u5DE6\u4FA7\u9009\u62E9\u5177\u4F53\u7684\u6570\u636E\u8868\u3001\u96C6\u5408\u6216 Redis Key \u4EE5\u67E5\u770B\u7ED3\u6784\u8BE6\u60C5"
      }).el);
      return;
    }
    if (state.schemaLoading && !state.schemaInfo) {
      const skelWrap = document.createElement("div");
      skelWrap.style.display = "flex";
      skelWrap.style.flexDirection = "column";
      skelWrap.style.gap = "10px";
      for (let i = 0; i < 5; i++) {
        skelWrap.appendChild(createSkeleton({ height: "24px", width: i === 0 ? "45%" : "100%" }).el);
      }
      const c = createCard({ title: "\u52A0\u8F7D\u7ED3\u6784\u4E2D...", content: skelWrap });
      container.appendChild(c.el);
      return;
    }
    const info = state.schemaInfo;
    if (!info) {
      container.appendChild(createEmpty({ icon: "layers", description: "\u6682\u65E0\u7ED3\u6784\u4FE1\u606F" }).el);
      return;
    }
    const conn = actions?.activeConn || null;
    const canAlter = Boolean(
      conn && (conn.type === "sqlite" || conn.type === "mysql" || conn.type === "postgres") && info.kind !== "view"
    );
    const isReadOnly = conn ? conn.readOnly !== false : true;
    const scroll = document.createElement("div");
    scroll.className = "adb-scroll-pane";
    const stats = info.stats || {};
    const descItems = [
      { label: "\u5BF9\u8C61\u540D\u79F0", value: info.table },
      { label: "\u7C7B\u578B", value: String(info.kind || "table") },
      { label: "\u4F30\u8BA1/\u603B\u884C\u6570", value: stats.rowCount != null ? String(stats.rowCount) : "\u2014" },
      { label: "\u5B57\u6BB5\u6570", value: String(info.columns?.length ?? 0) },
      { label: "\u7D22\u5F15\u6570", value: String(info.indexes?.length ?? 0) }
    ];
    if (stats.memoryBytes != null) {
      descItems.push({ label: "\u5185\u5B58\u5360\u7528", value: formatBytes(Number(stats.memoryBytes)) });
    }
    if (stats.encoding) {
      descItems.push({ label: "\u5185\u90E8\u7F16\u7801", value: String(stats.encoding) });
    }
    scroll.appendChild(createDescriptions({
      title: "\u5BF9\u8C61\u6982\u89C8",
      columns: 3,
      items: descItems
    }).el);
    const rawColumns = info.columns || [];
    const colRows = rawColumns.map((c) => ({
      name: c.name,
      type: c.type || "\u2014",
      nullable: c.nullable ? "YES" : "NO",
      key: c.pk ? "PRI" : c.key || "\u2014",
      defaultValue: c.defaultValue ?? null,
      extra: [c.extra, c.comment].filter(Boolean).join(" \xB7 ") || "\u2014"
    }));
    const colTable = renderRichDataTable({
      columns: [
        { key: "name", title: "\u5B57\u6BB5\u540D", pk: false },
        { key: "type", title: "\u6570\u636E\u7C7B\u578B" },
        { key: "nullable", title: "\u5141\u8BB8 NULL" },
        { key: "key", title: "\u952E" },
        { key: "defaultValue", title: "\u9ED8\u8BA4\u503C" },
        { key: "extra", title: "\u5907\u6CE8 / \u989D\u5916\u5C5E\u6027" }
      ],
      rows: colRows,
      sortable: false,
      emptyText: "\u65E0\u5B57\u6BB5\u5B9A\u4E49",
      rowActions: canAlter ? (_row, rowIdx) => {
        const colMeta = rawColumns[rowIdx];
        if (!colMeta) return null;
        const actWrap = document.createElement("div");
        actWrap.style.display = "inline-flex";
        actWrap.style.gap = "4px";
        actWrap.appendChild(createButton({
          label: "\u4FEE\u6539",
          variant: "ghost",
          size: "sm",
          icon: "pencil",
          disabled: isReadOnly,
          tooltip: isReadOnly ? "\u53EA\u8BFB\u6A21\u5F0F\u7981\u6B62\u4FEE\u6539\u5B57\u6BB5\uFF0C\u8BF7\u7F16\u8F91\u8FDE\u63A5\u5173\u95ED\u300C\u53EA\u8BFB\u4FDD\u62A4\u300D" : "\u4FEE\u6539\u5B57\u6BB5\u540D\u3001\u7C7B\u578B\u3001\u53EF\u7A7A\u6216\u9ED8\u8BA4\u503C",
          onClick: () => openAlterColumnModal({
            conn,
            database: state.activeDatabase,
            table: info.table,
            mode: "modify",
            column: colMeta,
            onSuccess: () => actions?.onSchemaChanged?.()
          })
        }).el);
        const delTrigger = createButton({
          label: "",
          variant: "ghost",
          size: "sm",
          icon: "trash-2",
          disabled: isReadOnly || rawColumns.length <= 1,
          tooltip: isReadOnly ? "\u53EA\u8BFB\u6A21\u5F0F\u7981\u6B62\u5220\u9664\u5B57\u6BB5" : "\u5220\u9664\u8BE5\u5B57\u6BB5 (DROP COLUMN)"
        });
        if (isReadOnly || rawColumns.length <= 1) {
          actWrap.appendChild(delTrigger.el);
        } else {
          const delPop = createPopconfirm({
            trigger: delTrigger.el,
            title: `\u786E\u8BA4\u5220\u9664\u5B57\u6BB5\u300C${colMeta.name}\u300D\uFF1F\u8BE5\u5217\u6570\u636E\u5C06\u6C38\u4E45\u4E22\u5931\uFF01`,
            confirmText: "\u786E\u8BA4\u5220\u9664",
            onConfirm: async () => {
              try {
                await apiRequest("POST", "/api/db/alter-table", {
                  connection: conn.id,
                  database: state.activeDatabase || void 0,
                  table: info.table,
                  action: "drop",
                  column: colMeta.name,
                  source: "ui"
                });
                toast.success(`\u5DF2\u5220\u9664\u5B57\u6BB5 ${colMeta.name}`);
                actions?.onSchemaChanged?.();
              } catch (err) {
                toast.error(err.message);
              }
            }
          });
          actWrap.appendChild(delPop.el);
        }
        return actWrap;
      } : void 0
    });
    const addColBtn = canAlter ? createButton({
      label: "\u65B0\u589E\u5B57\u6BB5",
      variant: "soft",
      size: "sm",
      icon: "plus",
      disabled: isReadOnly,
      tooltip: isReadOnly ? "\u53EA\u8BFB\u6A21\u5F0F\u7981\u6B62\u65B0\u589E\u5B57\u6BB5\uFF0C\u8BF7\u7F16\u8F91\u8FDE\u63A5\u5173\u95ED\u300C\u53EA\u8BFB\u4FDD\u62A4\u300D" : "\u5411\u5F53\u524D\u8868\u6DFB\u52A0\u65B0\u5217 (ADD COLUMN)",
      onClick: () => openAlterColumnModal({
        conn,
        database: state.activeDatabase,
        table: info.table,
        mode: "add",
        onSuccess: () => actions?.onSchemaChanged?.()
      })
    }).el : void 0;
    scroll.appendChild(createCard({
      title: `\u5B57\u6BB5\u5B9A\u4E49 (${colRows.length})`,
      headerExtra: addColBtn,
      content: colTable
    }).el);
    if (info.indexes && info.indexes.length > 0) {
      const idxRows = info.indexes.map((idx) => ({
        name: idx.name,
        unique: idx.unique ? "UNIQUE" : "INDEX",
        columns: idx.columns && idx.columns.length > 0 ? idx.columns.join(", ") : idx.definition || "\u2014",
        type: idx.type || "\u2014"
      }));
      const idxTable = renderRichDataTable({
        columns: [
          { key: "name", title: "\u7D22\u5F15\u540D" },
          { key: "unique", title: "\u552F\u4E00\u6027" },
          { key: "columns", title: "\u5305\u542B\u5217 / \u5B9A\u4E49" },
          { key: "type", title: "\u7C7B\u578B" }
        ],
        rows: idxRows,
        sortable: false
      });
      scroll.appendChild(createCard({
        title: `\u7D22\u5F15 (${idxRows.length})`,
        content: idxTable
      }).el);
    }
    if (info.ddl) {
      const pre = document.createElement("pre");
      pre.className = "adb-code-pre";
      pre.textContent = info.ddl;
      const copyBtn = createButton({
        label: "\u590D\u5236 DDL",
        variant: "soft",
        size: "sm",
        icon: "code-2",
        onClick: () => void copyText(info.ddl || "", "DDL")
      });
      scroll.appendChild(createCard({
        title: "DDL / \u5B9A\u4E49",
        headerExtra: copyBtn.el,
        content: pre
      }).el);
    }
    container.appendChild(scroll);
  }

  // src/panel/views/queryConsole.ts
  var SQL_KEYWORDS = [
    "SELECT",
    "FROM",
    "WHERE",
    "AND",
    "OR",
    "NOT",
    "IN",
    "IS NULL",
    "IS NOT NULL",
    "ORDER BY",
    "GROUP BY",
    "HAVING",
    "LIMIT",
    "OFFSET",
    "INNER JOIN",
    "LEFT JOIN",
    "RIGHT JOIN",
    "ON",
    "AS",
    "DISTINCT",
    "COUNT(*)",
    "SUM(",
    "AVG(",
    "MIN(",
    "MAX(",
    "INSERT INTO",
    "VALUES",
    "UPDATE",
    "SET",
    "DELETE FROM",
    "LIKE",
    "BETWEEN",
    "CASE WHEN"
  ];
  var REDIS_COMMANDS = [
    "GET",
    "SET",
    "MGET",
    "DEL",
    "EXISTS",
    "TTL",
    "PTTL",
    "EXPIRE",
    "PERSIST",
    "TYPE",
    "HGET",
    "HGETALL",
    "HSET",
    "HDEL",
    "HLEN",
    "LRANGE",
    "LLEN",
    "RPUSH",
    "LPUSH",
    "SMEMBERS",
    "SCARD",
    "SADD",
    "SREM",
    "ZRANGE",
    "ZCARD",
    "ZADD",
    "ZREM",
    "SCAN",
    "INFO",
    "DBSIZE"
  ];
  function formatQueryText(raw, type) {
    const src = String(raw || "").trim();
    if (!src) return "";
    if (type === "mongodb") {
      try {
        return JSON.stringify(JSON.parse(src), null, 2);
      } catch {
        return src;
      }
    }
    if (type === "redis") {
      return src.replace(/\s+/g, " ").trim();
    }
    const literals = [];
    const placeholder = (i) => `__LIT_${i}__`;
    let work = src.replace(/'(?:''|[^'])*'|"(?:""|[^"])*"|`(?:``|[^`])*`/g, (m) => {
      const idx = literals.length;
      literals.push(m);
      return placeholder(idx);
    });
    work = work.replace(/\s+/g, " ").trim();
    const clausePatterns = [
      [/\b(select)\b/gi, "SELECT"],
      [/\b(distinct)\b/gi, "DISTINCT"],
      [/\b(from)\b/gi, "\nFROM"],
      [/\b(inner\s+join)\b/gi, "\nINNER JOIN"],
      [/\b(left\s+(?:outer\s+)?join)\b/gi, "\nLEFT JOIN"],
      [/\b(right\s+(?:outer\s+)?join)\b/gi, "\nRIGHT JOIN"],
      [/\b(full\s+(?:outer\s+)?join)\b/gi, "\nFULL JOIN"],
      [/\b(cross\s+join)\b/gi, "\nCROSS JOIN"],
      [/(?<!INNER |LEFT |RIGHT |FULL |CROSS )\b(join)\b/gi, "\nJOIN"],
      [/\b(where)\b/gi, "\nWHERE"],
      [/\b(group\s+by)\b/gi, "\nGROUP BY"],
      [/\b(having)\b/gi, "\nHAVING"],
      [/\b(order\s+by)\b/gi, "\nORDER BY"],
      [/\b(limit)\b/gi, "\nLIMIT"],
      [/\b(offset)\b/gi, "\nOFFSET"],
      [/\b(union\s+all|union)\b/gi, (m) => `
${m.toUpperCase()}
`],
      [/\b(insert\s+into)\b/gi, "INSERT INTO"],
      [/\b(values)\b/gi, "\nVALUES"],
      [/\b(update)\b/gi, "UPDATE"],
      [/\b(set)\b/gi, "\nSET"],
      [/\b(delete\s+from)\b/gi, "DELETE FROM"],
      [/\b(and)\b/gi, "\n  AND"],
      [/\b(or)\b/gi, "\n  OR"],
      [/\b(on|as|in|not|null|is|like|between|desc|asc|case|when|then|else|end)\b/gi, (m) => m.toUpperCase()]
    ];
    for (const [re, rep] of clausePatterns) {
      work = typeof rep === "function" ? work.replace(re, rep) : work.replace(re, rep);
    }
    work = work.replace(/[ \t]+\n/g, "\n").replace(/\n{2,}/g, "\n").trim();
    work = work.replace(/__LIT_(\d+)__/g, (_, n) => literals[Number(n)] ?? "");
    return work;
  }
  function computeSuggestions(text, caret, state, activeConn) {
    const before = text.slice(0, caret);
    if (activeConn.type === "mongodb") return null;
    if (activeConn.type === "redis") {
      const m = before.match(/(?:^|\s)([A-Za-z0-9:_-]+)$/);
      if (!m) return null;
      const prefix2 = m[1];
      const replaceStart2 = caret - prefix2.length;
      const isFirstWord = before.trim().length === prefix2.length;
      const items2 = [];
      if (isFirstWord) {
        for (const cmd of REDIS_COMMANDS) {
          if (cmd.toLowerCase().startsWith(prefix2.toLowerCase())) {
            items2.push({ label: cmd, insert: cmd + " ", kind: "Redis \u547D\u4EE4" });
          }
        }
      } else {
        for (const t of state.tables) {
          if (t.name !== "*" && t.name.toLowerCase().includes(prefix2.toLowerCase())) {
            items2.push({ label: t.name, insert: t.name, kind: `Key (${t.type})` });
          }
        }
      }
      return items2.length > 0 ? { replaceStart: replaceStart2, items: items2.slice(0, 12) } : null;
    }
    const dotMatch = before.match(/([A-Za-z_][A-Za-z0-9_]*)\.([A-Za-z0-9_]*)$/);
    const cacheKey = `${activeConn.id}:${state.activeDatabase || "default"}`;
    const colMap = state.schemaColumnsCache[cacheKey] || {};
    if (dotMatch) {
      const tblName = dotMatch[1];
      const colPrefix = dotMatch[2].toLowerCase();
      const replaceStart2 = caret - dotMatch[2].length;
      const exactCols = colMap[tblName] || Object.entries(colMap).find(([k]) => k.toLowerCase() === tblName.toLowerCase())?.[1] || [];
      const items2 = exactCols.filter((c) => !colPrefix || c.toLowerCase().startsWith(colPrefix)).map((c) => ({ label: c, insert: c, kind: `${tblName} \u5B57\u6BB5` }));
      return items2.length > 0 ? { replaceStart: replaceStart2, items: items2.slice(0, 14) } : null;
    }
    const wordMatch = before.match(/([A-Za-z_][A-Za-z0-9_]*)$/);
    if (!wordMatch) return null;
    const prefix = wordMatch[1];
    const lowerPrefix = prefix.toLowerCase();
    const replaceStart = caret - prefix.length;
    const beforeWord = before.slice(0, replaceStart).trimEnd();
    const expectTable = /\b(FROM|JOIN|UPDATE|INTO|TABLE|DESCRIBE)$/i.test(beforeWord);
    const mentionedTables = /* @__PURE__ */ new Set();
    const refMatches = text.matchAll(/\b(?:FROM|JOIN|UPDATE|INTO)\s+[`"]?([A-Za-z0-9_.]+)[`"]?/gi);
    for (const rm of refMatches) {
      if (rm[1]) mentionedTables.add(rm[1]);
    }
    if (state.activeTable && state.activeTable !== "*") {
      mentionedTables.add(state.activeTable);
    }
    const items = [];
    const seen = /* @__PURE__ */ new Set();
    const push = (label, insert, kind) => {
      const k = `${kind}:${label}`;
      if (seen.has(k)) return;
      seen.add(k);
      items.push({ label, insert, kind });
    };
    if (expectTable) {
      for (const t of state.tables) {
        if (t.name.toLowerCase().includes(lowerPrefix)) {
          push(t.name, t.name, t.type || "\u8868");
        }
      }
    } else {
      for (const tbl of mentionedTables) {
        const cols = colMap[tbl] || [];
        for (const c of cols) {
          if (c.toLowerCase().startsWith(lowerPrefix)) {
            push(c, c, `${tbl} \u5B57\u6BB5`);
          }
        }
      }
      for (const t of state.tables) {
        if (t.name.toLowerCase().startsWith(lowerPrefix)) {
          push(t.name, t.name, t.type || "\u8868");
        }
      }
      for (const kw of SQL_KEYWORDS) {
        if (kw.toLowerCase().startsWith(lowerPrefix)) {
          push(kw, kw, "SQL \u5173\u952E\u5B57");
        }
      }
    }
    return items.length > 0 ? { replaceStart, items: items.slice(0, 12) } : null;
  }
  function renderQueryConsoleView(container, state, activeConn, actions) {
    container.innerHTML = "";
    const meta = DRIVER_META[activeConn.type];
    const tab = getActiveQueryTab(state);
    if (!tab.query && state.queryText) {
      tab.query = state.queryText;
    } else if (!tab.query) {
      tab.query = meta.snippets[0]?.query || "";
    }
    state.queryText = tab.query;
    const effectiveMaskOn = state.maskOverride !== null ? state.maskOverride : activeConn.maskSensitive !== false;
    const runQuery = async (allowWrite = false) => {
      const q = tab.query.trim();
      if (!q) {
        toast.warning("\u8BF7\u8F93\u5165\u67E5\u8BE2\u8BED\u53E5");
        return;
      }
      tab.loading = true;
      tab.error = "";
      tab.explainResult = null;
      actions.rerender();
      try {
        const res2 = await apiRequest("POST", "/api/db/query", {
          connection: activeConn.id,
          database: state.activeDatabase || void 0,
          query: q,
          allowWrite,
          limit: 500,
          source: "ui",
          maskSensitive: effectiveMaskOn
        });
        if (res2.needsConfirmation) {
          tab.loading = false;
          actions.rerender();
          openWriteConfirmModal({
            summary: res2.summary || "\u53D7\u63A7\u5199\u5165\u786E\u8BA4",
            warning: res2.warning || "\u8BE5\u64CD\u4F5C\u5C06\u4FEE\u6539\u6570\u636E\u5E93\u5185\u5BB9",
            riskLevel: res2.riskLevel || "medium",
            query: q,
            onConfirm: () => void runQuery(true)
          });
          return;
        }
        if (!res2.ok) {
          tab.error = res2.error || "\u6267\u884C\u5931\u8D25";
          tab.result = null;
        } else {
          tab.result = res2;
          tab.error = "";
          toast.success(`\u6267\u884C\u6210\u529F \xB7 ${res2.rowCount ?? 0} \u884C (${res2.executionMs ?? 0} ms)`);
        }
        void actions.refreshHistory();
      } catch (err) {
        tab.error = err.message;
        tab.result = null;
      } finally {
        tab.loading = false;
        actions.rerender();
      }
    };
    const runExplain = async () => {
      const q = tab.query.trim();
      if (!q) {
        toast.warning("\u8BF7\u5148\u8F93\u5165\u8981\u5206\u6790\u7684\u67E5\u8BE2\u8BED\u53E5");
        return;
      }
      tab.loading = true;
      tab.error = "";
      actions.rerender();
      try {
        const res2 = await apiRequest("POST", "/api/db/explain", {
          connection: activeConn.id,
          database: state.activeDatabase || void 0,
          query: q
        });
        if (!res2.ok) {
          tab.error = res2.error || "\u6267\u884C\u8BA1\u5212\u5206\u6790\u5931\u8D25";
          tab.explainResult = null;
        } else {
          tab.explainResult = res2;
          tab.error = "";
          if (res2.warnings && res2.warnings.length > 0) {
            toast.warning(`\u6267\u884C\u8BA1\u5212\u53D1\u73B0 ${res2.warnings.length} \u9879\u6027\u80FD\u544A\u8B66`);
          } else {
            toast.success(`\u6267\u884C\u8BA1\u5212\u751F\u6210\u6210\u529F (${res2.executionMs ?? 0} ms)`);
          }
        }
      } catch (err) {
        tab.error = err.message;
        tab.explainResult = null;
      } finally {
        tab.loading = false;
        actions.rerender();
      }
    };
    const qtabsBar = document.createElement("div");
    qtabsBar.className = "adb-qtabs";
    for (const t of state.queryTabs) {
      const pill = document.createElement("div");
      pill.className = t.id === tab.id ? "adb-qtab is-active" : "adb-qtab";
      const lbl = document.createElement("span");
      lbl.textContent = t.title;
      lbl.title = "\u53CC\u51FB\u91CD\u547D\u540D\u6807\u7B7E";
      lbl.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        const inp = document.createElement("input");
        inp.type = "text";
        inp.value = t.title;
        inp.style.width = "88px";
        inp.style.border = "1px solid var(--rui-brand-primary)";
        inp.style.borderRadius = "5px";
        inp.style.fontSize = "12px";
        inp.style.padding = "1px 4px";
        lbl.replaceWith(inp);
        inp.focus();
        inp.select();
        const done = () => {
          const nextTitle = inp.value.trim();
          if (nextTitle) t.title = nextTitle;
          actions.rerender();
        };
        inp.addEventListener("keydown", (ke) => {
          if (ke.key === "Enter") done();
          else if (ke.key === "Escape") actions.rerender();
        });
        inp.addEventListener("blur", done);
      });
      pill.appendChild(lbl);
      if (state.queryTabs.length > 1) {
        const closeBtn = document.createElement("button");
        closeBtn.type = "button";
        closeBtn.className = "adb-qtab-close";
        closeBtn.textContent = "\xD7";
        closeBtn.title = "\u5173\u95ED\u67E5\u8BE2\u6807\u7B7E";
        closeBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const idx = state.queryTabs.findIndex((item) => item.id === t.id);
          state.queryTabs = state.queryTabs.filter((item) => item.id !== t.id);
          if (state.activeQueryTabId === t.id) {
            const fallback = state.queryTabs[Math.max(0, idx - 1)] || state.queryTabs[0];
            state.activeQueryTabId = fallback.id;
            state.queryText = fallback.query;
          }
          actions.rerender();
        });
        pill.appendChild(closeBtn);
      }
      pill.addEventListener("click", () => {
        if (state.activeQueryTabId !== t.id) {
          state.activeQueryTabId = t.id;
          state.queryText = t.query;
          actions.rerender();
        }
      });
      qtabsBar.appendChild(pill);
    }
    qtabsBar.appendChild(createButton({
      label: "\u65B0\u5EFA\u67E5\u8BE2",
      variant: "ghost",
      size: "sm",
      icon: "plus",
      onClick: () => {
        const next = createQueryTab(`\u67E5\u8BE2 ${state.queryTabs.length + 1}`, "");
        state.queryTabs.push(next);
        state.activeQueryTabId = next.id;
        state.queryText = "";
        actions.rerender();
      }
    }).el);
    const editorWrap = document.createElement("div");
    editorWrap.className = "adb-console-editor";
    editorWrap.appendChild(qtabsBar);
    const editorBox = document.createElement("div");
    editorBox.className = "adb-editor-box";
    const textarea = createInput({
      textarea: true,
      rows: 5,
      value: tab.query,
      placeholder: `${meta.placeholder}\uFF08\u8F93\u5165\u8868/\u5217\u540D\u53EF\u81EA\u52A8\u8865\u5168\uFF0CCtrl+Space \u624B\u52A8\u89E6\u53D1\uFF0CCtrl+Enter \u6267\u884C\uFF09`,
      className: "adb-sql-textarea",
      onInput: (v) => {
        tab.query = v;
        state.queryText = v;
      }
    });
    const acPopup = document.createElement("div");
    acPopup.className = "adb-autocomplete";
    acPopup.style.display = "none";
    let acState = null;
    const hideAc = () => {
      acState = null;
      acPopup.style.display = "none";
      acPopup.innerHTML = "";
    };
    const applySuggestion = (item) => {
      const ta = textarea.el;
      if (!acState) return;
      const caret = ta.selectionStart ?? ta.value.length;
      const nextVal = ta.value.slice(0, acState.replaceStart) + item.insert + ta.value.slice(caret);
      const nextCaret = acState.replaceStart + item.insert.length;
      tab.query = nextVal;
      state.queryText = nextVal;
      textarea.setValue(nextVal);
      ta.focus();
      ta.setSelectionRange(nextCaret, nextCaret);
      hideAc();
    };
    const renderAc = () => {
      if (!acState || acState.items.length === 0) {
        hideAc();
        return;
      }
      acPopup.innerHTML = "";
      acState.items.forEach((item, idx) => {
        const row = document.createElement("div");
        row.className = idx === acState.activeIdx ? "adb-ac-item is-active" : "adb-ac-item";
        const nameEl = document.createElement("span");
        nameEl.className = "adb-ac-name";
        nameEl.textContent = item.label;
        const kindEl = document.createElement("span");
        kindEl.className = "adb-ac-kind";
        kindEl.textContent = item.kind;
        row.append(nameEl, kindEl);
        row.addEventListener("mousedown", (e) => {
          e.preventDefault();
          applySuggestion(item);
        });
        acPopup.appendChild(row);
      });
      acPopup.style.display = "flex";
    };
    const updateAc = () => {
      const ta = textarea.el;
      const caret = ta.selectionStart ?? ta.value.length;
      const found = computeSuggestions(ta.value, caret, state, activeConn);
      if (!found) {
        hideAc();
        return;
      }
      acState = { ...found, activeIdx: 0 };
      renderAc();
    };
    textarea.el.addEventListener("input", () => updateAc());
    textarea.el.addEventListener("blur", () => {
      window.setTimeout(() => hideAc(), 120);
    });
    textarea.el.addEventListener("keydown", (e) => {
      const ke = e;
      if (ke.ctrlKey && ke.code === "Space") {
        ke.preventDefault();
        updateAc();
        return;
      }
      if (acState && acState.items.length > 0) {
        if (ke.key === "ArrowDown") {
          ke.preventDefault();
          acState.activeIdx = (acState.activeIdx + 1) % acState.items.length;
          renderAc();
          return;
        }
        if (ke.key === "ArrowUp") {
          ke.preventDefault();
          acState.activeIdx = (acState.activeIdx - 1 + acState.items.length) % acState.items.length;
          renderAc();
          return;
        }
        if (ke.key === "Tab" || ke.key === "Enter" && !ke.ctrlKey && !ke.metaKey) {
          ke.preventDefault();
          applySuggestion(acState.items[acState.activeIdx]);
          return;
        }
        if (ke.key === "Escape") {
          ke.preventDefault();
          hideAc();
          return;
        }
      }
      if ((ke.ctrlKey || ke.metaKey) && ke.key === "Enter") {
        ke.preventDefault();
        hideAc();
        void runQuery(false);
      }
    });
    editorBox.append(textarea.el, acPopup);
    editorWrap.appendChild(editorBox);
    const actionRow = document.createElement("div");
    actionRow.style.display = "flex";
    actionRow.style.alignItems = "center";
    actionRow.style.justifyContent = "space-between";
    actionRow.style.gap = "8px";
    actionRow.style.flexWrap = "wrap";
    const snippetsWrap = document.createElement("div");
    snippetsWrap.className = "adb-snippets";
    for (const s of meta.snippets) {
      snippetsWrap.appendChild(createButton({
        label: s.label,
        variant: "soft",
        size: "sm",
        onClick: () => {
          tab.query = s.query;
          state.queryText = s.query;
          textarea.setValue(s.query);
        }
      }).el);
    }
    const btnsWrap = document.createElement("div");
    btnsWrap.style.display = "flex";
    btnsWrap.style.alignItems = "center";
    btnsWrap.style.gap = "6px";
    btnsWrap.style.flexWrap = "wrap";
    btnsWrap.appendChild(createBadge({
      label: activeConn.readOnly !== false ? "\u53EA\u8BFB\u4FDD\u62A4\u4E2D" : "\u53D7\u63A7\u53EF\u5199",
      variant: activeConn.readOnly !== false ? "success" : "warning",
      dotStatus: activeConn.readOnly !== false ? "live" : "warn"
    }).el);
    btnsWrap.appendChild(createButton({
      label: "\u683C\u5F0F\u5316",
      variant: "secondary",
      size: "sm",
      icon: "sparkles",
      tooltip: activeConn.type === "mongodb" ? "\u7F8E\u5316 JSON \u67E5\u8BE2" : "\u4E00\u952E\u683C\u5F0F\u5316 SQL \u5173\u952E\u5B57\u4E0E\u7F29\u8FDB",
      onClick: () => {
        const formatted = formatQueryText(tab.query, activeConn.type);
        tab.query = formatted;
        state.queryText = formatted;
        textarea.setValue(formatted);
      }
    }).el);
    if (activeConn.type !== "redis") {
      btnsWrap.appendChild(createButton({
        label: "\u6267\u884C\u8BA1\u5212",
        variant: "secondary",
        size: "sm",
        icon: "zap",
        loading: tab.loading,
        tooltip: "\u8FD0\u884C EXPLAIN \u5206\u6790\u7D22\u5F15\u547D\u4E2D\u4E0E\u5168\u8868\u626B\u63CF\u98CE\u9669",
        onClick: () => void runExplain()
      }).el);
    }
    btnsWrap.appendChild(createButton({
      label: "\u6E05\u7A7A",
      variant: "ghost",
      size: "sm",
      onClick: () => {
        tab.query = "";
        state.queryText = "";
        textarea.setValue("");
      }
    }).el);
    const runBtn = createButton({
      label: "\u6267\u884C (Ctrl+Enter)",
      variant: "primary",
      size: "sm",
      icon: "play",
      loading: tab.loading,
      onClick: () => void runQuery(false)
    });
    btnsWrap.appendChild(runBtn.el);
    actionRow.append(snippetsWrap, btnsWrap);
    editorWrap.appendChild(actionRow);
    container.appendChild(createCard({
      title: `${meta.label} \u63A7\u5236\u53F0`,
      content: editorWrap
    }).el);
    if (tab.error) {
      container.appendChild(createAlert({
        type: "error",
        title: "\u67E5\u8BE2\u88AB\u62E6\u622A\u6216\u6267\u884C\u51FA\u9519",
        description: tab.error,
        closable: true,
        onClose: () => {
          tab.error = "";
        }
      }).el);
      return;
    }
    if (tab.explainResult) {
      const exp = tab.explainResult;
      const warns = exp.warnings || [];
      if (warns.length > 0) {
        container.appendChild(createAlert({
          type: "warning",
          title: `\u6162\u67E5\u8BE2 / \u5168\u8868\u626B\u63CF\u98CE\u9669\u544A\u8B66 (${warns.length})`,
          description: warns.join("\n")
        }).el);
      } else {
        container.appendChild(createAlert({
          type: "success",
          title: "\u6267\u884C\u8BA1\u5212\u5065\u5EB7",
          description: `\u672A\u68C0\u6D4B\u5230\u660E\u663E\u5168\u8868\u626B\u63CF\u6216\u4E34\u65F6\u6392\u5E8F\u544A\u8B66\uFF08\u8017\u65F6 ${exp.executionMs ?? 0} ms\uFF09\u3002`
        }).el);
      }
      const planBox = document.createElement("div");
      planBox.className = "adb-grid-box";
      const planHead = document.createElement("div");
      planHead.className = "adb-grid-footer";
      planHead.style.borderTop = "none";
      planHead.style.borderBottom = "1px solid var(--rui-border-hairline)";
      const planInfo = document.createElement("div");
      planInfo.className = "adb-toolbar-group";
      planInfo.appendChild(createBadge({
        label: `EXPLAIN (${exp.dialect || activeConn.type}) \xB7 ${exp.executionMs ?? 0} ms`,
        variant: warns.length > 0 ? "warning" : "brand"
      }).el);
      const planActs = document.createElement("div");
      planActs.className = "adb-toolbar-group";
      planActs.appendChild(createButton({
        label: tab.viewMode === "table" ? "\u67E5\u770B\u539F\u59CB JSON" : "\u5207\u56DE\u8BA1\u5212\u8868",
        variant: "secondary",
        size: "sm",
        icon: "code-2",
        onClick: () => {
          tab.viewMode = tab.viewMode === "table" ? "json" : "table";
          actions.rerender();
        }
      }).el);
      planActs.appendChild(createButton({
        label: "\u5173\u95ED\u8BA1\u5212",
        variant: "ghost",
        size: "sm",
        onClick: () => {
          tab.explainResult = null;
          actions.rerender();
        }
      }).el);
      planHead.append(planInfo, planActs);
      planBox.appendChild(planHead);
      const planBody = document.createElement("div");
      planBody.className = "adb-grid-scroll";
      if (tab.viewMode === "json") {
        const pre = document.createElement("pre");
        pre.className = "adb-code-pre";
        pre.style.border = "none";
        pre.style.maxHeight = "none";
        pre.textContent = JSON.stringify(exp.rawPlan ?? exp.rows, null, 2);
        planBody.appendChild(pre);
      } else {
        planBody.appendChild(renderRichDataTable({
          columns: exp.columns || [],
          rows: exp.rows || [],
          sortable: false
        }));
      }
      planBox.appendChild(planBody);
      container.appendChild(planBox);
      return;
    }
    if (!tab.result) {
      container.appendChild(createEmpty({
        icon: "terminal",
        description: "\u8F93\u5165\u8BED\u53E5\u540E\u70B9\u51FB\u300C\u6267\u884C\u300D\u6216\u6309 Ctrl+Enter \u67E5\u770B\u7ED3\u679C\uFF0C\u4E5F\u53EF\u70B9\u51FB\u300C\u6267\u884C\u8BA1\u5212\u300D\u68C0\u67E5\u7D22\u5F15\u547D\u4E2D"
      }).el);
      return;
    }
    const res = tab.result;
    const resultBox = document.createElement("div");
    resultBox.className = "adb-grid-box";
    const resHead = document.createElement("div");
    resHead.className = "adb-grid-footer";
    resHead.style.borderTop = "none";
    resHead.style.borderBottom = "1px solid var(--rui-border-hairline)";
    const infoGroup = document.createElement("div");
    infoGroup.className = "adb-toolbar-group";
    infoGroup.appendChild(createBadge({
      label: `${res.rowCount ?? 0} \u884C \xB7 ${res.executionMs ?? 0} ms`,
      variant: "brand"
    }).el);
    if (res.truncated) {
      infoGroup.appendChild(createBadge({
        label: "\u7ED3\u679C\u5DF2\u622A\u65AD\u81F3\u9884\u89C8\u4E0A\u9650",
        variant: "warning"
      }).el);
    }
    if (res.maskSensitive && res.maskedColumns && res.maskedColumns.length > 0) {
      infoGroup.appendChild(createBadge({
        label: `\u5DF2\u8131\u654F: ${res.maskedColumns.join(", ")}`,
        variant: "warning"
      }).el);
    }
    const viewActions = document.createElement("div");
    viewActions.className = "adb-toolbar-group";
    viewActions.appendChild(createButton({
      label: tab.viewMode === "table" ? "\u5207\u5230 JSON" : "\u5207\u5230\u8868\u683C",
      variant: "secondary",
      size: "sm",
      icon: tab.viewMode === "table" ? "code-2" : "table",
      onClick: () => {
        tab.viewMode = tab.viewMode === "table" ? "json" : "table";
        actions.rerender();
      }
    }).el);
    const cols = res.columns || [];
    const rows = res.rows || [];
    viewActions.appendChild(createButton({
      label: "CSV",
      variant: "secondary",
      size: "sm",
      icon: "download",
      disabled: rows.length === 0,
      onClick: () => exportRowsAsCsv("query-result.csv", cols, rows)
    }).el);
    viewActions.appendChild(createButton({
      label: "JSON",
      variant: "secondary",
      size: "sm",
      icon: "code-2",
      disabled: rows.length === 0,
      onClick: () => exportRowsAsJson("query-result.json", rows)
    }).el);
    resHead.append(infoGroup, viewActions);
    resultBox.appendChild(resHead);
    const bodyScroll = document.createElement("div");
    bodyScroll.className = "adb-grid-scroll";
    if (tab.viewMode === "json") {
      const pre = document.createElement("pre");
      pre.className = "adb-code-pre";
      pre.style.border = "none";
      pre.style.borderRadius = "0";
      pre.style.maxHeight = "none";
      pre.textContent = JSON.stringify(rows, null, 2);
      bodyScroll.appendChild(pre);
    } else {
      bodyScroll.appendChild(renderRichDataTable({
        columns: cols,
        rows,
        sortable: true
      }));
    }
    resultBox.appendChild(bodyScroll);
    container.appendChild(resultBox);
  }
  function openWriteConfirmModal(opts) {
    const wrap = document.createElement("div");
    wrap.className = "adb-portal-scope";
    wrap.style.display = "flex";
    wrap.style.flexDirection = "column";
    wrap.style.gap = "12px";
    wrap.appendChild(createAlert({
      type: opts.riskLevel === "high" ? "error" : "warning",
      title: opts.summary,
      description: opts.warning
    }).el);
    const pre = document.createElement("pre");
    pre.className = "adb-code-pre";
    pre.textContent = opts.query;
    wrap.appendChild(pre);
    const footer = document.createElement("div");
    footer.style.display = "flex";
    footer.style.gap = "8px";
    footer.appendChild(createButton({
      label: "\u53D6\u6D88",
      variant: "secondary",
      size: "sm",
      onClick: () => modal.close()
    }).el);
    footer.appendChild(createButton({
      label: "\u786E\u8BA4\u6267\u884C",
      variant: "danger",
      size: "sm",
      icon: "triangle-alert",
      onClick: () => {
        modal.close();
        opts.onConfirm();
      }
    }).el);
    const modal = createModal({
      title: "\u53D7\u63A7\u5199\u5165\u5B89\u5168\u786E\u8BA4",
      content: wrap,
      footer
    });
    modal.open();
  }
  function renderHistoryView(container, state, actions) {
    container.innerHTML = "";
    const toolbar = document.createElement("div");
    toolbar.className = "adb-toolbar";
    const left = document.createElement("div");
    left.style.fontWeight = "600";
    left.textContent = `\u6700\u8FD1\u67E5\u8BE2\u5386\u53F2 (${state.history.length})`;
    const clearTrigger = createButton({
      label: "\u6E05\u7A7A\u5386\u53F2",
      variant: "danger",
      size: "sm",
      icon: "trash-2",
      disabled: state.history.length === 0
    });
    const clearPop = createPopconfirm({
      trigger: clearTrigger.el,
      title: "\u786E\u8BA4\u6E05\u7A7A\u5168\u90E8\u67E5\u8BE2\u5386\u53F2\u8BB0\u5F55\uFF1F",
      confirmText: "\u786E\u8BA4\u6E05\u7A7A",
      onConfirm: () => void actions.clearHistory()
    });
    toolbar.append(left, clearPop.el);
    container.appendChild(toolbar);
    if (state.history.length === 0) {
      container.appendChild(createEmpty({
        icon: "clock",
        description: "\u6682\u65E0\u67E5\u8BE2\u6267\u884C\u8BB0\u5F55"
      }).el);
      return;
    }
    const list = document.createElement("div");
    list.className = "adb-scroll-pane";
    for (const item of state.history) {
      const row = document.createElement("div");
      row.className = "adb-history-item";
      const head = document.createElement("div");
      head.className = "adb-history-head";
      const metaWrap = document.createElement("div");
      metaWrap.className = "adb-toolbar-group";
      metaWrap.appendChild(createBadge({
        label: item.ok ? "\u6210\u529F" : "\u5931\u8D25",
        variant: item.ok ? "success" : "danger",
        dotStatus: item.ok ? "live" : "err"
      }).el);
      metaWrap.appendChild(createBadge({
        label: `${item.connection} \xB7 ${item.type}`,
        variant: getDriverBadgeVariant(item.type)
      }).el);
      const timeEl = document.createElement("span");
      timeEl.style.fontSize = "11.5px";
      timeEl.style.color = "var(--rui-text-muted)";
      timeEl.textContent = `${formatTime(item.at)}${item.executionMs != null ? ` \xB7 ${item.executionMs} ms` : ""}`;
      metaWrap.appendChild(timeEl);
      const btns = document.createElement("div");
      btns.className = "adb-toolbar-group";
      btns.appendChild(createButton({
        label: "\u590D\u5236",
        variant: "ghost",
        size: "sm",
        onClick: () => void copyText(item.query, "\u67E5\u8BE2\u8BED\u53E5")
      }).el);
      btns.appendChild(createButton({
        label: "\u8F7D\u5165\u63A7\u5236\u53F0",
        variant: "soft",
        size: "sm",
        icon: "play",
        onClick: () => actions.loadIntoConsole(item.query)
      }).el);
      head.append(metaWrap, btns);
      const code = document.createElement("div");
      code.className = "adb-history-sql";
      code.textContent = item.query;
      row.append(head, code);
      if (item.error) {
        const errEl = document.createElement("div");
        errEl.style.fontSize = "12px";
        errEl.style.color = "var(--rui-danger)";
        errEl.textContent = item.error;
        row.appendChild(errEl);
      }
      list.appendChild(row);
    }
    container.appendChild(list);
  }

  // src/panel/views/schemaTools.ts
  function openDdlDumpModal(opts) {
    const wrap = document.createElement("div");
    wrap.className = "adb-portal-scope";
    wrap.style.display = "flex";
    wrap.style.flexDirection = "column";
    wrap.style.gap = "10px";
    wrap.style.minWidth = "min(680px, 84vw)";
    const bodyHost = document.createElement("div");
    bodyHost.style.display = "flex";
    bodyHost.style.flexDirection = "column";
    bodyHost.style.gap = "10px";
    wrap.appendChild(bodyHost);
    let ddlContent = "";
    let dbLabel = opts.database || opts.conn.database || opts.conn.name;
    const footer = document.createElement("div");
    footer.style.display = "flex";
    footer.style.gap = "8px";
    const closeBtn = createButton({ label: "\u5173\u95ED", variant: "secondary", size: "sm", onClick: () => modal.close() });
    const copyBtn = createButton({
      label: "\u590D\u5236 DDL",
      variant: "soft",
      size: "sm",
      icon: "code-2",
      disabled: true,
      onClick: () => void copyText(ddlContent, "\u6574\u5E93 DDL")
    });
    const dlBtn = createButton({
      label: "\u4E0B\u8F7D .sql",
      variant: "primary",
      size: "sm",
      icon: "download",
      disabled: true,
      onClick: () => {
        const safeName = dbLabel.replace(/[^\w.-]+/g, "_") || "schema";
        downloadBlob(`${safeName}_ddl.sql`, ddlContent, "text/sql;charset=utf-8");
        toast.success(`\u5DF2\u4E0B\u8F7D ${safeName}_ddl.sql`);
      }
    });
    footer.append(closeBtn.el, copyBtn.el, dlBtn.el);
    const modal = createModal({
      title: `\u6574\u5E93 DDL \u5BFC\u51FA \xB7 ${opts.conn.name}${opts.database ? ` / ${opts.database}` : ""}`,
      content: wrap,
      footer
    });
    modal.open();
    for (let i = 0; i < 6; i++) {
      bodyHost.appendChild(createSkeleton({ height: "22px", width: i === 0 ? "50%" : "100%" }).el);
    }
    void apiRequest("POST", "/api/db/dump-ddl", {
      connection: opts.conn.id,
      database: opts.database || void 0
    }).then((res) => {
      bodyHost.innerHTML = "";
      ddlContent = res.ddl || "";
      dbLabel = res.database || dbLabel;
      const metaBar = document.createElement("div");
      metaBar.style.display = "flex";
      metaBar.style.alignItems = "center";
      metaBar.style.gap = "8px";
      metaBar.appendChild(createBadge({ label: `\u5DF2\u5BFC\u51FA ${res.tableCount} \u4E2A\u5BF9\u8C61 DDL`, variant: "brand" }).el);
      metaBar.appendChild(createBadge({ label: `${ddlContent.length} \u5B57\u7B26`, variant: "neutral" }).el);
      const pre = document.createElement("pre");
      pre.className = "adb-code-pre";
      pre.style.maxHeight = "440px";
      pre.textContent = ddlContent || "-- \u5F53\u524D\u6570\u636E\u5E93\u6682\u65E0\u53EF\u5BFC\u51FA\u7684 DDL \u5BF9\u8C61";
      bodyHost.append(metaBar, pre);
      copyBtn.el.disabled = !ddlContent;
      dlBtn.el.disabled = !ddlContent;
    }).catch((err) => {
      bodyHost.innerHTML = "";
      bodyHost.appendChild(createAlert({
        type: "error",
        title: "\u5BFC\u51FA\u6574\u5E93 DDL \u5931\u8D25",
        description: err.message
      }).el);
    });
  }
  function openSchemaDiffModal(opts) {
    const conns = opts.connections.filter((c) => c.type !== "redis");
    if (conns.length === 0) {
      toast.warning("\u6682\u65E0\u652F\u6301\u7ED3\u6784\u5BF9\u6BD4\u7684\u6570\u636E\u5E93\u8FDE\u63A5\uFF08\u652F\u6301 SQLite / MySQL / PostgreSQL / MongoDB\uFF09");
      return;
    }
    let srcConnId = opts.activeConn && opts.activeConn.type !== "redis" ? opts.activeConn.id : conns[0].id;
    let tgtConnId = conns.find((c) => c.id !== srcConnId)?.id || srcConnId;
    let srcDbs = [];
    let tgtDbs = [];
    let srcDb = opts.activeDatabase || "";
    let tgtDb = "";
    let diffResult = null;
    let loading = false;
    let errorMsg = "";
    const wrap = document.createElement("div");
    wrap.className = "adb-portal-scope";
    wrap.style.display = "flex";
    wrap.style.flexDirection = "column";
    wrap.style.gap = "12px";
    wrap.style.minWidth = "min(740px, 86vw)";
    const controlsHost = document.createElement("div");
    controlsHost.className = "adb-form-grid";
    const resultHost = document.createElement("div");
    resultHost.style.display = "flex";
    resultHost.style.flexDirection = "column";
    resultHost.style.gap = "10px";
    wrap.append(controlsHost, resultHost);
    const loadDbList = async (connId) => {
      try {
        const res = await apiRequest("POST", "/api/db/databases", {
          connection: connId
        });
        return res.databases || [];
      } catch {
        return [];
      }
    };
    const renderResult = () => {
      resultHost.innerHTML = "";
      if (loading) {
        for (let i = 0; i < 4; i++) {
          resultHost.appendChild(createSkeleton({ height: "26px", width: "100%" }).el);
        }
        return;
      }
      if (errorMsg) {
        resultHost.appendChild(createAlert({ type: "error", title: "\u7ED3\u6784\u5BF9\u6BD4\u5931\u8D25", description: errorMsg }).el);
        return;
      }
      if (!diffResult) {
        resultHost.appendChild(createEmpty({
          icon: "layers",
          description: "\u9009\u62E9\u6E90\u5E93\u4E0E\u76EE\u6807\u5E93\u540E\u70B9\u51FB\u300C\u5F00\u59CB\u5BF9\u6BD4\u300D\uFF0C\u81EA\u52A8\u8BC6\u522B\u65B0\u589E/\u7F3A\u5931\u8868\u4E0E\u5217/\u7D22\u5F15\u5DEE\u5F02"
        }).el);
        return;
      }
      const s = diffResult.summary;
      const summaryEl = document.createElement("div");
      summaryEl.className = "adb-diff-summary";
      const stats = [
        { label: "\u4EC5\u6E90\u5E93\u5B58\u5728", val: s.onlyInSource, color: s.onlyInSource > 0 ? "#dc2626" : void 0 },
        { label: "\u4EC5\u76EE\u6807\u5E93\u5B58\u5728", val: s.onlyInTarget, color: s.onlyInTarget > 0 ? "#059669" : void 0 },
        { label: "\u7ED3\u6784\u5DEE\u5F02\u8868", val: s.modified, color: s.modified > 0 ? "#d97706" : void 0 },
        { label: "\u7ED3\u6784\u4E00\u81F4\u8868", val: s.identical, color: void 0 }
      ];
      for (const item of stats) {
        const box = document.createElement("div");
        box.className = "adb-diff-stat";
        const v = document.createElement("div");
        v.className = "adb-diff-stat-val";
        v.textContent = String(item.val);
        if (item.color) v.style.color = item.color;
        const l = document.createElement("div");
        l.className = "adb-diff-stat-lbl";
        l.textContent = item.label;
        box.append(v, l);
        summaryEl.appendChild(box);
      }
      resultHost.appendChild(summaryEl);
      if (s.onlyInSource === 0 && s.onlyInTarget === 0 && s.modified === 0) {
        resultHost.appendChild(createAlert({
          type: "success",
          title: "\u4E24\u4E2A\u6570\u636E\u5E93\u8868\u7ED3\u6784\u5B8C\u5168\u4E00\u81F4",
          description: `\u5171\u6BD4\u5BF9 ${s.identical} \u5F20\u8868\uFF0C\u672A\u53D1\u73B0\u4EFB\u4F55\u5B57\u6BB5\u6216\u7D22\u5F15\u5DEE\u5F02\u3002`
        }).el);
        return;
      }
      const sec = document.createElement("div");
      sec.className = "adb-diff-section";
      for (const t of diffResult.onlyInSource) {
        const card = document.createElement("div");
        card.className = "adb-diff-item";
        const line = document.createElement("div");
        line.className = "adb-diff-line adb-diff-line--del";
        line.textContent = `- [\u4EC5\u6E90\u5E93\u5B58\u5728] ${t.table} (${t.kind}, ${t.columns} \u5217)`;
        card.appendChild(line);
        sec.appendChild(card);
      }
      for (const t of diffResult.onlyInTarget) {
        const card = document.createElement("div");
        card.className = "adb-diff-item";
        const line = document.createElement("div");
        line.className = "adb-diff-line adb-diff-line--add";
        line.textContent = `+ [\u4EC5\u76EE\u6807\u5E93\u5B58\u5728] ${t.table} (${t.kind}, ${t.columns} \u5217)`;
        card.appendChild(line);
        sec.appendChild(card);
      }
      for (const m of diffResult.modified) {
        const card = document.createElement("div");
        card.className = "adb-diff-item";
        const head = document.createElement("strong");
        head.style.fontSize = "13px";
        head.textContent = `~ \u8868\u7ED3\u6784\u5DEE\u5F02: ${m.table}`;
        card.appendChild(head);
        for (const c of m.addedColumns) {
          const d = document.createElement("div");
          d.className = "adb-diff-line adb-diff-line--add";
          d.textContent = `+ \u5217 ${c.name} (${c.type || "?"})`;
          card.appendChild(d);
        }
        for (const c of m.removedColumns) {
          const d = document.createElement("div");
          d.className = "adb-diff-line adb-diff-line--del";
          d.textContent = `- \u5217 ${c.name} (${c.type || "?"})`;
          card.appendChild(d);
        }
        for (const c of m.changedColumns) {
          const d = document.createElement("div");
          d.className = "adb-diff-line adb-diff-line--chg";
          d.textContent = `~ \u5217 ${c.name}: ${c.fromType}(null=${c.fromNullable},pk=${c.fromPk}) -> ${c.toType}(null=${c.toNullable},pk=${c.toPk})`;
          card.appendChild(d);
        }
        for (const idx of m.addedIndexes) {
          const d = document.createElement("div");
          d.className = "adb-diff-line adb-diff-line--add";
          d.textContent = `+ \u7D22\u5F15 ${idx}`;
          card.appendChild(d);
        }
        for (const idx of m.removedIndexes) {
          const d = document.createElement("div");
          d.className = "adb-diff-line adb-diff-line--del";
          d.textContent = `- \u7D22\u5F15 ${idx}`;
          card.appendChild(d);
        }
        sec.appendChild(card);
      }
      resultHost.appendChild(sec);
    };
    const renderControls = () => {
      controlsHost.innerHTML = "";
      const connOptions = conns.map((c) => ({ value: c.id, label: `${c.name} (${c.type.toUpperCase()})` }));
      const makeField = (label, el) => {
        const f = document.createElement("div");
        f.className = "adb-field";
        const l = document.createElement("label");
        l.textContent = label;
        f.append(l, el);
        return f;
      };
      const srcConnSel = createSelect({
        fullWidth: true,
        value: srcConnId,
        options: connOptions,
        onChange: async (v) => {
          srcConnId = v;
          srcDbs = await loadDbList(srcConnId);
          srcDb = srcDbs[0]?.name || "";
          renderControls();
        }
      });
      const srcDbSel = createSelect({
        fullWidth: true,
        value: srcDb,
        options: srcDbs.length > 0 ? srcDbs.map((d) => ({ value: d.name, label: d.name })) : [{ value: "", label: "\u9ED8\u8BA4\u6570\u636E\u5E93" }],
        onChange: (v) => {
          srcDb = v;
        }
      });
      const tgtConnSel = createSelect({
        fullWidth: true,
        value: tgtConnId,
        options: connOptions,
        onChange: async (v) => {
          tgtConnId = v;
          tgtDbs = await loadDbList(tgtConnId);
          tgtDb = tgtDbs.find((d) => d.name !== srcDb)?.name || tgtDbs[0]?.name || "";
          renderControls();
        }
      });
      const tgtDbSel = createSelect({
        fullWidth: true,
        value: tgtDb,
        options: tgtDbs.length > 0 ? tgtDbs.map((d) => ({ value: d.name, label: d.name })) : [{ value: "", label: "\u9ED8\u8BA4\u6570\u636E\u5E93" }],
        onChange: (v) => {
          tgtDb = v;
        }
      });
      controlsHost.append(
        makeField("\u6E90\u8FDE\u63A5 (Source)", srcConnSel.el),
        makeField("\u76EE\u6807\u8FDE\u63A5 (Target)", tgtConnSel.el),
        makeField("\u6E90\u6570\u636E\u5E93", srcDbSel.el),
        makeField("\u76EE\u6807\u6570\u636E\u5E93", tgtDbSel.el)
      );
    };
    const runDiff = async () => {
      loading = true;
      errorMsg = "";
      diffResult = null;
      renderResult();
      diffBtn.setLoading(true, "\u6BD4\u5BF9\u4E2D...");
      try {
        diffResult = await apiRequest("POST", "/api/db/schema-diff", {
          sourceConnection: srcConnId,
          sourceDatabase: srcDb || void 0,
          targetConnection: tgtConnId,
          targetDatabase: tgtDb || void 0
        });
        copyJsonBtn.el.disabled = false;
      } catch (err) {
        errorMsg = err.message;
      } finally {
        loading = false;
        diffBtn.setLoading(false, "\u5F00\u59CB\u5BF9\u6BD4");
        renderResult();
      }
    };
    const footer = document.createElement("div");
    footer.style.display = "flex";
    footer.style.gap = "8px";
    const closeBtn = createButton({ label: "\u5173\u95ED", variant: "secondary", size: "sm", onClick: () => modal.close() });
    const copyJsonBtn = createButton({
      label: "\u590D\u5236 Diff JSON",
      variant: "soft",
      size: "sm",
      icon: "code-2",
      disabled: true,
      onClick: () => {
        if (diffResult) void copyText(JSON.stringify(diffResult, null, 2), "Schema Diff");
      }
    });
    const diffBtn = createButton({
      label: "\u5F00\u59CB\u5BF9\u6BD4",
      variant: "primary",
      size: "sm",
      icon: "layers",
      onClick: () => void runDiff()
    });
    footer.append(closeBtn.el, copyJsonBtn.el, diffBtn.el);
    const modal = createModal({
      title: "\u8DE8\u5E93\u7ED3\u6784\u5BF9\u6BD4 (Schema Diff)",
      content: wrap,
      footer
    });
    renderControls();
    renderResult();
    modal.open();
    void Promise.all([loadDbList(srcConnId), loadDbList(tgtConnId)]).then(([sList, tList]) => {
      srcDbs = sList;
      tgtDbs = tList;
      if (!srcDb || !srcDbs.some((d) => d.name === srcDb)) srcDb = srcDbs[0]?.name || "";
      tgtDb = tgtDbs.find((d) => tgtConnId !== srcConnId || d.name !== srcDb)?.name || tgtDbs[0]?.name || "";
      renderControls();
    });
  }

  // src/panel/index.ts
  (() => {
    const PANEL_VERSION = "20261218-v9";
    const ROOT_ID = "__agy_db_root__";
    const ITEM_ID = "__agy_db_item__";
    const STYLE_ID = "__agy_db_style__";
    const { baseUrl, token } = getApiEndpoint();
    const existingRoot = document.getElementById(ROOT_ID);
    if (existingRoot && existingRoot.dataset.version === PANEL_VERSION && existingRoot.dataset.endpoint === baseUrl && existingRoot.dataset.token === token) {
      window.__agy_db_ver = PANEL_VERSION;
      window.__agy_db_inject_status__ = "already-injected";
      return "already-injected";
    }
    const w = window;
    if (typeof w.__agy_db_cleanup === "function") {
      try {
        w.__agy_db_cleanup();
      } catch {
      }
    }
    const wasOpen = existingRoot?.classList.contains("is-open") || false;
    existingRoot?.remove();
    document.getElementById(ITEM_ID)?.remove();
    document.getElementById(STYLE_ID)?.remove();
    const styleEl = document.createElement("style");
    styleEl.id = STYLE_ID;
    styleEl.textContent = `${richuff_ui_default}
${styles_default}`;
    (document.head || document.documentElement).appendChild(styleEl);
    const state = createInitialState();
    state.isOpen = wasOpen;
    const root = document.createElement("div");
    root.id = ROOT_ID;
    root.dataset.version = PANEL_VERSION;
    root.dataset.endpoint = baseUrl;
    root.dataset.token = token;
    if (state.isOpen) root.classList.add("is-open");
    document.body.appendChild(root);
    const tooltipCtrl = initTooltip({ root });
    let panelDisposed = false;
    let dbGen = 0;
    let tableGen = 0;
    let previewGen = 0;
    let schemaGen = 0;
    function activeConn() {
      return state.connections.find((c) => c.id === state.activeConnId) || null;
    }
    function closePanel() {
      if (!state.isOpen) return;
      state.isOpen = false;
      root.classList.remove("is-open");
    }
    function openPanel() {
      if (panelDisposed) return;
      state.isOpen = true;
      root.classList.add("is-open");
      renderAll();
      void bootstrapData();
    }
    root.addEventListener("mousedown", (e) => {
      if (e.target === root) closePanel();
    });
    const onDocKeyDown = (e) => {
      if (panelDisposed || !state.isOpen) return;
      if (e.key === "Escape") {
        const hasOverlay = document.querySelector(
          ".rui-modal-backdrop, .rui-drawer-backdrop, .rui-select-popper, .rui-popconfirm-panel"
        );
        if (!hasOverlay) {
          closePanel();
        }
      }
    };
    document.addEventListener("keydown", onDocKeyDown);
    async function loadConnections(preferredId) {
      try {
        const res = await apiRequest("GET", "/api/connections");
        state.connections = res.connections || [];
        state.serviceStatus = "";
        if (preferredId && state.connections.some((c) => c.id === preferredId)) {
          state.activeConnId = preferredId;
        } else if (!state.connections.some((c) => c.id === state.activeConnId)) {
          state.activeConnId = state.connections[0]?.id || "";
        }
        savePref("activeConnId", state.activeConnId);
      } catch (err) {
        state.serviceStatus = err.message;
      }
    }
    async function loadDatabases() {
      const conn = activeConn();
      const myGen = ++dbGen;
      state.databases = [];
      state.tables = [];
      state.tableListScrollTop = 0;
      state.activeTable = "";
      state.preview = null;
      state.schemaInfo = null;
      state.previewError = "";
      state.schemaError = "";
      if (!conn) {
        renderAll();
        return;
      }
      state.activeDatabase = conn.database || (conn.type === "redis" ? "0" : "");
      renderAll();
      try {
        const res = await apiRequest("POST", "/api/db/databases", {
          connection: conn.id
        });
        if (myGen !== dbGen || state.activeConnId !== conn.id) return;
        state.databases = res.databases || [];
        if (conn.type !== "sqlite") {
          if (!state.activeDatabase || !state.databases.some((d) => d.name === state.activeDatabase)) {
            const preferred = state.databases.find((d) => !["information_schema", "performance_schema", "mysql", "sys"].includes(d.name));
            state.activeDatabase = preferred?.name || state.databases[0]?.name || "";
          }
        }
        await loadTables();
      } catch (err) {
        if (myGen !== dbGen) return;
        state.previewError = err.message;
        renderAll();
      }
    }
    async function loadTables() {
      const conn = activeConn();
      const myGen = ++tableGen;
      if (!conn) return;
      try {
        const res = await apiRequest("POST", "/api/db/tables", {
          connection: conn.id,
          database: state.activeDatabase || void 0,
          search: state.tableSearch
        });
        if (myGen !== tableGen || state.activeConnId !== conn.id) return;
        state.tables = res.tables || [];
        if (conn.type === "redis") {
          if (!state.activeTable) state.activeTable = "*";
        } else if (!state.tables.some((t) => t.name === state.activeTable)) {
          state.activeTable = state.tables[0]?.name || "";
        }
        renderAll();
        if (state.activeTable) {
          if (state.activeTab === "data") void loadPreview();
          else if (state.activeTab === "schema") void loadSchema();
        }
      } catch (err) {
        if (myGen !== tableGen) return;
        state.previewError = err.message;
        renderAll();
      }
    }
    async function loadPreview() {
      const conn = activeConn();
      if (!conn || !state.activeTable) {
        state.preview = null;
        renderMainContent();
        return;
      }
      const myGen = ++previewGen;
      const reqConnId = conn.id;
      const reqTable = state.activeTable;
      state.previewLoading = true;
      state.previewError = "";
      state.selectedRowIndices.clear();
      renderMainContent();
      const effectiveMaskOn = state.maskOverride !== null ? state.maskOverride : conn.maskSensitive !== false;
      try {
        const res = await apiRequest("POST", "/api/db/preview", {
          connection: reqConnId,
          database: state.activeDatabase || void 0,
          table: reqTable,
          page: state.page,
          pageSize: state.pageSize,
          sortBy: state.sortBy,
          sortDir: state.sortDir,
          search: state.dataSearch,
          where: state.dataWhere,
          maskSensitive: effectiveMaskOn
        });
        if (myGen !== previewGen || state.activeConnId !== reqConnId || state.activeTable !== reqTable) return;
        state.preview = res;
        state.previewError = "";
      } catch (err) {
        if (myGen !== previewGen) return;
        state.previewError = err.message;
      } finally {
        if (myGen === previewGen) {
          state.previewLoading = false;
          renderMainContent();
        }
      }
    }
    async function loadSchema() {
      const conn = activeConn();
      if (!conn || !state.activeTable || state.activeTable === "*") {
        state.schemaInfo = null;
        renderMainContent();
        return;
      }
      const myGen = ++schemaGen;
      const reqConnId = conn.id;
      const reqTable = state.activeTable;
      state.schemaLoading = true;
      state.schemaError = "";
      renderMainContent();
      try {
        const res = await apiRequest("POST", "/api/db/describe", {
          connection: reqConnId,
          database: state.activeDatabase || void 0,
          table: reqTable
        });
        if (myGen !== schemaGen || state.activeConnId !== reqConnId || state.activeTable !== reqTable) return;
        state.schemaInfo = res;
        state.schemaError = "";
      } catch (err) {
        if (myGen !== schemaGen) return;
        state.schemaError = err.message;
        state.schemaInfo = null;
      } finally {
        if (myGen === schemaGen) {
          state.schemaLoading = false;
          renderMainContent();
        }
      }
    }
    async function ensureSchemaColumnsCache() {
      const conn = activeConn();
      if (!conn || conn.type === "redis") return;
      const cacheKey = `${conn.id}:${state.activeDatabase || "default"}`;
      if (state.schemaColumnsCache[cacheKey]) return;
      state.schemaColumnsCache[cacheKey] = {};
      try {
        const res = await apiRequest("POST", "/api/db/schema-overview", {
          connection: conn.id,
          database: state.activeDatabase || void 0,
          limit: 60,
          includeCounts: false
        });
        const map = {};
        for (const t of res.tables || []) {
          map[t.name] = (t.columns || []).map((c) => c.split("(")[0].trim()).filter(Boolean);
        }
        state.schemaColumnsCache[cacheKey] = map;
      } catch {
      }
    }
    async function refreshHistory() {
      try {
        const res = await apiRequest("GET", "/api/history");
        state.history = res.history || [];
        if (state.activeTab === "history") renderMainContent();
      } catch {
      }
    }
    async function bootstrapData() {
      await Promise.all([loadConnections(), refreshHistory()]);
      if (state.connections.length > 0 && state.databases.length === 0) {
        await loadDatabases();
      } else {
        renderAll();
      }
    }
    let mainContentHost = null;
    function renderMainContent() {
      if (!mainContentHost) return;
      const conn = activeConn();
      if (!conn) return;
      if (state.activeTab === "data") {
        renderDataGridView(mainContentHost, state, conn, {
          reloadPreview: () => void loadPreview(),
          reloadTables: () => void loadTables(),
          rerender: () => renderMainContent(),
          selectTable: (t) => {
            state.activeTable = t;
            state.page = 1;
            state.sortBy = "";
            state.sortDir = "";
            state.dataSearch = "";
            state.dataWhere = "";
            state.selectedRowIndices.clear();
            renderSidebar();
            void loadPreview();
          }
        });
      } else if (state.activeTab === "schema") {
        renderStructureView(mainContentHost, state, {
          activeConn: conn,
          onSchemaChanged: () => {
            const cacheKey = `${conn.id}:${state.activeDatabase || "default"}`;
            delete state.schemaColumnsCache[cacheKey];
            state.preview = null;
            void loadSchema();
          }
        });
      } else if (state.activeTab === "query") {
        void ensureSchemaColumnsCache();
        renderQueryConsoleView(mainContentHost, state, conn, {
          rerender: () => renderMainContent(),
          refreshHistory
        });
      } else {
        renderHistoryView(mainContentHost, state, {
          loadIntoConsole: (q) => {
            const tab = getActiveQueryTab(state);
            tab.query = q;
            state.queryText = q;
            state.activeTab = "query";
            savePref("activeTab", "query");
            renderAll();
          },
          clearHistory: async () => {
            await apiRequest("DELETE", "/api/history");
            state.history = [];
            toast.success("\u5DF2\u6E05\u7A7A\u67E5\u8BE2\u5386\u53F2");
            renderMainContent();
          }
        });
      }
    }
    let sidebarHost = null;
    let activeTableBadgeEl = null;
    function syncSidebarActiveTable() {
      if (sidebarHost) {
        sidebarHost.querySelectorAll(".adb-table-item").forEach((el) => {
          el.classList.toggle("is-active", el.dataset.tableName === state.activeTable);
        });
      }
      if (activeTableBadgeEl) {
        const txt = activeTableBadgeEl.querySelector("span:last-child");
        if (txt) txt.textContent = state.activeTable === "*" ? "Keys \u6A21\u5F0F" : state.activeTable;
      }
    }
    function renderSidebar() {
      if (!sidebarHost) return;
      const prevList = sidebarHost.querySelector(".adb-table-list");
      if (prevList) state.tableListScrollTop = prevList.scrollTop;
      sidebarHost.innerHTML = "";
      const conn = activeConn();
      const connBlock = document.createElement("div");
      connBlock.className = "adb-side-block";
      const connLbl = document.createElement("div");
      connLbl.className = "adb-side-label";
      connLbl.innerHTML = `<span>\u5F53\u524D\u8FDE\u63A5</span><span>${state.connections.length} \u4E2A</span>`;
      connBlock.appendChild(connLbl);
      if (state.connections.length > 0) {
        const connSel = createSelect({
          fullWidth: true,
          value: state.activeConnId,
          options: state.connections.map((c) => ({
            value: c.id,
            label: `${c.name} (${DRIVER_META[c.type].shortLabel})`,
            group: c.group || "\u9ED8\u8BA4"
          })),
          onChange: (nextId) => {
            if (nextId === state.activeConnId) return;
            state.activeConnId = nextId;
            savePref("activeConnId", nextId);
            state.queryText = "";
            state.queryResult = null;
            state.queryError = "";
            state.page = 1;
            state.sortBy = "";
            state.sortDir = "";
            state.dataSearch = "";
            state.dataWhere = "";
            void loadDatabases();
          }
        });
        connBlock.appendChild(connSel.el);
      }
      sidebarHost.appendChild(connBlock);
      if (!conn) return;
      if (conn.type !== "sqlite" && state.databases.length > 0) {
        const dbBlock = document.createElement("div");
        dbBlock.className = "adb-side-block";
        const dbLbl = document.createElement("div");
        dbLbl.className = "adb-side-label";
        dbLbl.textContent = conn.type === "redis" ? "Redis DB \u7D22\u5F15" : "\u6570\u636E\u5E93";
        const dbSel = createSelect({
          fullWidth: true,
          value: state.activeDatabase,
          options: state.databases.map((d) => ({
            value: d.name,
            label: conn.type === "redis" ? `DB ${d.name} (${d.tablesCount ?? 0} keys)` : d.tablesCount != null ? `${d.name} (${d.tablesCount})` : d.name
          })),
          onChange: (nextDb) => {
            state.activeDatabase = nextDb;
            state.tableListScrollTop = 0;
            state.activeTable = conn.type === "redis" ? "*" : "";
            state.page = 1;
            state.sortBy = "";
            state.sortDir = "";
            void loadTables();
          }
        });
        const dbRow = document.createElement("div");
        dbRow.className = "adb-db-select-row";
        dbRow.appendChild(dbSel.el);
        const dbMoreBtn = createButton({
          label: "",
          variant: "ghost",
          size: "sm",
          icon: "more-horizontal",
          tooltip: "\u6570\u636E\u5E93\u64CD\u4F5C\uFF08\u5237\u65B0 / \u590D\u5236 / \u5220\u5E93\uFF09"
        });
        const dbDropdown = createDropdown({
          trigger: dbMoreBtn.el,
          items: [
            { key: "refresh", label: "\u5237\u65B0\u5BF9\u8C61\u5217\u8868", icon: "refresh-cw" },
            { key: "copy", label: "\u590D\u5236\u6570\u636E\u5E93\u540D", icon: "code-2" },
            ...conn.type !== "redis" ? [
              { key: "dump-ddl", label: "\u5BFC\u51FA\u6574\u5E93 DDL (.sql)", icon: "file-up", divided: true },
              { key: "schema-diff", label: "\u8DE8\u5E93\u7ED3\u6784\u5BF9\u6BD4 (Schema Diff)", icon: "layers" }
            ] : [],
            { key: "drop-db", label: conn.type === "redis" ? "\u6E05\u7A7A\u5F53\u524D DB (FLUSHDB)" : "\u5220\u9664\u5F53\u524D\u6570\u636E\u5E93 (DROP)", icon: "trash-2", danger: true, divided: true }
          ],
          onSelect: (actionKey) => {
            if (actionKey === "refresh") {
              void loadTables();
            } else if (actionKey === "copy") {
              void copyText(state.activeDatabase, "\u6570\u636E\u5E93\u540D");
            } else if (actionKey === "dump-ddl") {
              openDdlDumpModal({ conn, database: state.activeDatabase });
            } else if (actionKey === "schema-diff") {
              openSchemaDiffModal({
                connections: state.connections,
                activeConn: conn,
                activeDatabase: state.activeDatabase
              });
            } else if (actionKey === "drop-db") {
              const targetDb = state.activeDatabase;
              if (!targetDb) return;
              openDangerConfirmModal({
                title: conn.type === "redis" ? `\u6E05\u7A7A Redis DB ${targetDb}` : `\u5220\u9664\u6570\u636E\u5E93\u300C${targetDb}\u300D`,
                warning: conn.type === "redis" ? `\u5C06\u6267\u884C FLUSHDB \u6E05\u7A7A DB ${targetDb} \u4E0B\u7684\u5168\u90E8 Key\u3002` : `\u5C06\u6C38\u4E45\u5220\u9664\u6570\u636E\u5E93\u300C${targetDb}\u300D\u53CA\u5176\u5168\u90E8\u8868\u548C\u6570\u636E\uFF01`,
                targetName: targetDb,
                actionLabel: conn.type === "redis" ? "\u786E\u8BA4\u6E05\u7A7A DB" : "\u786E\u8BA4\u5220\u5E93",
                isReadOnly: conn.readOnly !== false,
                onEditConnection: () => openConnectionModal({
                  editing: conn,
                  onSaved: (saved, all) => {
                    state.connections = all;
                    state.activeConnId = saved.id;
                    savePref("activeConnId", saved.id);
                    void loadDatabases();
                  }
                }),
                onConfirm: async () => {
                  await apiRequest("POST", "/api/db/drop-database", {
                    connection: conn.id,
                    database: targetDb,
                    confirmName: targetDb
                  });
                  toast.success(conn.type === "redis" ? `\u5DF2\u6E05\u7A7A Redis DB ${targetDb}` : `\u5DF2\u5220\u9664\u6570\u636E\u5E93\u300C${targetDb}\u300D`);
                  await loadDatabases();
                }
              });
            }
          }
        });
        dbRow.appendChild(dbDropdown.el);
        dbBlock.append(dbLbl, dbRow);
        sidebarHost.appendChild(dbBlock);
      } else if (conn.type === "sqlite" && conn.filePath) {
        const pathChip = document.createElement("div");
        pathChip.style.fontSize = "11px";
        pathChip.style.fontFamily = "var(--rui-font-mono)";
        pathChip.style.color = "var(--rui-text-muted)";
        pathChip.style.padding = "4px 8px";
        pathChip.style.background = "#f8fafc";
        pathChip.style.borderRadius = "8px";
        pathChip.style.overflow = "hidden";
        pathChip.style.textOverflow = "ellipsis";
        pathChip.style.whiteSpace = "nowrap";
        pathChip.setAttribute("data-tooltip", conn.filePath);
        pathChip.textContent = conn.filePath;
        sidebarHost.appendChild(pathChip);
      }
      const searchRow = document.createElement("div");
      searchRow.className = "adb-side-search";
      const filterInp = createInput({
        value: state.tableSearch,
        placeholder: conn.type === "redis" ? "SCAN \u6A21\u5F0F (\u5982 user:*)..." : "\u8FC7\u6EE4\u8868/\u96C6\u5408\u540D...",
        onInput: (v) => {
          state.tableSearch = v;
        }
      });
      filterInp.el.style.flex = "1";
      filterInp.el.addEventListener("keydown", (e) => {
        if (e.key === "Enter") void loadTables();
      });
      const refreshTablesBtn = createButton({
        label: "",
        variant: "ghost",
        size: "sm",
        icon: "refresh-cw",
        tooltip: "\u5237\u65B0\u5BF9\u8C61\u5217\u8868",
        onClick: () => void loadTables()
      });
      searchRow.append(filterInp.el, refreshTablesBtn.el);
      sidebarHost.appendChild(searchRow);
      const listLbl = document.createElement("div");
      listLbl.className = "adb-side-label";
      listLbl.innerHTML = `<span>${conn.type === "redis" ? "\u626B\u63CF Keys" : conn.type === "mongodb" ? "\u96C6\u5408\u5217\u8868" : "\u8868\u4E0E\u89C6\u56FE"}</span><span>${state.tables.length}</span>`;
      sidebarHost.appendChild(listLbl);
      const listEl = document.createElement("div");
      listEl.className = "adb-table-list";
      const openTableAction = (name, targetTab) => {
        state.activeTable = name;
        state.page = 1;
        state.sortBy = "";
        state.sortDir = "";
        state.dataSearch = "";
        state.dataWhere = "";
        state.preview = null;
        state.previewError = "";
        if (targetTab) {
          state.activeTab = targetTab;
          savePref("activeTab", targetTab);
        }
        if (targetTab) renderAll();
        else syncSidebarActiveTable();
        if (state.activeTab === "schema") void loadSchema();
        else if (state.activeTab === "data") void loadPreview();
      };
      const buildSampleQuery = (name) => {
        if (conn.type === "mongodb") {
          return JSON.stringify({ collection: name, op: "find", filter: {}, sort: { _id: -1 }, limit: 50 }, null, 2);
        }
        if (conn.type === "redis") {
          return `TYPE ${JSON.stringify(name)}`;
        }
        if (conn.type === "mysql") {
          return `SELECT * FROM \`${name.replace(/`/g, "``")}\` LIMIT 50;`;
        }
        const qName = conn.type === "postgres" && name.includes(".") ? name.split(".").map((p) => `"${p.replace(/"/g, '""')}"`).join(".") : `"${name.replace(/"/g, '""')}"`;
        return `SELECT * FROM ${qName} LIMIT 50;`;
      };
      const addObjectItem = (name, type, metaText, iconName) => {
        const rowEl = document.createElement("div");
        rowEl.dataset.tableName = name;
        rowEl.className = state.activeTable === name ? "adb-table-item is-active" : "adb-table-item";
        const mainBtn = document.createElement("button");
        mainBtn.type = "button";
        mainBtn.className = "adb-table-item__main";
        const left = document.createElement("span");
        left.className = "adb-table-item__left";
        left.appendChild(createIcon(iconName, { size: 14 }));
        const nameSpan = document.createElement("span");
        nameSpan.className = "adb-table-item__name";
        nameSpan.textContent = name === "*" ? "* (\u6D4F\u89C8 Keys)" : name;
        left.appendChild(nameSpan);
        const meta = document.createElement("span");
        meta.className = "adb-table-item__meta";
        meta.textContent = metaText;
        mainBtn.append(left, meta);
        mainBtn.setAttribute("data-tooltip", name);
        mainBtn.addEventListener("click", () => {
          if (state.activeTable === name && state.preview) return;
          const nextTab = state.activeTab !== "data" && state.activeTab !== "schema" && state.activeTab !== "query" ? "data" : void 0;
          openTableAction(name, nextTab);
        });
        rowEl.appendChild(mainBtn);
        if (name !== "*") {
          const moreBtn = document.createElement("button");
          moreBtn.type = "button";
          moreBtn.className = "adb-table-item__more";
          moreBtn.setAttribute("aria-label", `${name} \u66F4\u591A\u64CD\u4F5C`);
          moreBtn.setAttribute("data-tooltip", "\u66F4\u591A\u64CD\u4F5C");
          moreBtn.appendChild(createIcon("more-horizontal", { size: 14 }));
          const menuItems = [
            { key: "browse", label: "\u6D4F\u89C8\u6570\u636E", icon: "table" },
            { key: "schema", label: "\u67E5\u770B\u7ED3\u6784\u4E0E\u7D22\u5F15", icon: "layers" },
            { key: "query", label: "\u751F\u6210\u67E5\u8BE2\u8BED\u53E5", icon: "terminal" },
            { key: "copy-name", label: "\u590D\u5236\u5BF9\u8C61\u540D\u79F0", icon: "code-2" },
            ...conn.type !== "redis" ? [{ key: "copy-ddl", label: "\u590D\u5236 DDL / \u7D22\u5F15\u5B9A\u4E49", icon: "file-up" }] : [],
            ...conn.type !== "redis" ? [{ key: "truncate", label: "\u6E05\u7A7A\u6570\u636E (TRUNCATE)", icon: "trash-2", danger: true, divided: true }] : [],
            { key: "drop", label: conn.type === "redis" ? "\u5220\u9664 Key (DEL)" : "\u5220\u9664\u5BF9\u8C61 (DROP)", icon: "trash-2", danger: true, divided: conn.type === "redis" }
          ];
          const dd = createDropdown({
            trigger: moreBtn,
            items: menuItems,
            onSelect: async (key) => {
              if (key === "browse") {
                openTableAction(name, "data");
              } else if (key === "schema") {
                openTableAction(name, "schema");
              } else if (key === "query") {
                const q = buildSampleQuery(name);
                getActiveQueryTab(state).query = q;
                state.queryText = q;
                openTableAction(name, "query");
              } else if (key === "copy-name") {
                await copyText(name, "\u5BF9\u8C61\u540D\u79F0");
              } else if (key === "copy-ddl") {
                try {
                  const res = await apiRequest("POST", "/api/db/describe", {
                    connection: conn.id,
                    database: state.activeDatabase || void 0,
                    table: name
                  });
                  if (res.ddl) await copyText(res.ddl, "DDL");
                  else toast.info("\u8BE5\u5BF9\u8C61\u6682\u65E0\u53EF\u5BFC\u51FA\u7684 DDL");
                } catch (err) {
                  toast.error(err.message);
                }
              } else if (key === "truncate") {
                openDangerConfirmModal({
                  title: `\u6E05\u7A7A\u8868\u300C${name}\u300D\u6570\u636E`,
                  warning: `\u5C06\u6C38\u4E45\u6E05\u7A7A\u300C${name}\u300D\u4E2D\u7684\u5168\u90E8\u6570\u636E\u884C\uFF0C\u8868\u7ED3\u6784\u4FDD\u7559\u3002`,
                  targetName: name,
                  actionLabel: "\u786E\u8BA4\u6E05\u7A7A",
                  isReadOnly: conn.readOnly !== false,
                  onEditConnection: () => openConnectionModal({
                    editing: conn,
                    onSaved: (saved, all) => {
                      state.connections = all;
                      state.activeConnId = saved.id;
                      savePref("activeConnId", saved.id);
                      void loadDatabases();
                    }
                  }),
                  onConfirm: async () => {
                    await apiRequest("POST", "/api/db/truncate-table", {
                      connection: conn.id,
                      database: state.activeDatabase || void 0,
                      table: name,
                      confirmName: name
                    });
                    toast.success(`\u5DF2\u6E05\u7A7A\u300C${name}\u300D`);
                    await loadTables();
                  }
                });
              } else if (key === "drop") {
                openDangerConfirmModal({
                  title: conn.type === "redis" ? `\u5220\u9664 Key\u300C${name}\u300D` : `\u5220\u9664\u5BF9\u8C61\u300C${name}\u300D`,
                  warning: `\u5C06\u6C38\u4E45\u5220\u9664\u300C${name}\u300D\u53CA\u5176\u5168\u90E8\u6570\u636E\uFF0C\u65E0\u6CD5\u6062\u590D\u3002`,
                  targetName: name,
                  actionLabel: "\u786E\u8BA4\u5220\u9664",
                  isReadOnly: conn.readOnly !== false,
                  onEditConnection: () => openConnectionModal({
                    editing: conn,
                    onSaved: (saved, all) => {
                      state.connections = all;
                      state.activeConnId = saved.id;
                      savePref("activeConnId", saved.id);
                      void loadDatabases();
                    }
                  }),
                  onConfirm: async () => {
                    await apiRequest("POST", "/api/db/drop-table", {
                      connection: conn.id,
                      database: state.activeDatabase || void 0,
                      table: name,
                      confirmName: name
                    });
                    toast.success(`\u5DF2\u5220\u9664\u300C${name}\u300D`);
                    if (state.activeTable === name) {
                      state.activeTable = "";
                      state.preview = null;
                      state.schemaInfo = null;
                    }
                    await loadTables();
                  }
                });
              }
            }
          });
          rowEl.appendChild(dd.el);
        }
        listEl.appendChild(rowEl);
      };
      if (conn.type === "redis") {
        addObjectItem("*", "scan", "SCAN", "search");
      }
      if (state.tables.length === 0 && conn.type !== "redis") {
        listEl.appendChild(createEmpty({
          icon: "inbox",
          description: "\u65E0\u5339\u914D\u5BF9\u8C61"
        }).el);
      } else {
        for (const t of state.tables) {
          const iconName = conn.type === "redis" ? "key-round" : t.type === "view" ? "layers" : "table-2";
          const metaText = conn.type === "redis" ? t.type : t.rows != null ? String(t.rows) : t.type === "view" ? "VIEW" : "";
          addObjectItem(t.name, t.type, metaText, iconName);
        }
      }
      sidebarHost.appendChild(listEl);
      listEl.scrollTop = state.tableListScrollTop;
      listEl.addEventListener("scroll", () => {
        state.tableListScrollTop = listEl.scrollTop;
      });
    }
    function renderAll() {
      root.innerHTML = "";
      const conn = activeConn();
      const shell = document.createElement("div");
      shell.className = "adb-shell";
      shell.dataset.sidebarCollapsed = String(state.sidebarCollapsed);
      const topbar = document.createElement("header");
      topbar.className = "adb-topbar";
      const topLeft = document.createElement("div");
      topLeft.className = "adb-topbar-left";
      topLeft.appendChild(createButton({
        label: "",
        variant: "ghost",
        size: "sm",
        icon: state.sidebarCollapsed ? "panel-left-open" : "panel-left-close",
        tooltip: "\u6298\u53E0 / \u5C55\u5F00\u5DE6\u4FA7\u8FDE\u63A5\u4E0E\u8868\u6811",
        onClick: () => {
          state.sidebarCollapsed = !state.sidebarCollapsed;
          savePref("sidebarCollapsed", state.sidebarCollapsed);
          shell.dataset.sidebarCollapsed = String(state.sidebarCollapsed);
          renderAll();
        }
      }).el);
      const brand = document.createElement("div");
      brand.className = "adb-brand";
      const brandIcon = document.createElement("span");
      brandIcon.className = "adb-brand-icon";
      brandIcon.appendChild(createIcon("database", { size: 16 }));
      const brandText = document.createElement("span");
      brandText.textContent = "Database Viewer";
      brand.append(brandIcon, brandText);
      topLeft.appendChild(brand);
      if (conn) {
        const pill = document.createElement("div");
        pill.className = "adb-active-pill";
        pill.appendChild(createBadge({
          label: DRIVER_META[conn.type].shortLabel,
          variant: getDriverBadgeVariant(conn.type),
          dotStatus: state.previewError ? "err" : "live"
        }).el);
        const nameEl = document.createElement("span");
        nameEl.className = "adb-active-name";
        nameEl.textContent = conn.name;
        const metaEl = document.createElement("span");
        metaEl.className = "adb-active-meta";
        metaEl.textContent = conn.type === "sqlite" ? conn.filePath || "" : `${conn.host || "127.0.0.1"}:${conn.port || DRIVER_META[conn.type].defaultPort}`;
        pill.append(nameEl, metaEl);
        pill.appendChild(createBadge({
          label: conn.readOnly !== false ? "\u53EA\u8BFB" : "\u53EF\u5199",
          variant: conn.readOnly !== false ? "success" : "warning"
        }).el);
        if (conn.sshTunnel?.enabled) {
          pill.appendChild(createBadge({
            label: conn.sshTunnel.agySshServer ? `SSH:${conn.sshTunnel.agySshServer}` : "SSH \u96A7\u9053",
            variant: "brand"
          }).el);
        }
        topLeft.appendChild(pill);
      }
      if (state.serviceStatus) {
        topLeft.appendChild(createBadge({
          label: `\u540E\u7AEF\u5F02\u5E38: ${state.serviceStatus}`,
          variant: "danger",
          dotStatus: "err"
        }).el);
      }
      const topRight = document.createElement("div");
      topRight.className = "adb-topbar-right";
      if (conn) {
        const connActions = document.createElement("div");
        connActions.className = "adb-action-group";
        const testBtn = createButton({
          label: "\u6D4B\u8BD5",
          variant: "ghost",
          size: "sm",
          icon: "zap",
          tooltip: "\u6D4B\u8BD5\u5F53\u524D\u6570\u636E\u5E93\u8FDE\u63A5",
          onClick: async () => {
            testBtn.setLoading(true, "\u6D4B\u8BD5\u4E2D");
            try {
              const r = await apiRequest(
                "POST",
                "/api/connections/test",
                { connection: conn.id }
              );
              toast.success(`${conn.name} \u8FDE\u63A5\u6B63\u5E38 (${r.latencyMs ?? 0} ms) \xB7 ${r.version || ""}`);
            } catch (err) {
              toast.error(err.message);
            } finally {
              testBtn.setLoading(false, "\u6D4B\u8BD5");
            }
          }
        });
        const editBtn = createButton({
          label: "\u7F16\u8F91",
          variant: "ghost",
          size: "sm",
          icon: "pencil",
          tooltip: "\u7F16\u8F91\u8FDE\u63A5\u914D\u7F6E",
          onClick: () => openConnectionModal({
            editing: conn,
            onSaved: (saved, all) => {
              state.connections = all;
              state.activeConnId = saved.id;
              savePref("activeConnId", saved.id);
              void loadDatabases();
            }
          })
        });
        const delTrigger = createButton({
          label: "",
          variant: "ghost",
          size: "sm",
          icon: "trash-2",
          tooltip: "\u5220\u9664\u5F53\u524D\u8FDE\u63A5"
        });
        const delPop = createPopconfirm({
          trigger: delTrigger.el,
          title: `\u786E\u8BA4\u5220\u9664\u8FDE\u63A5\u300C${conn.name}\u300D\uFF1F`,
          confirmText: "\u5220\u9664",
          onConfirm: async () => {
            try {
              const res = await apiRequest("DELETE", "/api/connections", {
                id: conn.id
              });
              state.connections = res.connections || [];
              state.activeConnId = state.connections[0]?.id || "";
              savePref("activeConnId", state.activeConnId);
              toast.success(`\u5DF2\u5220\u9664\u8FDE\u63A5\u300C${conn.name}\u300D`);
              void loadDatabases();
            } catch (err) {
              toast.error(err.message);
            }
          }
        });
        if (conn.type !== "redis") {
          connActions.appendChild(createButton({
            label: "DDL",
            variant: "ghost",
            size: "sm",
            icon: "file-up",
            tooltip: "\u5BFC\u51FA\u5F53\u524D\u6570\u636E\u5E93\u5168\u90E8\u5BF9\u8C61 DDL (.sql)",
            onClick: () => openDdlDumpModal({ conn, database: state.activeDatabase })
          }).el);
          connActions.appendChild(createButton({
            label: "\u7ED3\u6784\u5BF9\u6BD4",
            variant: "ghost",
            size: "sm",
            icon: "layers",
            tooltip: "\u8DE8\u5E93 / \u8DE8\u73AF\u5883 Schema Diff \u8868\u7ED3\u6784\u5DEE\u5F02\u5BF9\u6BD4",
            onClick: () => openSchemaDiffModal({
              connections: state.connections,
              activeConn: conn,
              activeDatabase: state.activeDatabase
            })
          }).el);
        }
        connActions.append(testBtn.el, editBtn.el, delPop.el);
        topRight.appendChild(connActions);
      }
      topRight.appendChild(createButton({
        label: "\u65B0\u5EFA\u8FDE\u63A5",
        variant: "primary",
        size: "sm",
        icon: "plus",
        onClick: () => openConnectionModal({
          onSaved: (saved, all) => {
            state.connections = all;
            state.activeConnId = saved.id;
            savePref("activeConnId", saved.id);
            void loadDatabases();
          }
        })
      }).el);
      topRight.appendChild(createButton({
        label: "",
        variant: "ghost",
        size: "sm",
        icon: "x",
        tooltip: "\u5173\u95ED\u9762\u677F (Esc)",
        onClick: closePanel
      }).el);
      topbar.append(topLeft, topRight);
      shell.appendChild(topbar);
      const body = document.createElement("div");
      body.className = "adb-body";
      sidebarHost = document.createElement("aside");
      sidebarHost.className = "adb-sidebar";
      renderSidebar();
      body.appendChild(sidebarHost);
      const main = document.createElement("main");
      main.className = "adb-main";
      if (!conn) {
        const welcome = document.createElement("div");
        welcome.className = "adb-welcome";
        const actionWrap = document.createElement("div");
        actionWrap.style.display = "flex";
        actionWrap.style.flexDirection = "column";
        actionWrap.style.alignItems = "center";
        actionWrap.style.gap = "12px";
        const primaryCta = createButton({
          label: "\u6DFB\u52A0\u7B2C\u4E00\u4E2A\u6570\u636E\u5E93\u8FDE\u63A5",
          variant: "primary",
          size: "lg",
          icon: "plus",
          onClick: () => openConnectionModal({
            onSaved: (saved, all) => {
              state.connections = all;
              state.activeConnId = saved.id;
              savePref("activeConnId", saved.id);
              void loadDatabases();
            }
          })
        });
        actionWrap.appendChild(primaryCta.el);
        const chips = document.createElement("div");
        chips.className = "adb-driver-chips";
        const presets = [
          { type: "sqlite", label: "SQLite \u6587\u4EF6" },
          { type: "mysql", label: "MySQL" },
          { type: "postgres", label: "PostgreSQL" },
          { type: "mongodb", label: "MongoDB" },
          { type: "redis", label: "Redis" }
        ];
        for (const p of presets) {
          chips.appendChild(createButton({
            label: p.label,
            variant: "soft",
            size: "sm",
            icon: "database",
            onClick: () => openConnectionModal({
              presetType: p.type,
              onSaved: (saved, all) => {
                state.connections = all;
                state.activeConnId = saved.id;
                savePref("activeConnId", saved.id);
                void loadDatabases();
              }
            })
          }).el);
        }
        actionWrap.appendChild(chips);
        const emptyCard = createCard({
          title: "\u5FEB\u901F\u63A5\u5165\u4F60\u7684\u672C\u5730\u6216\u8FDC\u7A0B\u6570\u636E\u5E93",
          content: createEmpty({
            icon: "database",
            description: "\u652F\u6301 SQLite\u3001MySQL / MariaDB\u3001PostgreSQL\u3001MongoDB \u4E0E Redis\uFF1B\u9ED8\u8BA4\u542F\u7528\u53EA\u8BFB\u4FDD\u62A4\uFF0C\u5E76\u4E0E Antigravity MCP \u5DE5\u5177\u5171\u4EAB\u8FDE\u63A5\u914D\u7F6E\u3002",
            action: actionWrap
          }).el
        });
        welcome.appendChild(emptyCard.el);
        main.appendChild(welcome);
        mainContentHost = null;
      } else {
        const mainHead = document.createElement("div");
        mainHead.className = "adb-main-head";
        const tabs = createTabs({
          value: state.activeTab,
          items: [
            { value: "data", label: "\u6570\u636E\u6D4F\u89C8", icon: "table" },
            { value: "schema", label: "\u7ED3\u6784\u4E0E\u7D22\u5F15", icon: "layers" },
            { value: "query", label: "\u67E5\u8BE2\u63A7\u5236\u53F0", icon: "terminal" },
            { value: "history", label: "\u5386\u53F2\u8BB0\u5F55", icon: "clock" }
          ],
          onChange: (nextTab) => {
            state.activeTab = nextTab;
            savePref("activeTab", state.activeTab);
            if (state.activeTab === "data" && state.activeTable && !state.preview) {
              void loadPreview();
            } else if (state.activeTab === "schema" && state.activeTable && state.activeTable !== "*") {
              void loadSchema();
            } else if (state.activeTab === "history") {
              void refreshHistory();
            } else {
              renderMainContent();
            }
          }
        });
        mainHead.appendChild(tabs.el);
        if (state.activeTable) {
          const rightMeta = document.createElement("div");
          rightMeta.className = "adb-toolbar-group";
          activeTableBadgeEl = createBadge({
            label: state.activeTable === "*" ? "Keys \u6A21\u5F0F" : state.activeTable,
            variant: "neutral"
          }).el;
          rightMeta.appendChild(activeTableBadgeEl);
          mainHead.appendChild(rightMeta);
        } else {
          activeTableBadgeEl = null;
        }
        mainContentHost = document.createElement("div");
        mainContentHost.className = "adb-main-content";
        main.append(mainHead, mainContentHost);
        renderMainContent();
      }
      body.appendChild(main);
      shell.appendChild(body);
      root.appendChild(shell);
    }
    const SIDEBAR_ICON = '<svg class="agy-ic" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><ellipse cx="12" cy="5" rx="8.5" ry="3"/><path d="M3.5 5v14c0 1.66 3.8 3 8.5 3s8.5-1.34 8.5-3V5"/><path d="M3.5 12c0 1.66 3.8 3 8.5 3s8.5-1.34 8.5-3"/></svg>';
    function performMenuMount() {
      const nav = document.querySelector('[data-testid="sidebar-navigation-items"]');
      if (!nav) return false;
      let anchor = nav.querySelector('a[href="/customizations"]');
      if (!anchor) {
        anchor = [...nav.querySelectorAll("a,button")].find(
          (el) => /customizations|plugins/i.test(el.textContent || "")
        ) || null;
      }
      const existing = document.getElementById(ITEM_ID);
      if (existing) {
        if (anchor && anchor.parentElement === nav) {
          const isAfterAnchor = Boolean(
            anchor.compareDocumentPosition(existing) & Node.DOCUMENT_POSITION_FOLLOWING
          );
          if (!isAfterAnchor) {
            anchor.insertAdjacentElement("afterend", existing);
          }
        }
        return !!anchor;
      }
      if (!anchor && nav.children.length === 0) return false;
      const item = document.createElement("button");
      item.id = ITEM_ID;
      item.type = "button";
      item.className = anchor ? anchor.className : "agy-button inline-flex items-center font-medium transition-colors select-none outline-none cursor-pointer flex-grow w-full justify-start font-normal min-w-0 gap-1.5 px-2 rounded-lg py-1.5 bg-transparent text-secondary-foreground hover:bg-sidebar-muted";
      item.title = "DataBase";
      item.setAttribute("aria-haspopup", "dialog");
      item.innerHTML = `${SIDEBAR_ICON}<span>DataBase</span>`;
      item.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        openPanel();
      });
      if (anchor && anchor.parentElement === nav) {
        let insertAfter = anchor;
        while (insertAfter.nextElementSibling?.id?.startsWith("__agy_")) {
          insertAfter = insertAfter.nextElementSibling;
        }
        insertAfter.insertAdjacentElement("afterend", item);
      } else {
        nav.appendChild(item);
      }
      return !!anchor;
    }
    let moTimer = null;
    let observedMenuNav = null;
    let observedMenuTargets = [];
    const mo = new MutationObserver((records) => {
      if (panelDisposed || document.hidden || moTimer !== null) return;
      const scopeChanged = records.some((record) => record.target !== observedMenuNav);
      if (document.getElementById(ITEM_ID) && !scopeChanged) return;
      moTimer = setTimeout(() => {
        moTimer = null;
        mountMenuItem();
      }, 120);
    });
    function observeMenuMount() {
      const nav = document.querySelector('[data-testid="sidebar-navigation-items"]');
      const targets = [];
      if (nav) {
        for (let target = nav; target; target = target.parentElement) {
          targets.push(target);
        }
      } else {
        targets.push(document.body);
      }
      if (nav === observedMenuNav && targets.length === observedMenuTargets.length && targets.every((target, index) => target === observedMenuTargets[index])) {
        return;
      }
      mo.disconnect();
      observedMenuNav = nav;
      observedMenuTargets = targets;
      for (const target of targets) {
        mo.observe(target, { childList: true, subtree: !nav });
      }
    }
    function mountMenuItem() {
      const mounted = performMenuMount();
      observeMenuMount();
      return mounted;
    }
    let tries = 0;
    let timer = null;
    let keepAliveTimer = null;
    function startMenuMaintenance(mounted) {
      if (panelDisposed || document.hidden) return;
      if (mounted && timer !== null) {
        clearInterval(timer);
        timer = null;
      }
      if (!mounted && timer === null && tries <= 40) {
        timer = setInterval(() => {
          if (panelDisposed || document.hidden) return;
          tries++;
          if (mountMenuItem() || tries > 40) {
            if (timer !== null) clearInterval(timer);
            timer = null;
          }
        }, 400);
      }
      if (keepAliveTimer === null) {
        keepAliveTimer = setInterval(() => {
          if (panelDisposed || document.hidden) return;
          if (!document.getElementById(ITEM_ID)) mountMenuItem();
        }, 2e3);
      }
    }
    function stopMenuMaintenance() {
      if (timer !== null) clearInterval(timer);
      if (keepAliveTimer !== null) clearInterval(keepAliveTimer);
      if (moTimer !== null) clearTimeout(moTimer);
      timer = null;
      keepAliveTimer = null;
      moTimer = null;
    }
    function handleVisibilityChange() {
      if (panelDisposed) return;
      if (document.hidden) {
        stopMenuMaintenance();
        return;
      }
      startMenuMaintenance(mountMenuItem());
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);
    startMenuMaintenance(mountMenuItem());
    w.__agy_db_open = openPanel;
    w.__agy_db_ver = PANEL_VERSION;
    w.__agy_db_cleanup = () => {
      panelDisposed = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      document.removeEventListener("keydown", onDocKeyDown);
      try {
        mo.disconnect();
      } catch {
      }
      try {
        stopMenuMaintenance();
      } catch {
      }
      try {
        tooltipCtrl.destroy();
      } catch {
      }
      document.getElementById(ROOT_ID)?.remove();
      document.getElementById(ITEM_ID)?.remove();
      document.getElementById(STYLE_ID)?.remove();
    };
    if (wasOpen) {
      setTimeout(() => {
        try {
          openPanel();
        } catch {
        }
      }, 60);
    }
    w.__agy_db_inject_status__ = "injected";
    return "injected";
  })();
})();

return window.__agy_db_inject_status__ || "injected";
})();
