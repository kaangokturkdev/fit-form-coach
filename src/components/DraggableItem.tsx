import React, { useEffect, useMemo, useRef } from 'react';
import {
  Animated,
  GestureResponderEvent,
  GestureResponderHandlers,
  PanResponder,
  Platform,
  StyleProp,
  View,
  ViewStyle,
} from 'react-native';

interface DragRenderProps {
  /** Sürükleme tutamacı (☰) için anında sürükleme handler'ları */
  gripPanHandlers: GestureResponderHandlers;
  /** Hareket başlığının tamamı için basılı tutup sürükleme props'ları */
  longPressHandlers: GestureResponderHandlers & {
    onTouchStart: (e: GestureResponderEvent) => void;
    onTouchMove: (e: GestureResponderEvent) => void;
    onTouchEnd: () => void;
    onTouchCancel: () => void;
  };
  isDragging: boolean;
}

interface Props {
  id: string;
  isDragging: boolean;
  dragAnimY: Animated.Value;
  style?: StyleProp<ViewStyle>;
  draggingStyle?: StyleProp<ViewStyle>;
  longPressMs?: number;
  onLayoutHeight: (id: string, height: number) => void;
  onDragStart: (id: string, pageY: number) => void;
  onDragMove: (pageY: number) => void;
  onDragEnd: () => void;
  children: (props: DragRenderProps) => React.ReactNode;
}

export function DraggableItem({
  id,
  isDragging,
  dragAnimY,
  style,
  draggingStyle,
  longPressMs = 220,
  onLayoutHeight,
  onDragStart,
  onDragMove,
  onDragEnd,
  children,
}: Props) {
  const activeRef = useRef(false);
  const startYRef = useRef(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const callbacksRef = useRef({ onDragStart, onDragMove, onDragEnd });
  callbacksRef.current = { onDragStart, onDragMove, onDragEnd };

  const idRef = useRef(id);
  idRef.current = id;

  const clearTimer = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  useEffect(() => {
    return () => clearTimer();
  }, []);

  const finishDrag = () => {
    clearTimer();
    if (activeRef.current) {
      activeRef.current = false;
      callbacksRef.current.onDragEnd();
    }
  };

  // 1) ☰ Tutamacı: dokunur dokunmaz (ve web'de mouse ile) sürükleme başlatır
  const gripResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,
        onStartShouldSetPanResponderCapture: () => true,
        onMoveShouldSetPanResponder: () => true,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: (evt) => {
          clearTimer();
          activeRef.current = true;
          const pageY = evt.nativeEvent.pageY;
          startYRef.current = pageY;
          callbacksRef.current.onDragStart(idRef.current, pageY);
        },
        onPanResponderMove: (evt) => {
          if (!activeRef.current) return;
          callbacksRef.current.onDragMove(evt.nativeEvent.pageY);
        },
        onPanResponderRelease: () => finishDrag(),
        onPanResponderTerminate: () => finishDrag(),
      }),
    []
  );

  // 2) Hareket başlığı: normal kaydırmayı bozmaz, basılı tutunca (220ms) sürüklemeyi başlatır
  const longPressResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,
        onMoveShouldSetPanResponder: () => activeRef.current,
        onMoveShouldSetPanResponderCapture: () => activeRef.current,
        onPanResponderTerminationRequest: () => !activeRef.current,
        onPanResponderMove: (evt) => {
          if (!activeRef.current) return;
          callbacksRef.current.onDragMove(evt.nativeEvent.pageY);
        },
        onPanResponderRelease: () => finishDrag(),
        onPanResponderTerminate: () => finishDrag(),
      }),
    []
  );

  const longPressHandlers = useMemo(
    () => ({
      ...longPressResponder.panHandlers,
      onTouchStart: (e: GestureResponderEvent) => {
        clearTimer();
        const pageY = e.nativeEvent.pageY;
        startYRef.current = pageY;
        timerRef.current = setTimeout(() => {
          timerRef.current = null;
          activeRef.current = true;
          callbacksRef.current.onDragStart(idRef.current, startYRef.current);
        }, longPressMs);
      },
      onTouchMove: (e: GestureResponderEvent) => {
        const pageY = e.nativeEvent.pageY;
        if (activeRef.current) {
          callbacksRef.current.onDragMove(pageY);
          return;
        }
        // Basılı tutma tamamlanmadan parmak kaydıysa normal sayfa kaydırmasına izin ver
        if (Math.abs(pageY - startYRef.current) > 8) {
          clearTimer();
        }
      },
      onTouchEnd: () => {
        finishDrag();
      },
      onTouchCancel: () => {
        finishDrag();
      },
    }),
    [longPressResponder, longPressMs]
  );

  return (
    <Animated.View
      onLayout={(e) => onLayoutHeight(id, e.nativeEvent.layout.height)}
      style={[
        style,
        isDragging && draggingStyle,
        isDragging && {
          transform: [{ translateY: dragAnimY }, { scale: 1.02 }],
          zIndex: 999,
          elevation: 14,
        },
        Platform.OS === 'web' && isDragging ? ({ cursor: 'grabbing' } as any) : null,
      ]}
    >
      <View>
        {children({
          gripPanHandlers: gripResponder.panHandlers,
          longPressHandlers,
          isDragging,
        })}
      </View>
    </Animated.View>
  );
}
