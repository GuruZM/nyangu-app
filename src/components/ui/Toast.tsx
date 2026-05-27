import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MotiView, AnimatePresence } from "moti";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { colors } from "@/theme/tokens";

export type ToastVariant = "success" | "error" | "info" | "warning";

export type ToastOptions = {
  message: string;
  title?: string;
  variant?: ToastVariant;
  duration?: number;
  haptic?: boolean;
};

type Toast = Required<Omit<ToastOptions, "title">> & {
  id: string;
  title?: string;
};

type ToastContextValue = {
  show: (options: ToastOptions) => string;
  hide: (id?: string) => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const VARIANT_STYLE: Record<
  ToastVariant,
  { icon: keyof typeof Ionicons.glyphMap; iconColor: string; accent: string }
> = {
  success: { icon: "checkmark-circle", iconColor: colors.success, accent: colors.success },
  error: { icon: "alert-circle", iconColor: colors.brand.red, accent: colors.brand.red },
  warning: { icon: "warning", iconColor: colors.brand.gold, accent: colors.brand.red },
  info: { icon: "information-circle", iconColor: colors.bone, accent: colors.boneDim },
};

const HAPTIC_BY_VARIANT: Record<ToastVariant, () => Promise<void>> = {
  success: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success),
  error: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error),
  warning: () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning),
  info: () => Haptics.selectionAsync(),
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastsRef = useRef<Toast[]>([]);
  const timers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());
  const insets = useSafeAreaInsets();

  useEffect(() => {
    toastsRef.current = toasts;
  }, [toasts]);

  const hide = useCallback((id?: string) => {
    setToasts((prev) => {
      if (!id) {
        prev.forEach((t) => {
          const timer = timers.current.get(t.id);
          if (timer) clearTimeout(timer);
          timers.current.delete(t.id);
        });
        return [];
      }
      const timer = timers.current.get(id);
      if (timer) clearTimeout(timer);
      timers.current.delete(id);
      return prev.filter((t) => t.id !== id);
    });
  }, []);

  const show = useCallback(
    ({ message, title, variant = "info", duration = 3000, haptic = true }: ToastOptions) => {
      const existing = toastsRef.current.find(
        (t) => t.variant === variant && t.title === title && t.message === message,
      );
      if (existing) {
        const prevTimer = timers.current.get(existing.id);
        if (prevTimer) clearTimeout(prevTimer);
        if (duration > 0) {
          const timer = setTimeout(() => hide(existing.id), duration);
          timers.current.set(existing.id, timer);
        }
        return existing.id;
      }

      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      const toast: Toast = { id, message, title, variant, duration, haptic };
      setToasts((prev) => [...prev, toast]);
      if (haptic) HAPTIC_BY_VARIANT[variant]().catch(() => undefined);
      if (duration > 0) {
        const timer = setTimeout(() => hide(id), duration);
        timers.current.set(id, timer);
      }
      return id;
    },
    [hide],
  );

  useEffect(
    () => () => {
      timers.current.forEach((t) => clearTimeout(t));
      timers.current.clear();
    },
    [],
  );

  const value = useMemo(() => ({ show, hide }), [show, hide]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <View
        pointerEvents="box-none"
        style={{
          position: "absolute",
          top: insets.top + 8,
          left: 0,
          right: 0,
          alignItems: "center",
          paddingHorizontal: 16,
        }}
      >
        <AnimatePresence>
          {toasts.map((t) => (
            <ToastCard key={t.id} toast={t} onDismiss={() => hide(t.id)} />
          ))}
        </AnimatePresence>
      </View>
    </ToastContext.Provider>
  );
}

function ToastCard({ toast, onDismiss }: { toast: Toast; onDismiss: () => void }) {
  const style = VARIANT_STYLE[toast.variant];
  return (
    <MotiView
      from={{ opacity: 0, translateY: -24, scale: 0.96 }}
      animate={{ opacity: 1, translateY: 0, scale: 1 }}
      exit={{ opacity: 0, translateY: -16, scale: 0.96 }}
      transition={{ type: "timing", duration: 220 }}
      style={{ width: "100%", maxWidth: 480, marginBottom: 8 }}
    >
      <Pressable
        onPress={onDismiss}
        accessibilityRole="alert"
        accessibilityLabel={toast.title ? `${toast.title}. ${toast.message}` : toast.message}
        style={{
          flexDirection: "row",
          alignItems: "flex-start",
          gap: 12,
          backgroundColor: colors.surface[2],
          borderRadius: 16,
          borderLeftWidth: 3,
          borderLeftColor: style.accent,
          paddingVertical: 14,
          paddingHorizontal: 16,
          shadowColor: "#000",
          shadowOpacity: 0.35,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 8 },
          elevation: 8,
        }}
      >
        <Ionicons name={style.icon} size={20} color={style.iconColor} style={{ marginTop: 1 }} />
        <View style={{ flex: 1 }}>
          {toast.title ? (
            <Text className="font-body-semibold text-bone" style={{ fontSize: 14, marginBottom: 2 }}>
              {toast.title}
            </Text>
          ) : null}
          <Text className="font-body text-bone/80" style={{ fontSize: 13, lineHeight: 18 }}>
            {toast.message}
          </Text>
        </View>
      </Pressable>
    </MotiView>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used inside <ToastProvider>");
  return ctx;
}
