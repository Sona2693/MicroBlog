import React from "react";
import { Provider } from "react-redux";
import { store } from "./store";
import Feed from "./features/posts/Feed";
import "./index.css";

function App() {
  return (
    <Provider store={store}>
      <div className="App">
        <main className="container">
          <Feed />
        </main>
      </div>
    </Provider>
  );
}

export default App;
