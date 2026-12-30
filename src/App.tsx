import { Route, Routes } from "react-router-dom";
import { FallbackRedirect, GuestOnly, RequireAuth } from "./auth/guards.tsx";
import { AdminLayout } from "./layout/AdminLayout.tsx";
import { CitiesPage } from "./pages/CitiesPage.tsx";
import { CityDetailPage } from "./pages/CityDetailPage.tsx";
import { CuisinesPage } from "./pages/CuisinesPage.tsx";
import { DishCategoriesPage } from "./pages/DishCategoriesPage.tsx";
import { InboxPage } from "./pages/InboxPage.tsx";
import { KitchenDetailPage } from "./pages/KitchenDetailPage.tsx";
import { KitchensPage } from "./pages/KitchensPage.tsx";
import { LoginPage } from "./pages/LoginPage.tsx";
import { OrderDetailPage } from "./pages/OrderDetailPage.tsx";
import { OrdersPage } from "./pages/OrdersPage.tsx";
import { OverviewPage } from "./pages/OverviewPage.tsx";
import { PaymentMethodDetailPage } from "./pages/PaymentMethodDetailPage.tsx";
import { PaymentMethodsPage } from "./pages/PaymentMethodsPage.tsx";
import { ReportCategoriesPage } from "./pages/ReportCategoriesPage.tsx";
import { ReportDetailPage } from "./pages/ReportDetailPage.tsx";
import { ReportsPage } from "./pages/ReportsPage.tsx";
import { TopupDetailPage } from "./pages/TopupDetailPage.tsx";
import { TopupsPage } from "./pages/TopupsPage.tsx";
import { UserDetailPage } from "./pages/UserDetailPage.tsx";
import { UsersPage } from "./pages/UsersPage.tsx";

export default function App() {
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<LoginPage />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route element={<AdminLayout />}>
          <Route index element={<OverviewPage />} />
          <Route path="inbox" element={<InboxPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="users/:publicId" element={<UserDetailPage />} />
          <Route path="kitchens" element={<KitchensPage />} />
          <Route path="kitchens/:publicId" element={<KitchenDetailPage />} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="orders/:publicId" element={<OrderDetailPage />} />
          <Route path="dish-categories" element={<DishCategoriesPage />} />
          <Route path="cuisines" element={<CuisinesPage />} />
          <Route path="cities" element={<CitiesPage />} />
          <Route path="cities/:publicId" element={<CityDetailPage />} />
          <Route path="topups" element={<TopupsPage />} />
          <Route path="topups/:publicId" element={<TopupDetailPage />} />
          <Route path="payment-methods" element={<PaymentMethodsPage />} />
          <Route path="payment-methods/:publicId" element={<PaymentMethodDetailPage />} />
          <Route path="reports" element={<ReportsPage />} />
          <Route path="reports/:publicId" element={<ReportDetailPage />} />
          <Route path="report-categories" element={<ReportCategoriesPage />} />
        </Route>
      </Route>
      <Route path="*" element={<FallbackRedirect />} />
    </Routes>
  );
}
