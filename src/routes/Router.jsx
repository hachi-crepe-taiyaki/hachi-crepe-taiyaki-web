import { createBrowserRouter } from "react-router-dom";
import NotFound from "../pages/404NotFound";
import Index from "../pages/Index";
import Login from "../pages/Login";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <Index />
  },
  {
    path: "/login",
    element: <Login />
  },
  {
    path: "*",
    element: <NotFound />
  }
])