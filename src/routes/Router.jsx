import { createBrowserRouter } from "react-router-dom";
import Index from "../pages/Index/Index";
import Login from "../pages/Login/Login";
import NotFound from "../pages/NotFound/NotFound";

/**
* Rotas da aplicação
*/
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