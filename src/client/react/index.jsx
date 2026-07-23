import React, { useState } from "react";
import ReactDOM from "react-dom/client";

const App = () => {
  const [count, setCount] = useState(0);

  return (
    <div className="component">
      <h1 className="component__title">React работает!</h1>
      <p className="component__text">Это SPA-приложение внутри твоего универсального шаблона.</p>
      <button className="component__button" onClick={() => setCount((num) => num + 1)}>Нажми меня</button>
      <p className="component__text">{count}</p>
    </div>
  );
};

const root = ReactDOM.createRoot(document.getElementById("root"));
root.render(<App />);
