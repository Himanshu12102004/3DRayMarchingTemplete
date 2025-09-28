import { loadShader } from "@/helpers/loadShader";
import { shaderCompiler } from "../helpers/compileShaders";
import GlobalVariables from "./GlobalVariables";
import { createProgram } from "@/helpers/createProgram";
import createVao from "@/helpers/createVao";
import Events from "./Events";
class Engine {
  static async init() {
    const vertexShaderSource = await loadShader(
      "../shaders/vertexTriangle.glsl"
    );
    const fragmentShaderSource = await loadShader(
      "../shaders/fragmentTriangle.glsl"
    );
    GlobalVariables.vertexShader = shaderCompiler(
      vertexShaderSource,
      GlobalVariables.gl.VERTEX_SHADER,
      GlobalVariables.gl
    );
    GlobalVariables.fragmentShader = shaderCompiler(
      fragmentShaderSource,
      GlobalVariables.gl.FRAGMENT_SHADER,
      GlobalVariables.gl
    );
    GlobalVariables.program = createProgram(
      GlobalVariables.vertexShader,
      GlobalVariables.fragmentShader,
      GlobalVariables.gl
    );
    GlobalVariables.gl.useProgram(GlobalVariables.program);
    GlobalVariables.gl.viewport(
      0,
      0,
      GlobalVariables.dimensions.width,
      GlobalVariables.dimensions.height
    );
    GlobalVariables.gl.enableVertexAttribArray(
      GlobalVariables.vertexPositionLocation
    );
    GlobalVariables.vertexPositionLocation =
      GlobalVariables.gl.getAttribLocation(
        GlobalVariables.program,
        "vertexPosition"
      );

    GlobalVariables.uniforms.viewportDimensions =
      GlobalVariables.gl.getUniformLocation(
        GlobalVariables.program,
        "viewportDimensions"
      ) as WebGLUniformLocation;

    GlobalVariables.uniforms.cameraPosition =
      GlobalVariables.gl.getUniformLocation(
        GlobalVariables.program,
        "cameraPosition"
      ) as WebGLUniformLocation;
    GlobalVariables.uniforms.cameraDirectionVector =
      GlobalVariables.gl.getUniformLocation(
        GlobalVariables.program,
        "cameraDirectionVector"
      ) as WebGLUniformLocation;
    GlobalVariables.uniforms.cellDimensions =
      GlobalVariables.gl.getUniformLocation(
        GlobalVariables.program,
        "cellDimensions"
      ) as WebGLUniformLocation;
    GlobalVariables.uniforms.maxRayMarch =
      GlobalVariables.gl.getUniformLocation(
        GlobalVariables.program,
        "maxRayMarch"
      ) as WebGLUniformLocation;
    GlobalVariables.uniforms.iTime = GlobalVariables.gl.getUniformLocation(
      GlobalVariables.program,
      "iTime"
    ) as WebGLUniformLocation;
    const canvasVerticies = new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]);
    GlobalVariables.verticesVao = createVao(
      [
        {
          bufferArray: canvasVerticies,
          type: GlobalVariables.gl.ARRAY_BUFFER,
          location: GlobalVariables.vertexPositionLocation,
          howToRead: 2,
          normalized: false,
          startFrom: 0,
        },
      ],
      GlobalVariables.gl
    ) as WebGLVertexArrayObject;
    this.initializeUniforms();
  }

  static initializeUniforms() {
    const uniformLocations = GlobalVariables.uniforms;
    const gl = GlobalVariables.gl;
    gl.uniform2f(
      uniformLocations.viewportDimensions!,
      GlobalVariables.dimensions.width,
      GlobalVariables.dimensions.height
    );

    gl.uniform3f(
      uniformLocations.cameraPosition!,
      GlobalVariables.cameraPosition[0],
      GlobalVariables.cameraPosition[1],
      GlobalVariables.cameraPosition[2]
    );
    gl.uniform3f(
      uniformLocations.cameraDirectionVector!,
      GlobalVariables.cameraDirectionVector[0],
      GlobalVariables.cameraDirectionVector[1],
      GlobalVariables.cameraDirectionVector[2]
    );
    gl.uniform3f(
      uniformLocations.cellDimensions!,
      GlobalVariables.cellDimensions[0],
      GlobalVariables.cellDimensions[1],
      GlobalVariables.cellDimensions[2]
    );
    gl.uniform1i(uniformLocations.maxRayMarch!, GlobalVariables.maxRayMarch);
  }

  static play() {
    if (GlobalVariables.animationFrameNumber !== -1)
      throw new Error("Animation already running");

    const gl = GlobalVariables.gl;
    gl.clearColor(0, 0, 0, 1);

    let lastTime = performance.now();
    let frameCount = 0;
    let fps = 0;
    let lastFrameTime = performance.now();
    const animate = () => {
      const now = performance.now();
      GlobalVariables.gl.uniform1f(GlobalVariables.uniforms.iTime!, now);
      const delta = now - lastTime;
      const deltaPerFrame = (now - lastFrameTime) * 0.001;
      lastFrameTime = now;
      frameCount++;
      if (delta >= 1000) {
        fps = frameCount;
        frameCount = 0;
        lastTime = now;
        GlobalVariables.currentFps = fps;
        GlobalVariables.fpsMeter.innerHTML = `${GlobalVariables.currentFps} FPS`;
      }
      if (GlobalVariables.isAutoPilot) {
        if (!GlobalVariables.cameraBrakesInitiated) {
          GlobalVariables.cameraSpeed +=
            GlobalVariables.cameraAutopilotAcceleration * deltaPerFrame;
          GlobalVariables.cameraSpeed = Math.min(
            GlobalVariables.maxCameraSpeed,
            GlobalVariables.cameraSpeed
          );
        } else {
          GlobalVariables.cameraSpeed -=
            GlobalVariables.cameraAutopilotAcceleration * deltaPerFrame;
          GlobalVariables.cameraSpeed = Math.max(
            0,
            GlobalVariables.cameraSpeed
          );
        }
        Events.moveInDirecionOfCamera(
          GlobalVariables.cameraSpeed * deltaPerFrame
        );
      } else {
        if (Events.isUpArrowPressed) {
          if (!GlobalVariables.cameraBrakesInitiated) {
            GlobalVariables.cameraSpeed +=
              GlobalVariables.cameraKeypressAcceleration * deltaPerFrame;
            GlobalVariables.cameraSpeed = Math.min(
              GlobalVariables.maxCameraSpeed,
              GlobalVariables.cameraSpeed
            );
          } else {
            GlobalVariables.cameraSpeed -=
              GlobalVariables.cameraKeypressAcceleration * deltaPerFrame;
            GlobalVariables.cameraSpeed = Math.max(
              0,
              GlobalVariables.cameraSpeed
            );
          }
          Events.moveInDirecionOfCamera(
            GlobalVariables.cameraSpeed * deltaPerFrame
          );
        } else if (Events.isDownArrowPressed) {
          if (!GlobalVariables.cameraBrakesInitiated) {
            GlobalVariables.cameraSpeed -=
              GlobalVariables.cameraKeypressAcceleration * deltaPerFrame;
            GlobalVariables.cameraSpeed = Math.max(
              -GlobalVariables.maxCameraSpeed,
              GlobalVariables.cameraSpeed
            );
          } else {
            GlobalVariables.cameraSpeed +=
              GlobalVariables.cameraKeypressAcceleration * deltaPerFrame;
            GlobalVariables.cameraSpeed = Math.min(
              0,
              GlobalVariables.cameraSpeed
            );
          }
          Events.moveInDirecionOfCamera(
            GlobalVariables.cameraSpeed * deltaPerFrame
          );
        }
      }
      gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT);
      gl.bindVertexArray(GlobalVariables.verticesVao);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      GlobalVariables.animationFrameNumber = requestAnimationFrame(animate);
    };

    animate();
  }

  static pause() {
    if (GlobalVariables.animationFrameNumber !== -1) {
      cancelAnimationFrame(GlobalVariables.animationFrameNumber);
      GlobalVariables.animationFrameNumber = -1;
    }
  }
  static getCanvasBlob = async (): Promise<Blob | null> => {
    const canvas = GlobalVariables.canvas as HTMLCanvasElement;
    if (!canvas) return null;

    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob);
      }, "image/png");
    });
  };

  static downloadCanvasImage = async () => {
    const blob = await Engine.getCanvasBlob();

    if (!blob) return;

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "canvas-image.png";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };
}
export default Engine;
