export function createThrowHaptics(device, page) {
  const input = page.createElement('input');
  input.type = 'checkbox';
  const native = typeof device?.vibrate === 'function';
  const useSwitch = !native && 'switch' in input && device.maxTouchPoints > 0;
  const label = page.createElement('label');
  if (useSwitch) {
    input.setAttribute('switch', '');
    input.tabIndex = -1;
    label.setAttribute('aria-hidden', 'true');
    label.style.cssText = 'position:fixed;left:-100px;opacity:0;pointer-events:none';
    label.append(input);
    page.body.append(label);
  }
  let enabled = true;
  return {
    supported: native || useSwitch,
    get enabled() { return enabled; },
    setEnabled(value) { enabled = Boolean(value); },
    cancel() { /* A single short release pulse expires on its own. */ },
    release() {
      if (!enabled || page.hidden) return;
      try {
        if (native) device.vibrate(12);
        else if (useSwitch) label.click();
      } catch { /* Haptic feedback is optional. */ }
    }
  };
}
