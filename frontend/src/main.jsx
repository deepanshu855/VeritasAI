import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./features/shared/styles/toast.css";
import App from "./app/App.jsx";
import { Provider } from "react-redux";
import { store } from "./app/app.store.js";
import { ToastContainer, cssTransition } from "react-toastify";

const vtoastTransition = cssTransition({
  enter: "vtoast-enter",
  exit: "vtoast-exit",
  collapseDuration: 200,
});

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <App />
    <ToastContainer
      position="top-right"
      limit={3}
      autoClose={5000}
      pauseOnHover
      pauseOnFocusLoss={false}
      theme="dark"
      role="status"
      transition={vtoastTransition}
      className="vtoast-container"
      toastClassName={({ type, defaultClassName }) =>
        `${defaultClassName} vtoast-box vtoast-box--${type || "default"}`
      }
      progressClassName={({ type, defaultClassName }) =>
        `${defaultClassName} vtoast-progress vtoast-progress--${type || "default"}`
      }
    />
  </Provider>,
);
