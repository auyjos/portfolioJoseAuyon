export type Point3 = readonly [number, number, number];

export interface Camera {
  yaw: number;
  pitch: number;
  distance: number;
  scale: number;
  width: number;
  height: number;
}

export function project(camera: Camera, [x, y, z]: Point3): Point3 {
  const cy = Math.cos(camera.yaw);
  const sy = Math.sin(camera.yaw);
  const cp = Math.cos(camera.pitch);
  const sp = Math.sin(camera.pitch);
  const rotatedX = x * cy + z * sy;
  const yawDepth = -x * sy + z * cy;
  const rotatedY = y * cp - yawDepth * sp;
  const depth = y * sp + yawDepth * cp;
  const factor = camera.scale * Math.min(camera.width, camera.height) * 10 / (camera.distance - depth);
  return [camera.width / 2 + rotatedX * factor, camera.height / 2 - rotatedY * factor, depth];
}

export function boxCorners([x, y, z]: Point3, [width, height, depth]: Point3): Point3[] {
  return [0, width].flatMap((dx) => [0, height].flatMap((dy) => [0, depth].map(
    (dz): Point3 => [x + dx, y + dy, z + dz],
  )));
}

export const boxEdges = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]] as const;
export const boxTop = [2, 3, 7, 6] as const;

export function fit(canvas: HTMLCanvasElement, context: CanvasRenderingContext2D, camera: Camera) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const { width, height } = canvas.getBoundingClientRect();
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  context.setTransform(dpr, 0, 0, dpr, 0, 0);
  camera.width = width;
  camera.height = height;
}

export function orbit(
  canvas: HTMLCanvasElement,
  camera: Camera,
  onDrag: () => void,
  onTap: (event: PointerEvent) => void,
  onHover: (event?: PointerEvent) => void,
) {
  let pointer: { id: number; x: number; y: number; dragging: boolean } | undefined;

  function down(event: PointerEvent) {
    if (pointer || event.button !== 0) return;
    pointer = { id: event.pointerId, x: event.clientX, y: event.clientY, dragging: false };
    canvas.setPointerCapture(event.pointerId);
  }

  function move(event: PointerEvent) {
    if (!pointer) {
      if (event.pointerType !== 'touch') onHover(event);
      return;
    }
    if (pointer.id !== event.pointerId) return;
    const dx = event.clientX - pointer.x;
    const dy = event.clientY - pointer.y;
    const touch = event.pointerType === 'touch';
    if (!pointer.dragging && (touch ? Math.abs(dx) < 6 || Math.abs(dx) <= Math.abs(dy) : Math.hypot(dx, dy) < 4)) return;
    pointer.dragging = true;
    camera.yaw += dx * 0.01;
    if (!touch) camera.pitch = Math.max(-0.2, Math.min(1.3, camera.pitch + dy * 0.006));
    pointer.x = event.clientX;
    pointer.y = event.clientY;
    onDrag();
  }

  function up(event: PointerEvent) {
    if (pointer?.id !== event.pointerId) return;
    if (!pointer.dragging) onTap(event);
    pointer = undefined;
    if (event.pointerType !== 'touch') onHover(event);
  }

  function cancel(event: PointerEvent) {
    if (pointer?.id !== event.pointerId) return;
    pointer = undefined;
    onHover();
  }

  const leave = () => onHover();
  const listeners = {
    pointerdown: down, pointermove: move, pointerup: up,
    pointercancel: cancel, lostpointercapture: cancel, pointerleave: leave,
  } as const;
  const types = Object.keys(listeners) as (keyof typeof listeners)[];
  for (const type of types) canvas.addEventListener(type, listeners[type]);
  return () => {
    for (const type of types) canvas.removeEventListener(type, listeners[type]);
  };
}
