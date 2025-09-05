const fs = require("fs");

// Try to read from file argument OR stdin
let input;

if (process.argv[2]) {
  // If filename is given as argument
  input = fs.readFileSync(process.argv[2], "utf-8");
} else {
  // Else read from stdin
  input = fs.readFileSync(0, "utf-8");
}

const data = JSON.parse(input);

const n = data.keys.n;
const k = data.keys.k;

// Convert base string to decimal
function baseToDecimal(value, base) {
  return parseInt(value, base);
}

// Build shares
let shares = [];
for (const key of Object.keys(data)) {
  if (key === "keys") continue;
  const x = parseInt(key);
  const base = parseInt(data[key].base);
  const valueStr = data[key].value;
  const y = baseToDecimal(valueStr, base);
  shares.push([x, y]);
}

// Lagrange interpolation at x=0
function lagrangeInterpolation(subset, k) {
  let secret = 0;
  for (let i = 0; i < k; i++) {
    let [xi, yi] = subset[i];
    let li = 1;
    for (let j = 0; j < k; j++) {
      if (i !== j) {
        let [xj] = subset[j];
        li *= (0 - xj) / (xi - xj);
      }
    }
    secret += yi * li;
  }
  return Math.round(secret);
}

// Evaluate polynomial at given x
function evaluatePolynomial(subset, k, x) {
  let result = 0;
  for (let i = 0; i < k; i++) {
    let [xi, yi] = subset[i];
    let li = 1;
    for (let j = 0; j < k; j++) {
      if (i !== j) {
        let [xj] = subset[j];
        li *= (x - xj) / (xi - xj);
      }
    }
    result += yi * li;
  }
  return Math.round(result);
}

// Use first k shares
const subset = shares.slice(0, k);
const secret = lagrangeInterpolation(subset, k);

// Find wrong shares
let wrong = [];
for (const [x, y] of shares) {
  let expected = evaluatePolynomial(subset, k, x);
  if (expected !== y) wrong.push(x);
}

// Output
console.log("Secret:", secret);
console.log("Wrong shares:", wrong.length ? wrong : "[]");
