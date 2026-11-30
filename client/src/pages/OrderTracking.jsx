import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { socket } from '../lib/socket';
import api from '../api/axios'; // Adjust path if axios file is elsewhere

const STEPS = ['PLACED', 'CONFIRMED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED'];

export default function OrderTracking() {
    const { orderId } = useParams();
    const [order, setOrder] = useState(null);
    const [error, setError] = useState(null);

    useEffect(() =>{
        // 1. Fetch initial order data
        api.get(`/orders/${orderId}`)
          .then((res) =>{
                console.log("Fetched Order:", res.data);
                // Safely extract the order object
                const fetchedOrder = res.data.order || res.data;
                setOrder(fetchedOrder);
            })
           .catch((err) => {
                console.error(err);
                setError("Failed to load order details.");
            });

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

    if (error) return <div className="text-center mt-10 text-red-500 font-bold">{error}</div>;

    if (!order) return <div className="text-center mt-10">Loading order details...</div>;

    // Safely get the index of the current status. If not found, default to 0.
    const currentIndex = STEPS.indexOf(order.status?.toUpperCase()) !== -1 ? STEPS.indexOf(order.status?.toUpperCase()) : 0;

    // Safely get the ID snippet
    const orderIdSnippet = order._id ? order._id.slice(-6) : 'Unknown';

    return (
        <div className="max-w-xl mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
            <h1 className="text-2xl font-bold mb-2">Order #{orderIdSnippet}</h1>
            <p className="mb-6 text-gray-600">
                Current Status: <span className="font-bold text-orange-500">{(order.status || 'PLACED').toUpperCase()}</span>
            </p>
      
            <div className="space-y-4">
                {STEPS.map((step, i) => {
                    // Compare safely: if safeStatus is 'PLACED', index is 0, so 0 <= 0 is true.
                    const isActive = i <= (currentIndex >= 0 ? currentIndex : 0);
          
                    return (
                        <div key={step} className="flex items-center gap-4">
                            <div className={`w-6 h-6 rounded-full flex items-center justify-center ${isActive ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-400'}`}>
                                {isActive ? '✓' : ''}
                            </div>
                            <span className={`text-lg ${isActive ? 'font-semibold text-black' : 'text-gray-400'}`}>
                                {step.replaceAll('_', ' ')}
                            </span>
                        </div>
                    );
                })}
            </div>

            <Link to="/" className="block text-center mt-8 text-orange-500 hover:underline">
              Back to Home
            </Link>
        </div>
    );
}