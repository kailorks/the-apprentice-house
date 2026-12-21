import { open } from './open-and-shut.js';

export function theRules(back) {
  const page = open(`<div class="page"><button class="back">Back</button><h2>How the thread works</h2><p>Find every name tape, then come out of the front door. Two ways of looking: from above, or through Ida's eyes with <kbd>V</kbd>.</p><div class="rules">
    <p><b>She walks only on your thread</b>It is tied to the front door and pays out from your hand. She takes up the far end and comes along it, round every corner you went round.</p>
    <p><b>Step over your own line to sew her in</b>Go through another door, come round behind her and cross the thread. The loop drops off with her inside. It costs every metre of the loop.</p>
    <p><b>She is blind; the thread tells her</b>Walk and she follows, run and she runs. Stand still and she slows to feeling her way, until she learns that too.</p>
    <p><b>Space plucks the line</b>A red pulse shows the whole thread and her on it. It also startles her forward.</p>
    <p><b>Q cuts it</b>You lose the thread you laid, and she can walk anywhere until you press Q again to tie on. Off the line she follows your footsteps by ear.</p>
    <p><b>F stands a pin in the floor</b>The thread holds its corner there, so you can make a loop in an open room. She stops to draw it out.</p>
    <p><b>Hold the mouse to burn her with the torch</b>She covers her face, the first few times. It costs four times the light.</p>
    <p><b>Every trick wears out</b>Each use is a stitch in what she has learned. Three stitches and it hardly slows her. Change what you do.</p>
    <p><b>WASD</b>walk, <b style="display:inline">Shift</b> run, <b style="display:inline">E</b> search and unpick, <b style="display:inline">T</b> torch, <b style="display:inline">P</b> pause, <b style="display:inline">M</b> sound.</p></div></div>`, true);
  page.querySelector('.back').onclick = back;
}
