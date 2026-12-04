import { useEffect, useState } from 'react';
import { socket } from '../lib/socket';
import api from '../api/axios';

export default function RestaurantDashboard() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    //REAL MONGODB RESTAURANT ID 
    //curl -X POST http://localhost:5000/api/auth/login -H "Content-Type: application/json" -d '{"email":"owner@test.com","password":"secret123"}'
    const restaurantId = "6acf70f859567ac9fd665e4a"; 

    useEffect(() => {
        // 1. Fetch existing orders for this restaurant
        api.get(`/orders/restaurant`) 
            .then((res) => {
                setOrders(res.data);
                setLoading(false);
            })
            .catch((err) => {
                console.error(err);
                setLoading(false);
            });

        // 2. Join the restaurant room (for socket.io)
        socket.emit('joinOrderRoom', restaurantId);

        // 3. Listen for NEW orders placed by customers
        const onNewOrder = (newOrder) => {
            console.log(' New order received!', newOrder);
            setOrders((prev) => [newOrder, ...prev]);
        };

         // 4. Listen for any updates
        const onOrderUpdated = (updatedOrder) => {
            setOrders((prev) => 
                prev.map((o) => (o._id === updatedOrder._id ? updatedOrder : o))
            );
        };

        socket.on('newOrder', onNewOrder);
        socket.on('orderUpdatedGlobal', onOrderUpdated);

        return () => {
            socket.off('newOrder', onNewOrder);
            socket.off('orderUpdatedGlobal', onOrderUpdated);
        };
    },[restaurantId]);

    // Function to change order status
    const updateStatus = async (orderId, newStatus) => {
        try {
            // Update UI immediately
            setOrders((prev) => 
                prev.map((o) => (o._id === orderId ? { ...o, status: newStatus } : o))
            );
      
            // Send API request to backend (using PUT, matching your routes)
            await api.put(`/orders/${orderId}/status`, { status: newStatus });
        } catch (err) {
            console.error("Failed to update status", err);
            alert("Failed to update status. Check console.");
        }
    };

    if (loading) return <div className="text-center mt-10">Loading orders...</div>;

    return (
        <div className="max-w-5xl mx-auto mt-10 p-6 bg-gray-50 rounded-lg">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Live Restaurant Orders</h1>
      
            {orders.length === 0 ? (
                <p className="text-gray-500">No orders yet. Waiting for customers...</p>
            ) : (
                <div className="grid gap-4">
                    {orders.map((order) => (
                        <div key={order._id} className="bg-white p-4 rounded shadow border-l-4 border-orange-500 flex justify-between items-center">
                            <div>
                                <p className="font-bold text-lg">Order #{order._id.slice(-6)}</p>
                                <p className="text-sm text-gray-500">Address: {order.deliveryAddress?.street}</p>
                            </div>
              
                            <div className="flex items-center gap-4">
                                <select 
                                    value={order.status.toUpperCase()} 
                                    onChange={(e) => updateStatus(order._id, e.target.value)}
                                    className="border rounded px-2 py-1 text-sm bg-gray-50 hover:bg-gray-100 cursor-pointer"
                                >
                                    <option value="PLACED">PLACED</option>
                                    <option value="CONFIRMED">CONFIRMED</option>
                                    <option value="PREPARING">PREPARING</option>
                                    <option value="OUT_FOR_DELIVERY">OUT_FOR_DELIVERY</option>
                                    <option value="DELIVERED">DELIVERED</option>
                                </select>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
