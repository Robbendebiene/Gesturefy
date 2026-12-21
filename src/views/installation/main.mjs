import MouseGestureController from "/core/controllers/mouse-gesture-controller.mjs";

import MouseGestureView from "/core/views/mouse-gesture-view/mouse-gesture-view.mjs";

import PatternConstructor from "/core/models/pattern-constructor.mjs";

import SettingsManager from "/core/services/settings-manager.mjs";

const Settings = new SettingsManager();
      Settings.addEventListener("change", handleSettingsChange);
      Settings.loaded.then(handleSettingsChange);

// Pattern constructor for analyzing gesture direction
const patternConstructor = new PatternConstructor(0.12, 10);

MouseGestureController.addEventListener('start', (event, events) => {
  patternConstructor.addPoint(event.clientX, event.clientY);
  MouseGestureView.initialize(event.clientX, event.clientY);
});

MouseGestureController.addEventListener('update', (event, events) => {
  patternConstructor.addPoint(event.clientX, event.clientY);
  const isDownward = matches(patternConstructor);
  const message = isDownward
    ? browser.i18n.getMessage('commandLabelScrollBottom')
    : browser.i18n.getMessage('welcomePageWrongMouseMovement');

  MouseGestureView.updateGestureTrace([{ x: event.clientX, y: event.clientY }]);
  MouseGestureView.updateGestureCommand(message);
});

MouseGestureController.addEventListener('abort', () => {
  // clear pattern so it doesn't accumulate across gestures
  patternConstructor.clear();
  MouseGestureView.terminate();
});

MouseGestureController.addEventListener('end', (event, events) => {
  patternConstructor.addPoint(event.clientX, event.clientY);
  const isDownward = matches(patternConstructor);
  if (isDownward) {
    window.scroll({
      top: document.body.scrollHeight,
      behavior: 'smooth'
    });
  }
  // clear pattern so it doesn't accumulate across gestures
  patternConstructor.clear();
  MouseGestureView.terminate();
});

MouseGestureController.enable();

// Determine whether the overall gesture movement was downward
function matches(patternConstructor) {
  const pattern = patternConstructor.getPattern();
  return pattern.every(([x, y]) => Math.abs(x) <= 100 && y > 0);
}

function handleSettingsChange() {
  // apply style settings
  MouseGestureView.gestureTraceLineColor = Settings.get("Gesture.Trace.Style.strokeStyle");
  MouseGestureView.gestureTraceLineWidth = Settings.get("Gesture.Trace.Style.lineWidth");
  MouseGestureView.gestureTraceLineGrowth = Settings.get("Gesture.Trace.Style.lineGrowth");
  MouseGestureView.gestureCommandFontSize = Settings.get("Gesture.Command.Style.fontSize");
  MouseGestureView.gestureCommandFontColor = Settings.get("Gesture.Command.Style.fontColor");
  MouseGestureView.gestureCommandBackgroundColor = Settings.get("Gesture.Command.Style.backgroundColor");
  MouseGestureView.gestureCommandHorizontalPosition = Settings.get("Gesture.Command.Style.horizontalPosition");
  MouseGestureView.gestureCommandVerticalPosition = Settings.get("Gesture.Command.Style.verticalPosition");
}
