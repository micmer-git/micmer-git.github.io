export function worldShell() {
  return `
    <div class="world-top">
      <div class="world-brand">micmer<span>.</span> <em>×</em> Neural</div>
      <button type="button" class="world-lake-back" data-lake-back aria-label="Back to lake"><span aria-hidden="true">←</span><span class="world-back-label">Back to lake</span></button>
      <div class="world-actions">
        <button type="button" data-calibrate aria-label="Viewer setup" aria-controls="world-calibration" aria-expanded="false" title="Viewer setup">
          <span class="world-setup-icon" aria-hidden="true"><i></i><i></i></span><span class="world-action-label">Viewer setup</span>
        </button>
        <button type="button" data-headset aria-label="Enter phone viewer" title="Enter phone viewer">
          <span class="world-viewer-icon" aria-hidden="true"></span><span class="world-action-label">Phone viewer</span><span class="world-action-short" aria-hidden="true">Viewer</span>
        </button>
        <button type="button" data-xr hidden>Enter VR</button>
        <button type="button" data-leave aria-label="Page view" title="Return to the portfolio">
          <span class="world-page-icon" aria-hidden="true"></span><span class="world-action-label">Page view</span>
        </button>
      </div>
    </div>
    <div class="world-heading">
      <p class="world-location">Lausanne, Switzerland</p>
      <h2 lang="fr">Lac <em>Léman</em></h2>
      <p class="world-subtitle">Select a bubble to fly ashore.</p>
    </div>
    <span class="world-aim" aria-hidden="true"></span>
    <p class="world-journey" data-travel-label role="status" aria-live="polite"></p>
    <div class="world-bottom">
      <p class="world-help"><span class="world-pan-icon" aria-hidden="true">↔</span> Drag to look around</p>
      <nav class="world-dock" aria-label="World chapters"></nav>
    </div>
    <p class="world-status" role="status" aria-live="polite"></p>
    <nav class="exhibit-tools" aria-label="Exhibit options" hidden>
      <span data-exhibit-aim aria-hidden="true"></span>
      <button type="button" data-exhibit-guide aria-controls="exhibit-guide" aria-expanded="false">Exhibit guide</button>
      <button type="button" data-exhibit-read>Full chapter ↗</button>
    </nav>
    <article id="exhibit-guide" class="world-mini" aria-label="Exhibit guide" hidden>
      <header>
        <p data-place-name></p>
        <button type="button" data-guide-close aria-label="Close exhibit guide" title="Close exhibit guide"><span aria-hidden="true">×</span></button>
      </header>
      <div class="world-mini-body" tabindex="0" role="region" aria-label="Chapter details">
        <p class="world-mini-label" data-mini-label></p>
        <h3></h3>
        <img alt="" hidden>
        <p class="mini-copy"></p>
        <p class="mini-source"></p>
        <div data-exhibit-actions role="group" aria-label="Operate exhibit"></div>
      </div>
      <footer>
        <div class="world-pager">
          <button type="button" data-prev aria-label="Previous card" title="Previous card">‹</button>
          <output aria-label="Card number"></output>
          <button type="button" data-next aria-label="Next card" title="Next card">›</button>
        </div>
        <button type="button" class="mini-read" data-read-chapter title="Return to the full chapter in Page view">Full chapter <span aria-hidden="true">↗</span></button>
      </footer>
    </article>
    <div id="world-calibration" class="world-calibration" role="region" aria-label="Viewer setup" hidden>
      <header><h3>Viewer setup</h3><button type="button" data-calibration-close aria-label="Close viewer setup" title="Close viewer setup">×</button></header>
      <div class="world-calibration-body">
        <div class="world-nudge-control">
          <button type="button" data-nudge aria-pressed="false" aria-describedby="world-nudge-note">Phone nudges</button>
          <p id="world-nudge-note" data-nudge-note role="status">A side nudge selects the target. A back nudge returns you to the lake.</p>
        </div>
        <label><span>Field of view</span><output data-fov-out>75°</output><input data-fov type="range" min="55" max="95" value="75"></label>
        <label><span>Eye spacing</span><output data-ipd-out>64 mm</output><input data-ipd type="range" min="55" max="75" value="64"></label>
        <label><span>Lens correction</span><output data-lens-out>18%</output><input data-lens type="range" min="0" max="45" value="18"></label>
        <p>Adjust these for your phone viewer. In headset mode, hold your gaze to select. Look down for Back, Centre and Exit.</p>
      </div>
    </div>
    <div class="world-rotate">Rotate your phone to landscape.<br><small>Then place it in the viewer.</small></div>
    <p class="world-sr">Choose a chapter to visit its exhibit. Aim and select the objects, or open Exhibit guide for keyboard controls. Escape returns to the lake, then to the portfolio. Use the arrow keys to look around. In a headset, hold the centre dot over a control to select it.</p>`;
}
