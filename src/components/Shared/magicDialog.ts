export type MagicDialogState = {
  open: boolean;
  step: "welcome" | "create" | "clarify" | "completed" | "edit";
};

type Bounds = Pick<DOMRect, "left" | "top" | "width" | "height">;

// Scale uniformly to keep text proportional, then crop the excess to the button.
export function magicDialogFrames(dialog: Bounds, button: Bounds): Keyframe[] {
  const x = button.left + button.width / 2 - (dialog.left + dialog.width / 2);
  const y = button.top + button.height / 2 - (dialog.top + dialog.height / 2);
  const scale = Math.max(
    button.width / dialog.width,
    button.height / dialog.height,
  );
  const insetX = Math.max(0, (dialog.width - button.width / scale) / 2);
  const insetY = Math.max(0, (dialog.height - button.height / scale) / 2);
  return [
    {
      transform: "translate(0, 0) scale(1)",
      clipPath: "inset(0px 0px round 8px)",
      opacity: 1,
    },
    { offset: 0.8, opacity: 1 },
    {
      transform: `translate(${x}px, ${y}px) scale(${scale})`,
      clipPath: `inset(${insetY}px ${insetX}px round ${6 / scale}px)`,
      opacity: 0,
    },
  ];
}

export function initialMagicDialog(mode: "create" | "edit"): MagicDialogState {
  return mode === "create"
    ? { open: true, step: "welcome" }
    : { open: false, step: "edit" };
}

export function magicDialogReducer(
  state: MagicDialogState,
  action: "open" | "close" | "clarify" | "applied",
): MagicDialogState {
  switch (action) {
    case "open":
      if (state.step === "welcome") return { open: true, step: "create" };
      return {
        open: true,
        step: state.step === "completed" ? "edit" : state.step,
      };
    case "close":
      return { ...state, open: false };
    case "clarify":
      return state.step === "welcome" || state.step === "create"
        ? { ...state, step: "clarify" }
        : state;
    case "applied":
      return state.step === "edit" ? state : { ...state, step: "completed" };
  }
}
