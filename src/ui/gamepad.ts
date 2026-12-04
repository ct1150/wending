// 商业级 Gamepad 手柄全界面操控引擎（支持 Xbox / PlayStation / Switch Pro 标准布局）
// 将手柄方向键、摇杆与 A/B/X/Y/LB/RB 映射到键盘导航与战斗快捷操作，零侵入兼容所有现有界面

const DEADZONE = 0.42;
const REPEAT_MS = 190;

function dispatchSyntheticKey(key: string, code: string): void {
  const ev = new KeyboardEvent('keydown', {
    key,
    code,
    bubbles: true,
    cancelable: true,
  });
  window.dispatchEvent(ev);
}

function getFocusableButtons(): HTMLButtonElement[] {
  const modal = document.querySelector('.modal-backdrop');
  const root: ParentNode = modal ?? document;
  const all = Array.from(root.querySelectorAll<HTMLButtonElement>('button:not(:disabled)'));
  return all.filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 8 && r.height > 8 && r.bottom > 0 && r.top < window.innerHeight;
  });
}

function moveFocus(delta: number): void {
  const btns = getFocusableButtons();
  if (btns.length === 0) return;
  const active = document.activeElement as HTMLButtonElement | null;
  const curIdx = active ? btns.indexOf(active) : -1;
  const nextIdx = curIdx < 0 ? 0 : (curIdx + delta + btns.length) % btns.length;
  btns[nextIdx]?.focus({ preventScroll: false });
}

export function initGamepadEngine(onConnectionChange?: (connected: boolean) => void): () => void {
  let rafId = 0;
  let lastDirTime = 0;
  let prevButtons: boolean[] = [];
  let connected = false;

  const updateConnection = () => {
    const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : [];
    const nowConnected = pads.length > 0;
    if (nowConnected !== connected) {
      connected = nowConnected;
      onConnectionChange?.(connected);
    }
  };

  const onConnect = () => updateConnection();
  const onDisconnect = () => updateConnection();
  window.addEventListener('gamepadconnected', onConnect);
  window.addEventListener('gamepaddisconnected', onDisconnect);

  const poll = () => {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = Array.from(pads).find((p): p is Gamepad => Boolean(p && p.connected));
    if (pad) {
      if (!connected) {
        connected = true;
        onConnectionChange?.(true);
      }
      const now = performance.now();
      const pressed = pad.buttons.map((b) => Boolean(b && b.pressed));
      const justPressed = (idx: number) => Boolean(pressed[idx] && !prevButtons[idx]);

      const axX = pad.axes[0] ?? 0;
      const axY = pad.axes[1] ?? 0;
      const up = pressed[12] || axY < -DEADZONE;
      const down = pressed[13] || axY > DEADZONE;
      const left = pressed[14] || axX < -DEADZONE;
      const right = pressed[15] || axX > DEADZONE;

      if ((up || down || left || right) && now - lastDirTime >= REPEAT_MS) {
        lastDirTime = now;
        const inTitle = Boolean(document.querySelector('.sts2-title-screen'));
        if (inTitle && (up || down)) {
          dispatchSyntheticKey(up ? 'ArrowUp' : 'ArrowDown', up ? 'ArrowUp' : 'ArrowDown');
        } else if (up || left) {
          moveFocus(-1);
        } else if (down || right) {
          moveFocus(1);
        }
      }

      // A (0): 确认 / 点击当前焦点按钮
      if (justPressed(0)) {
        const titleFocused = document.querySelector<HTMLButtonElement>('.sts2-title-item.is-focused');
        const active = document.activeElement as HTMLButtonElement | null;
        if (titleFocused && document.querySelector('.sts2-title-screen')) {
          titleFocused.click();
        } else if (active && active.tagName === 'BUTTON' && !active.disabled) {
          active.click();
        } else {
          const btns = getFocusableButtons();
          btns[0]?.focus();
        }
      }

      // B (1): 返回 / 关闭弹窗 / 取消选牌
      if (justPressed(1)) {
        dispatchSyntheticKey('Escape', 'Escape');
      }

      // X (2): 战斗中一键结束回合
      if (justPressed(2)) {
        dispatchSyntheticKey('e', 'KeyE');
      }

      // Y (3): 全局随时呼出/关闭星图预览
      if (justPressed(3)) {
        dispatchSyntheticKey('m', 'KeyM');
      }

      // LB (4) / RB (5): 快速切换焦点或手牌
      if (justPressed(4)) moveFocus(-1);
      if (justPressed(5)) moveFocus(1);

      prevButtons = pressed;
    }
    rafId = requestAnimationFrame(poll);
  };

  rafId = requestAnimationFrame(poll);

  return () => {
    cancelAnimationFrame(rafId);
    window.removeEventListener('gamepadconnected', onConnect);
    window.removeEventListener('gamepaddisconnected', onDisconnect);
  };
}
