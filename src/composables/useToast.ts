import { reactive } from "vue";

export interface Toast {
  id: number;
  title: string;
  description?: string;
  variant?: "default" | "destructive";
}

const state = reactive<{ toasts: Toast[] }>({ toasts: [] });
let counter = 0;

export function useToast() {
  function toast(t: Omit<Toast, "id">) {
    const id = ++counter;
    state.toasts.push({ id, variant: "default", ...t });
    setTimeout(() => dismiss(id), 4000);
  }

  function dismiss(id: number) {
    const i = state.toasts.findIndex((x) => x.id === id);
    if (i !== -1) state.toasts.splice(i, 1);
  }

  return { toasts: state.toasts, toast, dismiss };
}
