// ─────────────────────────────────────────────────────────────────────────────
// INHERITANCE & PROTOTYPE CHAINING IN JAVASCRIPT
// ─────────────────────────────────────────────────────────────────────────────

// JavaScript inheritance is PROTOTYPE-BASED, not class-based.
// Every object has an internal [[Prototype]] link that points to another
// object (or null). When you look up a property, JS walks this chain until
// it finds it — or reaches null.
//
// ES6 `class` syntax is syntactic sugar over the same prototype machinery.


// ═══════════════════════════════════════════════════════════════════════════════
// 1. THE PROTOTYPE CHAIN — bare objects
// ═══════════════════════════════════════════════════════════════════════════════

const animal = {
  breathe() {
    console.log(`${this.name} breathes`);
  },
};

const dog = {
  name: "Rex",
  bark() {
    console.log(`${this.name} barks`);
  },
};

// Set animal as dog's prototype:
Object.setPrototypeOf(dog, animal);

dog.bark();    // → "Rex barks"    (found on dog itself)
dog.breathe(); // → "Rex breathes" (not on dog — found on animal via the chain)

// The lookup path for dog.breathe:
//   dog → has bark, name — no breathe
//   animal → has breathe ✓ — stop here

console.log(Object.getPrototypeOf(dog) === animal); // → true

// Properties on the object itself shadow the prototype:
dog.breathe = function () {
  console.log(`${this.name} pants`);
};
dog.breathe(); // → "Rex pants"  (own property shadows animal.breathe)
delete dog.breathe;
dog.breathe(); // → "Rex breathes" (shadow removed — prototype visible again)


// ═══════════════════════════════════════════════════════════════════════════════
// 2. CONSTRUCTOR FUNCTIONS — the pre-ES6 way
// ═══════════════════════════════════════════════════════════════════════════════

// Any function called with `new` acts as a constructor. `new` does four things:
//   1. Creates a fresh empty object.
//   2. Sets its [[Prototype]] to Constructor.prototype.
//   3. Runs the constructor with `this` = that new object.
//   4. Returns the object (unless the constructor explicitly returns another object).

function Animal(name, sound) {
  this.name  = name;   // own property on each instance
  this.sound = sound;
}

// Methods go on the shared prototype — NOT inside the constructor.
// This way all instances share ONE copy instead of each carrying their own.
Animal.prototype.speak = function () {
  console.log(`${this.name} says ${this.sound}`);
};

Animal.prototype.toString = function () {
  return `[Animal: ${this.name}]`;
};

const cat = new Animal("Whiskers", "meow");
const cow = new Animal("Bessie", "moo");

cat.speak(); // → "Whiskers says meow"
cow.speak(); // → "Bessie says moo"

// Both instances share the same speak function (not copies):
console.log(cat.speak === cow.speak); // → true

// ── Prototype chain for `cat` ─────────────────────────────────────────────
//   cat  ──[[Prototype]]──▶  Animal.prototype  ──[[Prototype]]──▶  Object.prototype  ──▶  null

console.log(cat instanceof Animal);         // → true
console.log(Object.getPrototypeOf(cat) === Animal.prototype); // → true


// ── Inheriting from Animal with constructor functions ─────────────────────

function Dog(name) {
  Animal.call(this, name, "woof"); // call parent constructor to set own props
}

// Wire up the prototype chain:  Dog.prototype → Animal.prototype
Dog.prototype = Object.create(Animal.prototype);
Dog.prototype.constructor = Dog; // restore the constructor reference

// Add Dog-specific methods:
Dog.prototype.fetch = function () {
  console.log(`${this.name} fetches the ball!`);
};

const rex = new Dog("Rex");
rex.speak(); // → "Rex says woof"   (inherited from Animal.prototype)
rex.fetch(); // → "Rex fetches the ball!"

// Prototype chain for `rex`:
//   rex  →  Dog.prototype  →  Animal.prototype  →  Object.prototype  →  null

console.log(rex instanceof Dog);    // → true
console.log(rex instanceof Animal); // → true  (chain includes Animal.prototype)


// ═══════════════════════════════════════════════════════════════════════════════
// 3. ES6 CLASS SYNTAX — same prototype machinery, cleaner surface
// ═══════════════════════════════════════════════════════════════════════════════

// `class` is syntactic sugar. Under the hood it:
//   • Creates a constructor function.
//   • Puts methods on its .prototype.
//   • Sets up the [[Prototype]] chain via `extends`.

class Vehicle {
  constructor(make, speed) {
    this.make  = make;   // own property
    this.speed = speed;  // own property
  }

