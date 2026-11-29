import { lazy } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { AuthGuard } from "@/features/auth/AuthGuard";
import { AppLayout } from "@/layouts/AppLayout";
import { LoginPage } from "@/pages/auth/LoginPage";

// Halaman dimuat saat dibuka, supaya halaman login tetap ringan.
const DashboardPage = lazy(() =>
  import("@/pages/dashboard/DashboardPage").then((m) => ({
    default: m.DashboardPage,
  })),
);
const ContentIdeasPage = lazy(() =>
  import("@/pages/content-ideas/ContentIdeasPage").then((m) => ({
    default: m.ContentIdeasPage,
  })),
);
const PlanningPage = lazy(() =>
  import("@/pages/planning/PlanningPage").then((m) => ({
    default: m.PlanningPage,
  })),
);
const CalendarPage = lazy(() =>
  import("@/pages/calendar/CalendarPage").then((m) => ({
    default: m.CalendarPage,
  })),
);
const PublishedPage = lazy(() =>
  import("@/pages/published/PublishedPage").then((m) => ({
    default: m.PublishedPage,
  })),
);
const AnalyticsPage = lazy(() =>
  import("@/pages/analytics/AnalyticsPage").then((m) => ({
    default: m.AnalyticsPage,
  })),
);
const InsightsPage = lazy(() =>
  import("@/pages/ai-insights/InsightsPage").then((m) => ({
    default: m.InsightsPage,
  })),
);
const AssistantPage = lazy(() =>
  import("@/pages/marketing-assistant/AssistantPage").then((m) => ({
    default: m.AssistantPage,
  })),
);
const ContentCheckPage = lazy(() =>
  import("@/pages/content-check/ContentCheckPage").then((m) => ({
    default: m.ContentCheckPage,
  })),
);
const ExperimentsPage = lazy(() =>
  import("@/pages/experiments/ExperimentsPage").then((m) => ({
    default: m.ExperimentsPage,
  })),
);
const CompetitorsPage = lazy(() =>
  import("@/pages/competitors/CompetitorsPage").then((m) => ({
    default: m.CompetitorsPage,
  })),
);
const ReportsPage = lazy(() =>
  import("@/pages/reports/ReportsPage").then((m) => ({
    default: m.ReportsPage,
  })),
);
const SettingsPage = lazy(() =>
  import("@/pages/settings/SettingsPage").then((m) => ({
    default: m.SettingsPage,
  })),
);

export const router = createBrowserRouter([
  { path: "/login", element: <LoginPage /> },
  {
    path: "/",
    element: (
      <AuthGuard>
        <AppLayout />
      </AuthGuard>
    ),
    children: [
      { index: true, element: <Navigate to="/beranda" replace /> },
      { path: "beranda", element: <DashboardPage /> },

      { path: "analitik", element: <AnalyticsPage /> },
      { path: "insight", element: <InsightsPage /> },

      { path: "ide", element: <ContentIdeasPage /> },
      { path: "rencana", element: <PlanningPage /> },
      { path: "kalender", element: <CalendarPage /> },
      { path: "dipublikasi", element: <PublishedPage /> },

      { path: "asisten", element: <AssistantPage /> },
      { path: "cek", element: <ContentCheckPage /> },
      { path: "lab", element: <ExperimentsPage /> },
      { path: "kompetitor", element: <CompetitorsPage /> },
      { path: "laporan", element: <ReportsPage /> },
      { path: "pengaturan", element: <SettingsPage /> },

      { path: "*", element: <Navigate to="/beranda" replace /> },
    ],
  },
]);
