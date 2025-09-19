import EventList from "@/app/components/Events/EventList";

export const metadata = {
    title: 'Events | BME Bharat',
    openGraph: {
        title: 'All events',
        url: `https://bmebharat.com/admin-dashboard/events/`,
    },
    twitter: {
        title: 'All events',
        url: `https://bmebharat.com/admin-dashboard/events/`,
        card: 'summary_large_image',
    },
};


const AdminEventList = async () => {
    return (
        <EventList/>
    )
};

export default AdminEventList;

export const dynamic = "force-dynamic";

