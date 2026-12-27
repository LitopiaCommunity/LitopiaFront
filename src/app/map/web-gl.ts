let answer: boolean | undefined;

/** Whether this browser can draw a map. Asked before the engine is downloaded, and only once. */
export function hasWebGl(): boolean {
  answer ??= canDraw();
  return answer;
}

function canDraw(): boolean {
  try {
    const context = document.createElement('canvas').getContext('webgl2');
    // A page only has a few contexts: this one is given back at once
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    return !!context;
  } catch {
    return false;
  }
}
