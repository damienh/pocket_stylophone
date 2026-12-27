const SVG_NS = 'http://www.w3.org/2000/svg';

function fill(node, props, children) {
  Object.entries(props).forEach(([name, value]) => {
    if (value === null || value === undefined || value === false) return;
    if (name.startsWith('on')) node.addEventListener(name.slice(2), value);
    else node.setAttribute(name, value === true ? '' : value);
  });
  node.append(...children.flat().filter((child) => child !== null && child !== undefined));
  return node;
}

/** el('button', { class: 'x', onclick: fn }, 'text'). Text is never parsed as HTML. */
export const el = (tag, props = {}, ...children) => fill(document.createElement(tag), props, children);
export const svg = (tag, props = {}, ...children) => fill(document.createElementNS(SVG_NS, tag), props, children);

const STAR = 'M12 1.8l3.1 6.5 7.1.9-5.2 4.9 1.3 7.1L12 17.7l-6.3 3.5L7 14.1 1.8 9.2l7.1-.9z';

export function starRow(count, className = 'stars') {
  return el('span', { class: className, role: 'img', 'aria-label': `${count} out of 3 stars` },
    [1, 2, 3].map((n) => svg('svg', { viewBox: '0 0 24 24', class: n <= count ? 'star on' : 'star' },
      svg('path', { d: STAR }))));
}

/** The pen, drawn with its tip at 0,0 and its body rising to the right. */
export function stylusShape(className = 'stylus') {
  return svg('g', { class: className },
    svg('g', { transform: 'rotate(32)' },
      svg('path', { d: 'M0 0L-7 -26H7Z', class: 'stylus-tip' }),
      svg('path', { d: 'M-7 -26H7L11 -52V-150Q11 -160 0 -160Q-11 -160 -11 -150V-52Z', class: 'stylus-body' }),
      svg('path', { d: 'M-4 -60V-140', class: 'stylus-shine' })));
}
