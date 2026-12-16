import { toast } from "sonner"
export function useToast() {
  return {
    toast: ({ title, description, variant, ...props }) => {
      if (variant === "destructive") return toast.error(title, { description, ...props });
      return toast(title, { description, ...props });
    },
    dismiss: (id) => toast.dismiss(id),
  };
}
