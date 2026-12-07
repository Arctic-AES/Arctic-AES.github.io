const categoryKeys = new Map([
  ['Robotics','robotics'], ['Propulsion','propulsion'], ['Avionics','avionics'],
  ['Vibrations','vibrations'], ['Software','software'], ['Aerodynamics','aerodynamics'],
  ['Structures','structures'], ['Thermal','thermal'], ['Mechanisms','mechanisms'],
  ['Fluid Systems','fluid-systems'], ['CFD','cfd']
]);

export function categoryStyle(disciplines = []) {
  const colors = disciplines.map(label => `var(--category-${categoryKeys.get(label) || 'other'})`);
  return colors.length ? { '--category-color': colors[0], '--category-secondary': colors[1] || colors[0] } : {};
}
