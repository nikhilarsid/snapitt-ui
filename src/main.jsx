import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import App from "./App";
import { AuthProvider } from "./context/AuthContext";
import { NotificationProvider } from "./context/NotificationContext";
import { FeedCacheProvider } from "./context/FeedCacheContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <BrowserRouter>
    <AuthProvider>
      <NotificationProvider>
        <FeedCacheProvider>
          <App />
          <Toaster
            position="top-center"
            toastOptions={{
              duration: 3000,
              style: {
                background: "#333",
                color: "#fff",
                borderRadius: 10,
                fontSize: 14,
                fontWeight: 500,
              },
              success: { iconTheme: { primary: "#ae1536", secondary: "#fff" } },
              error: { iconTheme: { primary: "#e74c3c", secondary: "#fff" } },
            }}
          />
        </FeedCacheProvider>
      </NotificationProvider>
    </AuthProvider>
  </BrowserRouter>,
);
