export const formatDate = (timestamp) => {
    const now = Date.now();
    const targetTime = timestamp * 1000; 
    const diff = targetTime - now;

    const absDiff = Math.abs(diff);
    const seconds = Math.floor(absDiff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    const formatToDDMMYYYY = (ms) => {
        const date = new Date(ms);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    if (diff > 0) {
        // Future
        if (seconds < 60) return 'In a few seconds';
        if (minutes < 60) return `${minutes} min${minutes !== 1 ? 's' : ''} left`;
        if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} left`;

        return `${formatToDDMMYYYY(targetTime)}`;
    } else {
        // Past
        if (seconds < 60) return 'few sec ago';
        if (minutes < 60) return `${minutes} min${minutes !== 1 ? 's' : ''} ago`;
        if (hours < 24) return `${hours} hour${hours !== 1 ? 's' : ''} ago`;

        return formatToDDMMYYYY(targetTime);
    }
};
