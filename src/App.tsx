import './App.css';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Home from './home/Home';
import Feedback from './feedback/Feedback';
import Signin from './auth/signin/Signin';
import Signup from './auth/signin/Signup';
import UserAccount from './user-profile/UserAccount';
import ForgotPasswordForm from './auth/signin/ForgotPasswordForm';
import HeaderNavigation from './auth/signin/HeaderNavigation';
import ThankYou from './thank-you/ThankYou';
import Dashboard from './dashboard/Dashboard';
import AdminDashboard from './admin/AdminDashboard';

function App() {
  return (
    <Router>
      <Routes>
        <Route element={<HeaderNavigation />}>
          <Route path="/" element={<Home />} />
          <Route path="/feedback" element={<Feedback />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<UserAccount />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/thank-you" element={<ThankYou />} />
        </Route>
        <Route path="/signin" element={<Signin />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPasswordForm />} />
      </Routes>
    </Router>
  );
}

export default App;
