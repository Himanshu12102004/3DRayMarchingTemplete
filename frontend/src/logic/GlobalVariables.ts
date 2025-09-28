interface Dimensions {
  height: number;
  width: number;
}

interface UniformLocations {
  viewportDimensions?: WebGLUniformLocation;
  cameraPosition?: WebGLUniformLocation;
  cellDimensions?: WebGLUniformLocation;
  maxRayMarch?: WebGLUniformLocation;
  cameraDirectionVector?: WebGLUniformLocation;
  iTime?: WebGLUniformLocation;
}
interface Point {
  x: number;
  y: number;
}
class GlobalVariables {
  static canvas: HTMLCanvasElement;
  static canvasParent: HTMLDivElement;
  static dimensions: Dimensions = { height: 0, width: 0 };
  static center: Point = { x: 0, y: 0 };
  static animationFrameNumber: number;
  static gl: WebGL2RenderingContext;
  static vertexShader: WebGLShader;
  static fragmentShader: WebGLShader;
  static vertexPositionLocation: number;
  static program: WebGLProgram;
  static verticesVao: WebGLVertexArrayObject;
  static uniforms: UniformLocations = {};
  static cameraPosition: number[];
  static cameraDirectionVector: number[];
  static fpsMeter: HTMLDivElement;
  static currentFps: number;
  static cellDimensions: [number, number, number];
  static maxRayMarch: number;
  static isInitialized = false;
  static isConfigurationChanged = false;
  static navigationSpeed: number;
  static isAutoPilot = false;
  static cameraAutopilotAcceleration = 2;
  static cameraKeypressAcceleration = 10;
  static cameraSpeed = 0;
  static maxCameraSpeed: number;
  static cameraBrakesInitiated = true;
  static areKeysUsedForNavigation = false;
  static autoPilotTimeOut: NodeJS.Timeout;
  static downArrowTimeOut: NodeJS.Timeout;
  static upArrowTimeOut: NodeJS.Timeout;
  static init(canvas: HTMLCanvasElement, canvasParent: HTMLDivElement) {
    this.canvas = canvas;
    this.canvasParent = canvasParent;
    this.gl = canvas.getContext("webgl2", {
      preserveDrawingBuffer: true,
    }) as WebGL2RenderingContext;
    this.dimensions.height = this.canvasParent.clientHeight;
    this.dimensions.width = this.canvasParent.clientWidth;
    this.canvas.height = this.dimensions.height;
    this.canvas.width = this.dimensions.width;
    this.animationFrameNumber = -1;
    this.cameraPosition = [0, 0, -5];
    this.cameraDirectionVector = [0, 0, 1];
    this.fpsMeter = document.querySelector(".fps") as HTMLDivElement;
    this.cellDimensions = [5, 5, 5];
    this.navigationSpeed = 10;
    this.isInitialized = true;
    this.maxRayMarch = 80;
    this.maxCameraSpeed =
      (this.cellDimensions[0] + this.cellDimensions[2]) * 0.4;
    this.currentFps = 60;
  }
}
export default GlobalVariables;
