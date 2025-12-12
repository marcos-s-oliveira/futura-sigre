import React, { useState, useEffect } from 'react';
import { Routes as RouterRoutes, Route, Navigate } from "react-router-dom";
import { Routes } from "../routes";

// pages
import Presentation from "./Presentation";
import Upgrade from "./Upgrade";
import DashboardOverview from "./dashboard/DashboardOverview";
import Transactions from "./Transactions";
import Settings from "./Settings";
import BootstrapTables from "./tables/BootstrapTables";
import Signin from "./examples/Signin";
import Signup from "./examples/Signup";
import ForgotPassword from "./examples/ForgotPassword";
import ResetPassword from "./examples/ResetPassword";
import Lock from "./examples/Lock";
import NotFoundPage from "./examples/NotFound";
import ServerError from "./examples/ServerError";

// admin pages
import Usuarios from "./admin/Usuarios";
import Tecnicos from "./admin/Tecnicos";
import Clientes from "./admin/Clientes";
import Equipamentos from "./admin/Equipamentos";
import Frota from "./admin/Frota";
import OrdensServico from "./admin/OrdensServico";
import Agenda from "./admin/Agenda";

// comercial pages
import Orcamentos from "./comercial/Orcamentos";
import Fornecedores from "./comercial/Fornecedores";
import Faturas from "./comercial/Faturas";
import ContasPagar from "./comercial/ContasPagar";
import FolhaPagamento from "./comercial/FolhaPagamento";

// documentation pages
import DocsOverview from "./documentation/DocsOverview";
import DocsDownload from "./documentation/DocsDownload";
import DocsQuickStart from "./documentation/DocsQuickStart";
import DocsLicense from "./documentation/DocsLicense";
import DocsFolderStructure from "./documentation/DocsFolderStructure";
import DocsBuild from "./documentation/DocsBuild";
import DocsChangelog from "./documentation/DocsChangelog";

// components
import Sidebar from "../components/Sidebar";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import Preloader from "../components/Preloader";

import Accordion from "./components/Accordion";
import Alerts from "./components/Alerts";
import Badges from "./components/Badges";
import Breadcrumbs from "./components/Breadcrumbs";
import Buttons from "./components/Buttons";
import Forms from "./components/Forms";
import Modals from "./components/Modals";
import Navs from "./components/Navs";
import Navbars from "./components/Navbars";
import Pagination from "./components/Pagination";
import Popovers from "./components/Popovers";
import Progress from "./components/Progress";
import Tables from "./components/Tables";
import Tabs from "./components/Tabs";
import Tooltips from "./components/Tooltips";
import Toasts from "./components/Toasts";

const RouteWithLoader = ({ component: Component }) => {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  return (
    <>
      <Preloader show={loaded ? false : true} />
      <Component />
    </>
  );
};

const RouteWithSidebar = ({ component: Component }) => {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 1000);
    return () => clearTimeout(timer);
  }, []);

  const localStorageIsSettingsVisible = () => {
    return localStorage.getItem('settingsVisible') === 'false' ? false : true
  }

  const [showSettings, setShowSettings] = useState(localStorageIsSettingsVisible);

  const toggleSettings = () => {
    setShowSettings(!showSettings);
    localStorage.setItem('settingsVisible', !showSettings);
  }

  return (
    <>
      <Preloader show={loaded ? false : true} />
      <Sidebar />

      <main className="content">
        <Navbar />
        <Component />
        <Footer toggleSettings={toggleSettings} showSettings={showSettings} />
      </main>
    </>
  );
};

