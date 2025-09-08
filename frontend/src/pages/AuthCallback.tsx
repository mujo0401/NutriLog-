import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAppStore } from '../store';
import { toast } from 'react-hot-toast';

export function AuthCallback() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { setUser } = useAppStore();

  useEffect(() => {
    const handleOAuthCallback = () => {
      const accessToken = searchParams.get('access_token');
      const refreshToken = searchParams.get('refresh_token');
      const userDataParam = searchParams.get('user');
      const error = searchParams.get('error');

      if (error) {
        let errorMessage = 'Authentication failed';
        switch (error) {
          case 'oauth_failed':
            errorMessage = 'Google authentication failed. Please try again.';
            break;
          case 'oauth_server_error':
            errorMessage = 'Server error during authentication. Please try again.';
            break;
          default:
            errorMessage = 'Authentication failed. Please try again.';
        }
        
        toast.error(errorMessage);
        navigate('/login', { replace: true });
        return;
      }

      if (!accessToken || !refreshToken || !userDataParam) {
        toast.error('Authentication data missing. Please try again.');
        navigate('/login', { replace: true });
        return;
      }

      try {
        const userData = JSON.parse(decodeURIComponent(userDataParam));
        
        // Set tokens in localStorage
        localStorage.setItem('accessToken', decodeURIComponent(accessToken));
        localStorage.setItem('refreshToken', decodeURIComponent(refreshToken));
        
        // Set user data in store
        setUser(userData);

        toast.success(`Welcome ${userData.firstName || userData.email}!`);
        
        // Redirect to dashboard
        navigate('/dashboard', { replace: true });
      } catch (error) {
        console.error('Error parsing OAuth callback data:', error);
        toast.error('Authentication data invalid. Please try again.');
        navigate('/login', { replace: true });
      }
    };

    handleOAuthCallback();
  }, [searchParams, setUser, navigate]);

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-md">
        <div className="flex items-center justify-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Completing authentication...</span>
        </div>
      </div>
    </div>
  );
}
