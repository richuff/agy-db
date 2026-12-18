/**
 * dangerConfirm.ts — 删库 / 删表 / 清空数据二次名称确认模态框
 */
import { createAlert, createButton, createInput, createModal, toast } from "richuff-ui/vanilla";

export function openDangerConfirmModal(opts: {
  title: string;
  warning: string;
  targetName: string;
  actionLabel: string;
  isReadOnly: boolean;
  onEditConnection?: () => void;
  onConfirm: () => Promise<void>;
}): void {
  const wrap = document.createElement("div");
  wrap.className = "adb-portal-scope";
  wrap.style.display = "flex";
  wrap.style.flexDirection = "column";
  wrap.style.gap = "12px";

  if (opts.isReadOnly) {
    wrap.appendChild(createAlert({
      type: "warning",
      title: "当前连接处于只读保护模式",
      description: "已拦截高危破坏性操作。如需执行删库、删表或清空数据，请先点击顶部「编辑」关闭「只读保护模式」。",
    }).el);

    const footer = document.createElement("div");
    footer.style.display = "flex";
    footer.style.gap = "8px";
    footer.appendChild(createButton({
      label: "知道了",
      variant: "secondary",
      size: "sm",
      onClick: () => modal.close(),
    }).el);
    if (opts.onEditConnection) {
      footer.appendChild(createButton({
        label: "去编辑连接",
        variant: "primary",
        size: "sm",
        icon: "pencil",
        onClick: () => {
          modal.close();
          opts.onEditConnection!();
        },
      }).el);
    }
    const modal = createModal({
      title: opts.title,
      content: wrap,
      footer,
    });
    modal.open();
    return;
  }

  wrap.appendChild(createAlert({
    type: "error",
    title: "高危操作不可撤销",
    description: opts.warning,
  }).el);

  const field = document.createElement("div");
  field.className = "adb-field";
  const lbl = document.createElement("label");
  lbl.textContent = `请输入目标名称「${opts.targetName}」以确认：`;

  let typed = "";
  const confirmBtn = createButton({
    label: opts.actionLabel,
    variant: "danger",
    size: "sm",
    icon: "trash-2",
    disabled: true,
    onClick: async () => {
      if (typed !== opts.targetName) return;
      confirmBtn.setLoading(true, "执行中...");
      try {
        await opts.onConfirm();
        modal.close();
      } catch (err) {
        toast.error((err as Error).message);
      } finally {
        confirmBtn.setLoading(false, opts.actionLabel);
      }
    },
  });

  const inp = createInput({
    value: "",
    placeholder: opts.targetName,
    onInput: (v) => {
      typed = v.trim();
      confirmBtn.el.disabled = typed !== opts.targetName;
    },
  });
  inp.el.style.fontFamily = "var(--rui-font-mono)";
  field.append(lbl, inp.el);
  wrap.appendChild(field);

  const footer = document.createElement("div");
  footer.style.display = "flex";
  footer.style.gap = "8px";
  footer.appendChild(createButton({
    label: "取消",
    variant: "secondary",
    size: "sm",
    onClick: () => modal.close(),
  }).el);
  footer.appendChild(confirmBtn.el);

  const modal = createModal({
    title: opts.title,
    content: wrap,
    footer,
    closeOnBackdrop: false,
  });
  modal.open();
}