export default () => (
  <RouterRoutes>
    <Route path={Routes.Presentation.path} element={<RouteWithLoader component={Presentation} />} />
    <Route path={Routes.Signin.path} element={<RouteWithLoader component={Signin} />} />
    <Route path={Routes.Signup.path} element={<RouteWithLoader component={Signup} />} />
    <Route path={Routes.ForgotPassword.path} element={<RouteWithLoader component={ForgotPassword} />} />
    <Route path={Routes.ResetPassword.path} element={<RouteWithLoader component={ResetPassword} />} />
    <Route path={Routes.Lock.path} element={<RouteWithLoader component={Lock} />} />
    <Route path={Routes.NotFound.path} element={<RouteWithLoader component={NotFoundPage} />} />
    <Route path={Routes.ServerError.path} element={<RouteWithLoader component={ServerError} />} />

    {/* pages */}
    <Route path={Routes.DashboardOverview.path} element={<RouteWithSidebar component={DashboardOverview} />} />
    <Route path={Routes.Upgrade.path} element={<RouteWithSidebar component={Upgrade} />} />
    <Route path={Routes.Transactions.path} element={<RouteWithSidebar component={Transactions} />} />
    <Route path={Routes.Settings.path} element={<RouteWithSidebar component={Settings} />} />
    <Route path={Routes.BootstrapTables.path} element={<RouteWithSidebar component={BootstrapTables} />} />

    {/* admin pages */}
    <Route path={Routes.Usuarios.path} element={<RouteWithSidebar component={Usuarios} />} />
    <Route path={Routes.Tecnicos.path} element={<RouteWithSidebar component={Tecnicos} />} />
    <Route path={Routes.Clientes.path} element={<RouteWithSidebar component={Clientes} />} />
    <Route path={Routes.Equipamentos.path} element={<RouteWithSidebar component={Equipamentos} />} />
    <Route path={Routes.Frota.path} element={<RouteWithSidebar component={Frota} />} />
    <Route path={Routes.OrdensServico.path} element={<RouteWithSidebar component={OrdensServico} />} />
    <Route path={Routes.Agenda.path} element={<RouteWithSidebar component={Agenda} />} />

    {/* comercial pages */}
    <Route path={Routes.Orcamentos.path} element={<RouteWithSidebar component={Orcamentos} />} />
    <Route path={Routes.Fornecedores.path} element={<RouteWithSidebar component={Fornecedores} />} />
    <Route path={Routes.Faturas.path} element={<RouteWithSidebar component={Faturas} />} />
    <Route path={Routes.ContasPagar.path} element={<RouteWithSidebar component={ContasPagar} />} />
    <Route path={Routes.FolhaPagamento.path} element={<RouteWithSidebar component={FolhaPagamento} />} />

    {/* components */}
    <Route path={Routes.Accordions.path} element={<RouteWithSidebar component={Accordion} />} />
    <Route path={Routes.Alerts.path} element={<RouteWithSidebar component={Alerts} />} />
    <Route path={Routes.Badges.path} element={<RouteWithSidebar component={Badges} />} />
    <Route path={Routes.Breadcrumbs.path} element={<RouteWithSidebar component={Breadcrumbs} />} />
    <Route path={Routes.Buttons.path} element={<RouteWithSidebar component={Buttons} />} />
    <Route path={Routes.Forms.path} element={<RouteWithSidebar component={Forms} />} />
    <Route path={Routes.Modals.path} element={<RouteWithSidebar component={Modals} />} />
    <Route path={Routes.Navs.path} element={<RouteWithSidebar component={Navs} />} />
    <Route path={Routes.Navbars.path} element={<RouteWithSidebar component={Navbars} />} />
    <Route path={Routes.Pagination.path} element={<RouteWithSidebar component={Pagination} />} />
    <Route path={Routes.Popovers.path} element={<RouteWithSidebar component={Popovers} />} />
    <Route path={Routes.Progress.path} element={<RouteWithSidebar component={Progress} />} />
    <Route path={Routes.Tables.path} element={<RouteWithSidebar component={Tables} />} />
    <Route path={Routes.Tabs.path} element={<RouteWithSidebar component={Tabs} />} />
    <Route path={Routes.Tooltips.path} element={<RouteWithSidebar component={Tooltips} />} />
    <Route path={Routes.Toasts.path} element={<RouteWithSidebar component={Toasts} />} />

    {/* documentation */}
    <Route path={Routes.DocsOverview.path} element={<RouteWithSidebar component={DocsOverview} />} />
    <Route path={Routes.DocsDownload.path} element={<RouteWithSidebar component={DocsDownload} />} />
    <Route path={Routes.DocsQuickStart.path} element={<RouteWithSidebar component={DocsQuickStart} />} />
    <Route path={Routes.DocsLicense.path} element={<RouteWithSidebar component={DocsLicense} />} />
    <Route path={Routes.DocsFolderStructure.path} element={<RouteWithSidebar component={DocsFolderStructure} />} />
    <Route path={Routes.DocsBuild.path} element={<RouteWithSidebar component={DocsBuild} />} />
    <Route path={Routes.DocsChangelog.path} element={<RouteWithSidebar component={DocsChangelog} />} />

    <Route path="*" element={<Navigate to={Routes.NotFound.path} replace />} />
  </RouterRoutes>
);
