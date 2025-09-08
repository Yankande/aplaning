import React from 'react';

interface ErrorMessageProps {
  message?: string | null;
  className?: string;
}

const ErrorMessage: React.FC<ErrorMessageProps> = ({ message, className }) => {
  if (!message) return null;

  // Format the MongoDB connection timeout error
  if (message.includes('Operation `users.findOne()` buffering timed out after 10000ms')) {
    return (
      <div className={`bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm ${className || ''}`}>
        La connexion au serveur a échoué. Veuillez vérifier votre connexion internet et réessayer.
      </div>
    );
  }

  return (
    <div className={`bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md text-sm ${className || ''}`}>
      {message}
    </div>
  );
};

export default ErrorMessage;