  describe() {
    return `${this.make} going ${this.speed} km/h`;
  }

  accelerate(amount) {
    this.speed += amount;
    console.log(`${this.make} accelerated to ${this.speed} km/h`);
  }
}

class Car extends Vehicle {
  constructor(make, speed, doors) {
    super(make, speed); // must call super() before using `this`
    this.doors = doors; // Car-specific own property
  }

  // Override the parent method:
  describe() {
    return `${super.describe()} with ${this.doors} doors`;
  }

  honk() {
    console.log(`${this.make}: beep beep!`);
  }
}

class ElectricCar extends Car {
  constructor(make, speed, doors, range) {
    super(make, speed, doors);
    this.range = range;
  }

  describe() {
    return `${super.describe()}, range ${this.range} km`;
  }
}

const vehicle = new Vehicle("Bike", 20);
const car     = new Car("Toyota", 100, 4);
const tesla   = new ElectricCar("Tesla", 120, 4, 500);

console.log(vehicle.describe()); // → "Bike going 20 km/h"
console.log(car.describe());     // → "Toyota going 100 km/h with 4 doors"
console.log(tesla.describe());   // → "Tesla going 120 km/h with 4 doors, range 500 km"

car.accelerate(20); // → "Toyota accelerated to 120 km/h"
car.honk();         // → "Toyota: beep beep!"

// instanceof checks walk the prototype chain:
console.log(tesla instanceof ElectricCar); // → true
console.log(tesla instanceof Car);         // → true
console.log(tesla instanceof Vehicle);     // → true

// Prototype chain for `tesla`:
//   tesla  →  ElectricCar.prototype  →  Car.prototype  →  Vehicle.prototype  →  Object.prototype  →  null


// ═══════════════════════════════════════════════════════════════════════════════
// 4. STATIC METHODS AND PROPERTIES
// ═══════════════════════════════════════════════════════════════════════════════

// Static members live on the CLASS (constructor function) itself, not on
// instances or the prototype. They are not inherited by instances.

class MathUtils {
  static PI = 3.14159;

  static circleArea(r) {
    return MathUtils.PI * r * r;
  }

  static add(a, b) {
    return a + b;
  }
}

console.log(MathUtils.PI);             // → 3.14159
console.log(MathUtils.circleArea(5));  // → 78.53975
// new MathUtils().circleArea(5)       // → TypeError — not on prototype


// ═══════════════════════════════════════════════════════════════════════════════
// 5. Object.create — the most direct way to set a prototype
// ═══════════════════════════════════════════════════════════════════════════════

const proto = {
  greet() {
    console.log(`Hi, I am ${this.name}`);
  },
};

// Create an object whose [[Prototype]] IS proto:
const obj = Object.create(proto);
obj.name = "Alice";
obj.greet(); // → "Hi, I am Alice"

// Object.create(null) — an object with NO prototype at all:
const bare = Object.create(null);
bare.key = "value";
// bare.toString() // → TypeError — no Object.prototype in the chain


// ═══════════════════════════════════════════════════════════════════════════════
// 6. CHECKING THE CHAIN
// ═══════════════════════════════════════════════════════════════════════════════

console.log(tesla.hasOwnProperty("make"));   // → true  (set in Vehicle constructor)
console.log(tesla.hasOwnProperty("describe")); // → false (on the prototype)

// Walk the chain manually:
let proto2 = Object.getPrototypeOf(tesla);
while (proto2 !== null) {
  console.log(proto2.constructor.name); // ElectricCar → Car → Vehicle → Object
  proto2 = Object.getPrototypeOf(proto2);
}


// ═══════════════════════════════════════════════════════════════════════════════
// SUMMARY
// ═══════════════════════════════════════════════════════════════════════════════
//
//  Every object has a [[Prototype]] link → forms the "prototype chain".
//  Property lookup walks the chain until the property is found or null is hit.
//  Own properties shadow prototype properties of the same name.
//
//  Three ways to set up inheritance:
//
//  1. Object.setPrototypeOf / Object.create     — bare object delegation
//  2. Constructor functions + .prototype        — pre-ES6 style
//  3. class / extends / super                  — ES6 syntax (same machinery)
//
//  Key rules:
//  • Put instance-specific data in the constructor (own properties).
//  • Put shared methods on the prototype — one copy for all instances.
//  • `super()` must be called in a subclass constructor before `this`.
//  • `instanceof` walks the prototype chain.
//  • `hasOwnProperty` checks ONLY the object itself, not the chain.
//  • `static` members belong to the class, not instances or prototypes.
