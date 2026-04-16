// TypeScript Playground — entry point

// Basic types
const greeting: string = "Hello, TypeScript!";
const year: number = 2026;
const isLearning: boolean = true;

console.log(`${greeting} It's ${year} and learning is ${isLearning}.`);

// Function with typed parameters and return type
function add(a: number, b: number): number {
  return a + b;
}

console.log("1 + 2 =", add(1, 2));

var x = 1;
x = { manele: true };

// Interface
interface User {
  name: string;
  age: number;
  email?: string; // optional property
}

const user: User = {
  name: "Ionut",
  age: 25,
};

console.log("User:", user);
