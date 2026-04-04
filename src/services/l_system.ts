/**
 * L-System (Lindenmayer System) - string rewriting for fractal generation
 * Supports turtle graphics interpretation
 */

export interface TurtleState {
  x: number;
  y: number;
  angle: number; // degrees
}

/**
 * Expand an L-system axiom by applying production rules n times
 * @param axiom - starting string
 * @param rules - map from symbol to replacement string
 * @param iterations - number of expansion steps
 */
export function lSystemExpand(
  axiom: string,
  rules: Record<string, string>,
  iterations: number
): string {
  let current = axiom;
  for (let i = 0; i < iterations; i++) {
    let next = "";
    for (const ch of current) {
      next += rules[ch] ?? ch;
    }
    current = next;
  }
  return current;
}

/**
 * Interpret an L-system string as turtle graphics commands
 * F/G = move forward, + = turn left, - = turn right
 * [ = push state, ] = pop state
 * Returns array of (x,y) waypoints
 */
export function lSystemToTurtle(
  commands: string,
  turnAngle: number,
  stepSize = 1
): TurtleState[] {
  const points: TurtleState[] = [];
  let x = 0, y = 0, angle = 90; // start facing up
  const stack: TurtleState[] = [];

  points.push({ x, y, angle });

  const toRad = (deg: number) => (deg * Math.PI) / 180;

  for (const cmd of commands) {
    if (cmd === "F" || cmd === "G") {
      x += stepSize * Math.cos(toRad(angle));
      y += stepSize * Math.sin(toRad(angle));
      points.push({ x, y, angle });
    } else if (cmd === "+") {
      angle -= turnAngle;
    } else if (cmd === "-") {
      angle += turnAngle;
    } else if (cmd === "[") {
      stack.push({ x, y, angle });
    } else if (cmd === "]") {
      const state = stack.pop();
      if (state) { x = state.x; y = state.y; angle = state.angle; }
    }
  }
  return points;
}
