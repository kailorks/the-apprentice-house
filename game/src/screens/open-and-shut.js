// Puts one screen up over the house, or takes it down.
const screen = document.getElementById('screen');

export function open(html, dark = false) {
  screen.innerHTML = html;
  screen.className = `open${dark ? ' dark' : ''}`;
  return screen;
}

export function shut() {
  screen.innerHTML = '';
  screen.className = '';
}

export function menu(items) {
  const m = document.createElement('div');
  m.className = 'menu';
  items.forEach(([name, note, does], i) => {
    const b = document.createElement('button');
    b.innerHTML = `${name}${note ? ` <small>${note}</small>` : ''}`;
    if (!i) b.className = 'go';
    b.onclick = does;
    m.append(b);
  });
  return m;
}
