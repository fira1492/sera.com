import toast from 'react-hot-toast';

export const handleApiError = (error, customMessage = null) => {
    console.error('🌐 API Error:', error);

    const message = error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Something went wrong';

    const status = error.response?.status;
    const errorType = error.response?.data?.error || '';

    // Specialized warnings for common system states
    if (status === 503 && errorType.includes('Sync')) {
        toast.error('System Updating... Please try again in a few seconds ⏳', {
            id: 'db-sync-warning',
            duration: 5000
        });
        return;
    }

    if (status === 503 && message.includes('offline')) {
        toast.error('Telegram Service is currently offline 🤖', {
            id: 'tg-offline'
        });
        return;
    }

    if (status === 402) {
        toast.error('Subscription Expired 💳', {
            id: 'sub-expired'
        });
        return;
    }

    // Default toast
    toast.error(customMessage || message);
};

export const getErrorMessage = (error) => {
    return error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        'Operation failed';
};
