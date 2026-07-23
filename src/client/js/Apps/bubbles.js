export function initBubbles() {
  const container = document.querySelector(".background-bubbles");
  if (!container) return;

  const bubbleCount = 30;

  for (let i = 0; i < bubbleCount; i++) {
    const bubble = document.createElement("div");
    bubble.classList.add("bubble");

    // Случайные размеры (от 20px до 120px)
    const size = Math.random() * 100 + 20;
    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;

    // Случайная позиция по горизонтали
    const xPos = Math.random() * 100;
    bubble.style.left = `${xPos}%`;

    // Случайная длительность полета (чтобы летели не синхронно)
    const duration = Math.random() * 3 + 5; // от 5 до 10 секунд
    bubble.style.animationDuration = `${duration}s`;

    // Небольшая задержка старта
    const delay = Math.random() * 0.1;
    bubble.style.animationDelay = `${delay}s`;

    container.appendChild(bubble);
  }
}
