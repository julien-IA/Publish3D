import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import PublicationPage from './pages/PublicationPage';
import CVBuilderPage from './pages/CVBuilderPage';
import SocialAccountsPage from './pages/SocialAccountsPage';
import './App.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="publication" element={<PublicationPage />} />
          <Route path="cv" element={<CVBuilderPage />} />
          <Route path="social-accounts" element={<SocialAccountsPage />} />
        </Route>
      </Routes>
    </Router>
  );
}

export default App;
