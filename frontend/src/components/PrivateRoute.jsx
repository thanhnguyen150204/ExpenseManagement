import { Navigate } from 'react-router-dom';
import authService from '../config/authService';
const PrivateRoute = ({ children }) => {
  if (!authService.isAuthenticated()) {
    return <Navigate to="/auth" replace />;
  }
  return children;
};

export default PrivateRoute;
