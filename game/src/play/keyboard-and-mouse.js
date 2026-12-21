// Hands on the keys. Ctrl is never used, so no slip of the finger can shut the tab.
const HELD = { KeyW: 'up', ArrowUp: 'up', KeyS: 'down', ArrowDown: 'down', KeyA: 'left', ArrowLeft: 'left', KeyD: 'right', ArrowRight: 'right', ShiftLeft: 'run', ShiftRight: 'run', KeyE: 'hold' };
const ONCE = { Space: 'pluck', KeyF: 'pin', KeyQ: 'snip', KeyT: 'toggle' };

export class Hands {
  constructor(canvas, stage) {
    Object.assign(this, { canvas, stage, held: {}, once: {}, mouse: { x: innerWidth * 0.7, y: innerHeight / 2 }, hard: false });
    addEventListener('keydown', (e) => {
      if (HELD[e.code]) this.held[HELD[e.code]] = true;
      if (ONCE[e.code] && !e.repeat) this.once[ONCE[e.code]] = true;
      if (HELD[e.code] || ONCE[e.code]) e.preventDefault();
    });
    addEventListener('keyup', (e) => { if (HELD[e.code]) this.held[HELD[e.code]] = false; });
    addEventListener('blur', () => { this.held = {}; this.hard = false; });
    addEventListener('mousemove', (e) => {
      this.mouse = { x: e.clientX, y: e.clientY };
      if (document.pointerLockElement !== canvas) return;
      stage.eye.yaw -= e.movementX * 0.0024;
      stage.eye.pitch = Math.max(-1, Math.min(0.8, stage.eye.pitch - e.movementY * 0.002));
    });
    canvas.addEventListener('mousedown', () => {
      this.hard = true;
      if (stage.inside && document.pointerLockElement !== canvas) canvas.requestPointerLock?.()?.catch?.(() => {});
    });
    addEventListener('mouseup', () => { this.hard = false; });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  want(girl) {
    const { held, stage } = this, right = (held.right ? 1 : 0) - (held.left ? 1 : 0), ahead = (held.up ? 1 : 0) - (held.down ? 1 : 0);
    const want = { run: held.run, hold: held.hold, hard: this.hard, ...this.once };
    this.once = {};
    if (stage.inside) {
      const { yaw } = stage.eye, s = Math.sin(yaw), c = Math.cos(yaw);
      return { ...want, x: s * ahead - c * right, z: c * ahead + s * right, facing: yaw };
    }
    const at = stage.floorUnder(this.mouse.x, this.mouse.y);
    return { ...want, x: right, z: -ahead, facing: Math.atan2(at.x - girl.x, at.z - girl.z) };
  }
}
