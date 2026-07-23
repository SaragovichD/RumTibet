import { initBubbles } from "./Apps/bubbles";

console.log("✅JS Работает");
console.log("✅JS Работает");


function App() {
  initBubbles();
}

document.addEventListener("DOMContentLoaded", () => {
  App();
  const root = document.getElementById("root");
  if (!root) return;

  root.innerHTML = `
    <h1>Шаблон работает!</h1>
    <p>Никакого React, только понятный JS.</p>
  `;
});
