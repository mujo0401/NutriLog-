import React from 'react';
import { useNavigate } from 'react-router-dom';
import ErrorPage from '../ErrorPage';

export const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <ErrorPage
      statusCode={404}
      title="Page Not Found"
      message="The page you're looking for doesn't exist. It may have been moved, deleted, or you entered the wrong URL."
      showReload={false}
      showHome={true}
      onGoHome={() => navigate('/')}
    />
  );
};

export const UnauthorizedPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <ErrorPage
      statusCode={401}
      title="Access Denied"
      message="You need to be logged in to view this page. Please sign in to continue."
      showReload={false}
      showHome={true}
      onGoHome={() => navigate('/auth/login')}
    />
  );
};

export const ForbiddenPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <ErrorPage
      statusCode={403}
      title="Access Forbidden"
      message="You don't have permission to access this resource. Contact your administrator if you believe this is an error."
      showReload={false}
      showHome={true}
      onGoHome={() => navigate('/')}
    />
  );
};

export const ServerErrorPage: React.FC = () => {
  return (
    <ErrorPage
      statusCode={500}
      title="Server Error"
      message="We're experiencing technical difficulties. Our team has been notified and is working to fix the issue."
      showReload={true}
      showHome={true}
    />
  );
};

export const MaintenancePage: React.FC = () => {
  return (
    <ErrorPage
      statusCode={503}
      title="Under Maintenance"
      message="We're performing scheduled maintenance to improve your experience. Please check back in a few minutes."
      showReload={true}
      showHome={false}
    />
  );
};
