const islands = {
  A: [36, 128], B: [122, 45], C: [182, 166], D: [242, 45], E: [328, 128],
};
const bridges = ['AB', 'AC', 'BC', 'BD', 'CD', 'CE', 'DE'];
const marked = new Set();

function svgElement(name, attributes) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', name);
  for (const [attribute, value] of Object.entries(attributes)) element.setAttribute(attribute, value);
  return element;
}

export function renderBridge(container) {
  const map = document.createElement('div');
  map.className = 'map-canvas';
  const svg = svgElement('svg', {
    viewBox: '0 0 364 202', class: 'island-map', role: 'group',
    'aria-label': 'Five islands. Start at B. Bridges connect ' + bridges.map(pair => pair.split('').join(' to ')).join(', ') + '.',
  });
  const controls = document.createElement('div');
  controls.className = 'map-controls';
  const count = document.createElement('span');
  count.setAttribute('role', 'status');
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.className = 'map-reset';
  reset.textContent = 'Reset';

  const edges = bridges.map(pair => {
    const [a, b] = pair;
    const [x1, y1] = islands[a];
    const [x2, y2] = islands[b];
    const coordinates = { x1, y1, x2, y2 };
    const button = svgElement('g', {
      role: 'button', tabindex: '0', 'aria-label': 'Bridge ' + a + ' to ' + b,
      class: 'bridge', 'data-link': pair,
    });
    const visible = svgElement('line', { ...coordinates, 'stroke-linecap': 'round' });
    // A wide transparent stroke makes even the diagonal edges easy to select.
    const target = svgElement('line', { ...coordinates, stroke: 'transparent', 'stroke-width': 32 });
    button.append(visible, target);
    function toggle() {
      if (marked.has(pair)) marked.delete(pair);
      else marked.add(pair);
      draw();
    }
    button.addEventListener('click', toggle);
    button.addEventListener('keydown', event => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggle();
      }
    });
    svg.append(button);
    return { pair, button, visible };
  });
  // Labels sit over the edges so each line meets its node cleanly.
  const labels = svgElement('g', {
    'aria-hidden': 'true', 'pointer-events': 'none', 'text-anchor': 'middle',
    'font-family': 'system-ui, sans-serif', 'font-weight': 600,
  });
  for (const [island, [x, y]] of Object.entries(islands)) {
    const start = island === 'B';
    labels.append(svgElement('circle', {
      cx: x, cy: y, r: 17, fill: start ? 'var(--ink, #212526)' : 'white',
      stroke: 'var(--ink, #212526)', 'stroke-width': 1.5,
    }));
    const label = svgElement('text', { x, y: y + 5.5, 'font-size': 16, fill: start ? 'white' : 'var(--ink, #212526)' });
    label.textContent = island;
    labels.append(label);
    if (start) {
      const startLabel = svgElement('text', { x, y: y - 25, 'font-size': 13, fill: 'var(--soft, #555b60)' });
      startLabel.textContent = 'Start';
      labels.append(startLabel);
    }
  }
  function draw() {
    for (const { pair, button, visible } of edges) {
      const selected = marked.has(pair);
      visible.setAttribute('stroke', selected ? 'var(--accent, #186957)' : '#868c92');
      visible.setAttribute('stroke-width', selected ? '4' : '2');
      visible.setAttribute('stroke-dasharray', selected ? '7 5' : 'none');
      button.setAttribute('aria-pressed', String(selected));
    }
    count.textContent = marked.size + ' of ' + bridges.length + ' marked';
    reset.disabled = marked.size === 0;
  }
  reset.addEventListener('click', () => { marked.clear(); draw(); });
  svg.append(labels);
  map.append(svg);
  controls.append(count, reset);
  container.append(map, controls);
  draw();
  return { title: 'Bridge map', caption: 'Select a bridge to mark a crossing. Select it again to undo.' };
}
