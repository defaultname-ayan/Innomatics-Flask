// src/components/DarkVeil.js - FIXED FULL SCREEN VERSION
import { useRef, useEffect } from 'react';

export default function DarkVeil({
  hueShift = 0,
  noiseIntensity = 0,
  scanlineIntensity = 0,
  speed = 0.5,
  scanlineFrequency = 0,
  warpAmount = 0,
  resolutionScale = 1
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl');
    if (!gl) {
      console.warn('WebGL not supported, using fallback');
      return;
    }

    // Vertex shader
    const vertexShader = gl.createShader(gl.VERTEX_SHADER);
    gl.shaderSource(vertexShader, `
      attribute vec2 position;
      void main() {
        gl_Position = vec4(position, 0.0, 1.0);
      }
    `);
    gl.compileShader(vertexShader);

    // Fragment shader
    const fragmentShader = gl.createShader(gl.FRAGMENT_SHADER);
    gl.shaderSource(fragmentShader, `
      precision mediump float;
      uniform vec2 uResolution;
      uniform float uTime;
      uniform float uHueShift;
      uniform float uNoise;
      uniform float uScan;
      uniform float uScanFreq;
      uniform float uWarp;

      float rand(vec2 c) {
        return fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453);
      }

      vec3 hueShift(vec3 color, float hue) {
        const vec3 k = vec3(0.57735, 0.57735, 0.57735);
        float cosAngle = cos(hue);
        return vec3(color * cosAngle + cross(k, color) * sin(hue) + k * dot(k, color) * (1.0 - cosAngle));
      }

      void main() {
        vec2 uv = gl_FragCoord.xy / uResolution.xy;
        uv = uv * 2.0 - 1.0;
        uv.y *= -1.0;
        
        // Add warping
        uv += uWarp * vec2(sin(uv.y * 6.283 + uTime * 0.5), cos(uv.x * 6.283 + uTime * 0.5)) * 0.05;
        
        // Create flowing pattern
        float time = uTime * speed;
        vec2 pos = uv * 3.0;
        
        float wave1 = sin(pos.x * 2.0 + time) * sin(pos.y * 2.0 + time * 1.3);
        float wave2 = cos(pos.x * 1.5 - time * 0.8) * cos(pos.y * 1.5 + time * 0.6);
        float wave3 = sin(length(pos) * 2.0 - time * 2.0);
        
        vec3 color1 = vec3(0.2, 0.3, 0.8);  // Blue
        vec3 color2 = vec3(0.6, 0.2, 0.8);  // Purple
        vec3 color3 = vec3(0.1, 0.6, 0.9);  // Cyan
        
        vec3 finalColor = mix(
          mix(color1, color2, wave1 * 0.5 + 0.5),
          color3,
          wave2 * wave3 * 0.3 + 0.3
        );
        
        // Apply hue shift
        finalColor = hueShift(finalColor, uHueShift);
        
        // Add scanlines
        float scanline = sin(gl_FragCoord.y * uScanFreq) * 0.5 + 0.5;
        finalColor *= 1.0 - (scanline * scanline) * uScan;
        
        // Add noise
        finalColor += (rand(gl_FragCoord.xy + uTime) - 0.5) * uNoise;
        
        gl_FragColor = vec4(clamp(finalColor, 0.0, 1.0), 0.9);
      }
    `);
    gl.compileShader(fragmentShader);

    // Create program
    const program = gl.createProgram();
    gl.attachShader(program, vertexShader);
    gl.attachShader(program, fragmentShader);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('Shader program failed to link');
      return;
    }

    // Create geometry
    const vertices = new Float32Array([
      -1, -1,
       1, -1,
      -1,  1,
      -1,  1,
       1, -1,
       1,  1
    ]);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);

    const positionLocation = gl.getAttribLocation(program, 'position');
    const resolutionLocation = gl.getUniformLocation(program, 'uResolution');
    const timeLocation = gl.getUniformLocation(program, 'uTime');
    const hueShiftLocation = gl.getUniformLocation(program, 'uHueShift');
    const noiseLocation = gl.getUniformLocation(program, 'uNoise');
    const scanLocation = gl.getUniformLocation(program, 'uScan');
    const scanFreqLocation = gl.getUniformLocation(program, 'uScanFreq');
    const warpLocation = gl.getUniformLocation(program, 'uWarp');

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = w * resolutionScale;
      canvas.height = h * resolutionScale;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(resolutionLocation, canvas.width, canvas.height);
    };

    window.addEventListener('resize', resize);
    resize();

    gl.useProgram(program);
    gl.enableVertexAttribArray(positionLocation);
    gl.vertexAttribPointer(positionLocation, 2, gl.FLOAT, false, 0, 0);

    const startTime = performance.now();
    let animationId;

    const render = () => {
      const currentTime = (performance.now() - startTime) / 1000;
      
      gl.uniform1f(timeLocation, currentTime * speed);
      gl.uniform1f(hueShiftLocation, hueShift);
      gl.uniform1f(noiseLocation, noiseIntensity);
      gl.uniform1f(scanLocation, scanlineIntensity);
      gl.uniform1f(scanFreqLocation, scanlineFrequency);
      gl.uniform1f(warpLocation, warpAmount);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      gl.deleteProgram(program);
      gl.deleteShader(vertexShader);
      gl.deleteShader(fragmentShader);
      gl.deleteBuffer(buffer);
    };
  }, [hueShift, noiseIntensity, scanlineIntensity, speed, scanlineFrequency, warpAmount, resolutionScale]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: -1,
        pointerEvents: 'none'
      }}
    />
  );
}
