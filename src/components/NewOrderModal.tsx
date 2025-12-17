import React, { useState, useEffect } from 'react';
import SuccessModal from './sucessModal';


interface NewOrderModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (order: { customer: string; location: string; status: string; total: number }) => void;
}

const NewOrderModal: React.FC<NewOrderModalProps> = ({ isOpen, onClose, onSave }) => {
    const [customer, setCustomer] = useState('');
    const [location, setLocation] = useState('');
    const [status, setStatus] = useState('Pending');
    const [total, setTotal] = useState<number | ''>('');
    const [showSuccess, setShowSuccess] = useState(false);


    React.useEffect(() => {
        if (isOpen) {
            setCustomer('');
            setLocation('');
            setStatus('Pending');
            setTotal('');
        }
    }, [isOpen]);

    // Close modal on Escape key
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleEsc);
        return () => window.removeEventListener('keydown', handleEsc);
    }, [onClose]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        if (!customer || !location || total === '') {
            alert('Please fill in all fields');
            return;
        }

        onSave({
            customer,
            location,
            status,
            total: total as number,
        });

        // Show success popup
        setShowSuccess(true);

        // Close order modal (optional – recommended)
        onClose();

        // Reset form
        setCustomer('');
        setLocation('');
        setStatus('Pending');
        setTotal('');
    };


    return (
        <>
            <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto">
                {/* Background overlay */}
                <div
                    className="fixed inset-0 bg-gray-100 bg-opacity-75 transition-opacity"
                    onClick={onClose}
                ></div>

                {/* Modal content */}
                <div className="relative bg-white rounded-lg shadow-xl transform transition-all sm:max-w-lg sm:w-full z-50 animate-scale-in p-6">
                    <h3 className="text-2xl font-bold text-green-800 p-3 rounded-md mb-4">
                        Add your orders here
                    </h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label htmlFor="customer" className="block text-sm font-medium text-gray-700 text-left">Customer Name</label>
                            <input
                                type="text"
                                id="customer"
                                value={customer}
                                onChange={(e) => setCustomer(e.target.value)}
                                className="mt-1 block w-full border border-gray-300 rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="location" className="block text-sm font-medium text-gray-700 text-left">Location</label>
                            <input
                                type="text"
                                id="location"
                                value={location}
                                onChange={(e) => setLocation(e.target.value)}
                                className="mt-1 block w-full border border-gray-300 rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                required
                            />
                        </div>
                        <div>
                            <label htmlFor="status" className="block text-sm font-medium text-gray-700 text-left">Status</label>
                            <select
                                id="status"
                                value={status}
                                onChange={(e) => setStatus(e.target.value)}
                                className="mt-1 block w-full border border-gray-300 rounded-md p-3 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-base"
                            >
                                <option>Pending</option>
                                <option>Processing</option>
                                <option>Shipped</option>
                                <option>Delivered</option>
                            </select>
                        </div>
                        <div>
                            <label htmlFor="total" className="block text-sm font-medium text-gray-700 text-left">Total Amount</label>
                            <input
                                type="number"
                                id="total"
                                value={total}
                                onChange={(e) => setTotal(e.target.value === '' ? '' : parseFloat(e.target.value))}
                                min="0"
                                step="0.01"
                                className="mt-1 block w-full border border-gray-300 rounded-md p-2 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"
                                required
                            />
                        </div>

                        <div className="flex justify-end space-x-2 mt-4">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 bg-white border border-gray-300 rounded-md shadow-sm text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 bg-indigo-600 text-white rounded-md shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                            >
                                Save
                            </button>
                        </div>
                    </form>
                </div>
            </div>
            <SuccessModal
                isOpen={showSuccess}
                onClose={() => setShowSuccess(false)}
                message="Order saved successfully!"
            />
        </>
    );
};

export default NewOrderModal;
