const isDescriptor = (d) => Array.isArray(d) && d.length === 128 && d.every(Number.isFinite);

// Smaller distance = more alike. Below 0.5 counts as the same person.
const sameFace = (a, b) => Math.hypot(...a.map((v, i) => v - b[i])) < 0.5;

module.exports = { isDescriptor, sameFace };
