import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { socket } from '../lib/socket';
import api from '../api/axios'; // Adjust path if axios file is elsewhere

const STEPS = ['PLACED', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];

export default function OrderTracking() {
    const { orderId } = useParams();
    const [order, setOrder] = useState(null);

    useEffect(() =>{
        // 1. Fetch initial order data
        api.get(`/orders/${orderId}`)
          .then((res) => setOrder(res.data.order || res.data))
          .catch((err) => console.error(err));

        // 2. Join the specific room for this order
        socket.emit('joinOrderRoom', orderId);

        // 3. Listen for real-time updates
        const onUpdate = (updatedOrder) => {
            // Only update if it's the current order
            if (updatedOrder._id === orderId) {
                console.log('Live update received:', updatedOrder.status);
                setOrder(updatedOrder);
            }
        };

        socket.on('orderStatusUpdated', onUpdate);    

        return () => socket.off('orderStatusUpdated', onUpdate);
    }, [orderId]);

    if (!order) return <div className="text-center mt-10">Loading order details...</div>;

    return (
        <div className="max-w-xl mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-2">Order #{order._id.slice(-6)}</h1>
            <p className="mb-6 text-gray-600">Current Status: <span className="font-bold text-orange-500">{order.status}</span></p>
            <div className="space-y-4">
                {STEPS.map((step, i) => (
                    <div key={step} className="flex items-center gap-4">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${i <= currentIndex ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                            {i <= currentIndex ? '✓' : ''}
                        </div>
                        <span className={`text-lg ${i <= currentIndex ? 'font-semibold text-black' : 'text-gray-400'}`}>
                            {step.replaceAll('_', ' ')}
                        </span>
                    </div>
                ))}
            </div>

            <Link to="/" className="block text-center mt-8 text-orange-500 hover:underline">
                Back to Home
            </Link>
        </div>
    );
}