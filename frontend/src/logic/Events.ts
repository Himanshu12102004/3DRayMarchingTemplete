import GlobalVariables from "./GlobalVariables";

export default class Events {
  static dragStartPos = { x: 0, y: 0 };
  static hasPassedDragThreshold = false;
  static DRAG_THRESHOLD = 3;
  static isUpArrowPressed = false;
  static isDownArrowPressed = false;
  static areBrakesInitiated = false;
  static getDirectionVector(
    angleXZ: number,
    angleYZ: number
  ): [number, number, number] {
    let x = 0,
      y = 0,
      z = 1;

    const cosY = Math.cos(angleYZ);
    const sinY = Math.sin(angleYZ);
    const y1 = y * cosY - z * sinY;
    const z1 = y * sinY + z * cosY;
    y = y1;
    z = z1;

    const cosX = Math.cos(angleXZ);
    const sinX = Math.sin(angleXZ);
    const x1 = x * cosX + z * sinX;
    const z2 = -x * sinX + z * cosX;
    x = x1;
    z = z2;

    const len = Math.hypot(x, y, z);
    return [x / len, y / len, z / len];
  }

  static attachEvents() {
    this.addEvent("click", () => {
      GlobalVariables.canvas.requestPointerLock();
    });
    window.addEventListener("resize", Events.resize);
    window.addEventListener("keydown", Events.keydownCallBack);
    window.addEventListener("keyup", Events.keyupCallBack);
    document.addEventListener("pointerlockchange", () => {
      if (document.pointerLockElement === GlobalVariables.canvas) {
        document.addEventListener(
          "mousemove",
          Events.cameraDirectionHandler,
          false
        );
      } else {
        document.removeEventListener(
          "mousemove",
          Events.cameraDirectionHandler,
          false
        );
      }
    });
  }

  static addEvent<K extends keyof HTMLElementEventMap>(
    eventname: K,
    callback: (e: HTMLElementEventMap[K]) => void
  ) {
    GlobalVariables.canvas.addEventListener(
      eventname,
      callback as EventListener
    );
  }
  static moveInDirecionOfCamera(speed: number) {
    const direction = GlobalVariables.cameraDirectionVector;
    GlobalVariables.cameraPosition[0] += direction[0] * speed;
    GlobalVariables.cameraPosition[1] += direction[1] * speed;
    GlobalVariables.cameraPosition[2] += direction[2] * speed;
    GlobalVariables.gl.uniform3f(
      GlobalVariables.uniforms.cameraPosition!,
      GlobalVariables.cameraPosition[0],
      GlobalVariables.cameraPosition[1],
      GlobalVariables.cameraPosition[2]
    );
  }
  static keydownCallBack(e: KeyboardEvent) {
    if (GlobalVariables.isAutoPilot) return;
    if (
      e.key == "ArrowUp" &&
      (!Events.isUpArrowPressed || GlobalVariables.cameraBrakesInitiated)
    ) {
      Events.isUpArrowPressed = true;
      Events.isDownArrowPressed = false;
      GlobalVariables.cameraBrakesInitiated = false;
      clearTimeout(GlobalVariables.upArrowTimeOut);
      clearTimeout(GlobalVariables.downArrowTimeOut);
    } else if (
      e.key == "ArrowDown" &&
      (!Events.isDownArrowPressed || GlobalVariables.cameraBrakesInitiated)
    ) {
      Events.isDownArrowPressed = true;
      Events.isUpArrowPressed = false;
      GlobalVariables.cameraBrakesInitiated = false;
      clearTimeout(GlobalVariables.upArrowTimeOut);
      clearTimeout(GlobalVariables.downArrowTimeOut);
    }
  }
  static keyupCallBack(e: KeyboardEvent) {
    if (GlobalVariables.isAutoPilot) return;
    if (e.key == "ArrowUp") {
      GlobalVariables.cameraBrakesInitiated = true;
      GlobalVariables.upArrowTimeOut = setTimeout(() => {
        Events.isUpArrowPressed = false;
      }, (GlobalVariables.cameraSpeed * 1000) / GlobalVariables.cameraKeypressAcceleration);
    } else if (e.key == "ArrowDown") {
      GlobalVariables.cameraBrakesInitiated = true;
      GlobalVariables.downArrowTimeOut = setTimeout(() => {
        Events.isDownArrowPressed = false;
      }, (-GlobalVariables.cameraSpeed * 1000) / GlobalVariables.cameraKeypressAcceleration);
    }
  }

  static cameraDirectionHandler(e: MouseEvent) {
    const sensitivity = 0.002; // tweak this
    const dx = e.movementX;
    const dy = e.movementY;

    // read & normalize current forward
    let d = GlobalVariables.cameraDirectionVector;
    let len = Math.hypot(d[0], d[1], d[2]);
    if (len === 0) d = [0, 0, 1];
    else d = [d[0] / len, d[1] / len, d[2] / len];

    // recover yaw & pitch from forward vector
    // forward = [cos(pitch)*sin(yaw), sin(pitch), cos(pitch)*cos(yaw)]
    let yaw = Math.atan2(d[0], d[2]); // horizontal angle
    let pitch = Math.asin(Math.max(-1, Math.min(1, d[1]))); // vertical angle

    // apply mouse deltas (adjust signs to taste)
    yaw += dx * sensitivity;
    pitch -= dy * sensitivity; // subtract so moving mouse up looks up

    // clamp pitch to avoid flipping
    const maxPitch = Math.PI / 2 - 0.01;
    if (pitch > maxPitch) pitch = maxPitch;
    if (pitch < -maxPitch) pitch = -maxPitch;

    // rebuild forward
    const cp = Math.cos(pitch);
    const nx = cp * Math.sin(yaw);
    const ny = Math.sin(pitch);
    const nz = cp * Math.cos(yaw);

    GlobalVariables.cameraDirectionVector = [nx, ny, nz];

    // upload to shader
    GlobalVariables.gl.uniform3f(
      GlobalVariables.uniforms.cameraDirectionVector!,
      nx,
      ny,
      nz
    );
    console.log("camera Position", GlobalVariables.cameraPosition);
    console.log("camera Direction", GlobalVariables.cameraDirectionVector);
  }

  static resize() {
    const { uniforms, gl } = GlobalVariables;
    GlobalVariables.dimensions.height =
      GlobalVariables.canvasParent.clientHeight;
    GlobalVariables.dimensions.width = GlobalVariables.canvasParent.clientWidth;
    GlobalVariables.canvas.height = GlobalVariables.canvasParent.clientHeight;
    GlobalVariables.canvas.width = GlobalVariables.canvasParent.clientWidth;
    GlobalVariables.gl.viewport(
      0,
      0,
      GlobalVariables.dimensions.width,
      GlobalVariables.dimensions.height
    );
    gl.uniform2f(
      uniforms.viewportDimensions!,
      GlobalVariables.dimensions.width,
      GlobalVariables.dimensions.height
    );
  }
}
