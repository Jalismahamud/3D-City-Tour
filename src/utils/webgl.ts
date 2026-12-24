/**
 * Safely detects WebGL2 support required by Google Photorealistic 3D Maps.
 * Returns false in headless CPU environments or browsers without WebGL2 so the
 * app can gracefully render its atmospheric photographic panorama fallback.
 */
export function detectWebGL2Support(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false });
    if (!gl) return false;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    if (ext) {
      const renderer = String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) ?? '');
      // SwiftShader in headless verification lacks reliable Photorealistic 3D Tiles rendering
      if (/swiftshader|llvmpipe|software/i.test(renderer)) {
        return false;
      }
    }
    return true;
  } catch {
    return false;
  }
}
