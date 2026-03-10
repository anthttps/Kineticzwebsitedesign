import { createBrowserRouter } from "react-router";
import { LandingPage } from "./components/LandingPage";
import { Dashboard } from "./components/Dashboard";
import { AboutPage } from "./components/AboutPage";
import { ContactPage } from "./components/ContactPage";
import { SignUp } from "./components/SignUp";
import { SignIn } from "./components/SignIn";
import { ClientManagement } from "./components/ClientManagement";
import { ClientPerformance } from "./components/ClientPerformance";
import { CardiacPerformance } from "./components/CardiacPerformance";
import { MultiSportEndurance } from "./components/MultiSportEndurance";
import { BodybuildingAnalytics } from "./components/BodybuildingAnalytics";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: LandingPage,
  },
  {
    path: "/signup",
    Component: SignUp,
  },
  {
    path: "/signin",
    Component: SignIn,
  },
  {
    path: "/dashboard",
    Component: Dashboard,
  },
  {
    path: "/cardiac",
    Component: CardiacPerformance,
  },
  {
    path: "/multi-sport",
    Component: MultiSportEndurance,
  },
  {
    path: "/bodybuilding",
    Component: BodybuildingAnalytics,
  },
  {
    path: "/clients",
    Component: ClientManagement,
  },
  {
    path: "/client-performance/:clientId",
    Component: ClientPerformance,
  },
  {
    path: "/about",
    Component: AboutPage,
  },
  {
    path: "/contact",
    Component: ContactPage,
  },
]);
