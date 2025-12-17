import React, { useEffect, useState } from 'react';
import { PencilIcon, TrashIcon } from '@heroicons/react/24/outline';
import NewOrderModal from './NewOrderModal';

interface Order {
    id: string;
    customer: string;
    location: string;
    status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered';
    total: number;
    createdAt: string;
}

const OrderList: React.FC = () => {
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editOrder, setEditOrder] = useState<Order | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<'All' | 'Pending' | 'Processing' | 'Shipped' | 'Delivered'>('All');


    const filteredOrders = orders.filter((order) => {
        const matchesSearch =
            order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.customer.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus = statusFilter === 'All' || order.status === statusFilter;

        return matchesSearch && matchesStatus;
    });

    const fetchOrders = () => {
        fetch('http://localhost:3000/orders')
            .then((response) => response.json())
            .then((data) => {
                setOrders(data);
                setLoading(false);
            })
            .catch((error) => {
                console.error('Error fetching orders:', error);
                setLoading(false);
            });
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    const handleSaveOrder = (orderData: { id?: string; customer: string; location: string; status: string; total: number }) => {
        if (orderData.id) {
            // Editing existing order
            fetch(`http://localhost:3000/orders/${orderData.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ ...orderData, createdAt: new Date().toISOString() }), // Keep original createdAt if possible, but for now just updating
            })
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Failed to update order');
                    }
                    return response.json();
                })
                .then(updatedOrder => {
                    setOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
                    setIsModalOpen(false);
                    setEditOrder(null);
                    alert('Order updated successfully!');
                })
                .catch(error => {
                    console.error('Error updating order:', error);
                    alert('Failed to update order.');
                });
        } else {
            // Creating new order
            const newOrder = {
                ...orderData,
                createdAt: new Date().toISOString(),
                // Generate a simple ID (in a real app, the backend might handle this)
                id: `ORD-${Math.floor(Math.random() * 10000).toString().padStart(3, '0')}`
            };

            fetch('http://localhost:3000/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(newOrder),
            })
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Failed to save order');
                    }
                    return response.json();
                })
                .then(savedOrder => {
                    setOrders([...orders, savedOrder]);
                    setIsModalOpen(false);
                    alert('Order saved successfully!');
                })
                .catch(error => {
                    console.error('Error saving order:', error);
                    alert('Failed to save order. Please ensure the server is running.');
                });
        }
    };

    const handleDeleteOrder = (id: string) => {
        if (!window.confirm('Are you sure you want to delete this order?')) return;

        fetch(`http://localhost:3000/orders/${id}`, {
            method: 'DELETE',
        })
            .then((response) => {
                if (!response.ok) {
                    throw new Error('Failed to delete order');
                }
                setOrders((prev) => prev.filter((order) => order.id !== id));
            })
            .catch((error) => {
                console.error('Error deleting order:', error);
                alert('Failed to delete order');
            });
    };

    if (loading) {
        return <div className="p-8 text-center">Loading orders...</div>;
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
                <div className="bg-white shadow overflow-hidden sm:rounded-lg">
                    <div className="px-4 py-5 sm:px-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        {/* Header */}
                        <div className="text-center sm:text-left w-full sm:w-auto mt-6 sm:mt-0">
                            <h3 className="text-lg leading-6 font-medium text-gray-900 mb-1">Order Listing</h3>
                            <p className="text-sm text-gray-500">Overview of recent orders.</p>
                        </div>

                        {/* Filters, Search & Button */}
                        <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 items-center w-full sm:w-auto">
                            {/* Status Filter */}
                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
                                className="border p-1 rounded"
                            >
                                <option value="All">All Status</option>
                                <option value="Pending">Pending</option>
                                <option value="Processing">Processing</option>
                                <option value="Shipped">Shipped</option>
                                <option value="Delivered">Delivered</option>
                            </select>

                            {/* Search Bar */}
                            <input
                                type="text"
                                placeholder="OrderId or Customer Name"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="border p-1 rounded w-full sm:w-auto"
                            />

                            {/* New Order Button */}
                            <button
                                onClick={() => setIsModalOpen(true)}
                                className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 text-sm font-medium"
                            >
                                New Order
                            </button>
                        </div>
                    </div>

                    <div className="border-t border-gray-200">
                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Order ID</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Customer</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Location</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created At</th>
                                        <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {filteredOrders.map((order) => (
                                        <tr key={order.id} className="hover:bg-gray-50 transition duration-150 ease-in-out">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-indigo-600">{order.id}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{order.customer}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{order.location}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full 
                          ${order.status === 'Delivered' ? 'bg-green-100 text-green-800' :
                                                        order.status === 'Shipped' ? 'bg-blue-100 text-blue-800' :
                                                            order.status === 'Processing' ? 'bg-yellow-100 text-yellow-800' :
                                                                'bg-gray-100 text-gray-800'}`}>
                                                    {order.status}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${order.total.toFixed(2)}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{new Date(order.createdAt).toLocaleDateString()}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                                <div className="flex justify-end space-x-3">
                                                    <button
                                                        title="Edit Order"
                                                        className="text-yellow-600 hover:text-yellow-900"
                                                        onClick={() => {
                                                            setEditOrder(order);
                                                            setIsModalOpen(true);
                                                        }}
                                                    >
                                                        <PencilIcon className="h-5 w-5" />
                                                    </button>
                                                    <button
                                                        title="Delete Order"
                                                        className="text-red-600 hover:text-red-900"
                                                        onClick={() => handleDeleteOrder(order.id)}
                                                    >
                                                        <TrashIcon className="h-5 w-5" />
                                                    </button>

                                                </div>
                                            </td>

                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
            <NewOrderModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveOrder}
                editOrder={editOrder}
            />
        </div>
    );
};

export default OrderList;
