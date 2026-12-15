'use client';

import { useEffect, useState, useRef } from 'react';
import { API_BASE_URL } from '@/api/config';

export default function WebSocketComponent() {
  const [status, setStatus] = useState('Connecting');
  const [activeOrder, setActiveOrder] = useState(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    // 1. Automatically match ws:// or wss:// based on the current page protocol
    const protocol = typeof window !== 'undefined' && window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const socketUrl = `${protocol}//dev.zuget.com/ws/462`;
    // const socketUrl = `${protocol}//dev.zuget.com/ws/${localStorage.getItem('app_user_id')}`;

    let ws = null;
    let reconnectTimeout = null;

    function connect() {
      try {
        ws = new WebSocket(socketUrl);
        socketRef.current = ws;

        ws.onopen = () => {
          setStatus('Connected');
        };

        ws.onerror = (error) => {
          console.warn('WebSocket connection error:', error);
          setStatus('Error connecting');
        };

        ws.onclose = (event) => {
          setStatus('Disconnected');
          // Attempt reconnection after 3 seconds if not closed intentionally
          if (!event.wasClean) {
            reconnectTimeout = setTimeout(connect, 3000);
          }
        };

        ws.onmessage = (event) => {
          try {
            const response = JSON.parse(event.data);
            console.log('Parsed Event:', response);

            if (response.event === 'order_events' && response.data) {
              setActiveOrder(response.data);
            }
          } catch (err) {
            console.error('Error parsing WebSocket message:', err);
          }
        };
      } catch (err) {
        console.error('Failed to initialize WebSocket:', err);
        setStatus('Error');
      }
    }

    connect();

    return () => {
      if (reconnectTimeout) clearTimeout(reconnectTimeout);
      if (ws) {
        ws.onclose = null;
        ws.onerror = null;
        ws.close();
      }
      socketRef.current = null;
    };
  }, []);

  // Handler for Ready To Pickup API
  const handleReadyToPickup = async () => {
    if (!activeOrder) return;

    const order_id = Number(activeOrder.order_id);
    const storedUserId = typeof window !== 'undefined' ? localStorage.getItem('app_user_id') : null;
    const app_user_id = Number(storedUserId) || 440;
    
    // Retrieve your bearer token (from localStorage or fallback default)
    const token = typeof window !== 'undefined' 
      ? localStorage.getItem(`${localStorage.getItem('user_phone')}_token`)
      : '';

    setIsUpdating(true);

    try {
      const response = await fetch(`${API_BASE_URL}/admin/ready-to-pickup`, {
        method: 'PUT',
        headers: {
          'accept': 'application/json',
          'Authorization': ` ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          order_id: order_id,
          app_user_id: app_user_id,
        }),
      });

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      const data = await response.json();
      console.log('Ready to pickup success:', data);

      // Close modal upon success
      setActiveOrder(null);
    } catch (err) {
      console.error('Error marking ready to pickup:', err);
      alert('Failed to update status. Please check your network and token.');
    } finally {
      setIsUpdating(false);
    }
  };

  // Safe fallback if items_json is null or undefined
  const items = activeOrder?.items_json ?? [];
  const totalEarnings = items.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 1),
    0
  );

  return (
    <div className="pointer-events-none">
      {/* <p className="text-gray-700">
        Connection Status: <strong className="font-bold">{status}</strong>
      </p> */}

      {/* --- ORDER POPUP --- */}
      {activeOrder && (
        <div className="pointer-events-none fixed right-4 top-4 z-9999 w-[calc(100vw-2rem)] max-w-140 sm:right-6 sm:top-6 sm:w-[min(90vw,560px)]">
          <div className="pointer-events-auto relative max-h-[calc(100vh-2rem)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-4 shadow-[0px_10px_30px_rgba(0,0,0,0.18)] sm:max-h-[calc(100vh-3rem)] sm:p-8.75">
            
            {/* Header Titles */}
            <h1 className="m-0 mb-2 text-2xl font-bold leading-tight text-[#111] sm:text-[36px]">
              You Got An Order!
            </h1>
            <p className="m-0 mb-6 text-[16px] text-[#666]">
              ZuGet Captain arriving in 10 min. Please pack the order
            </p>

            {/* Preview of Product Images */}
            <div className="relative mb-6 flex flex-wrap items-end gap-4">
              {items.map((item) => (
                <div key={item._id} className="h-35 w-30 overflow-hidden rounded-xl bg-[#e5e5e5]">
                  <img 
                    src={item.model_image_front} 
                    alt={item.title || 'Product'} 
                    className="h-full w-full object-cover" 
                  />
                </div>
              ))}
              
              <div className="ml-auto flex flex-col text-right">
                <span className="text-2xl font-bold text-[#7C3AED] sm:text-[32px]">
                  ₹ {totalEarnings}
                </span>
                <span className="text-[13px] text-[#555]">
                  Total Order Earnings
                </span>
              </div>
            </div>

            {/* Product Table List */}
            <div className="mb-6 max-h-[34vh] overflow-auto border-t border-[#f0f0f0]">
              <table className="w-full min-w-162.5 border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#eee]">
                    <th className="px-2 py-3 text-[13px] font-semibold text-[#777]">Id</th>
                    <th className="px-2 py-3 text-[13px] font-semibold text-[#777]">Product</th>
                    <th className="px-2 py-3 text-[13px] font-semibold text-[#777]">Category</th>
                    <th className="px-2 py-3 text-[13px] font-semibold text-[#777]">Quantity</th>
                    <th className="px-2 py-3 text-[13px] font-semibold text-[#777]">Price</th>
                    <th className="px-2 py-3 text-[13px] font-semibold text-[#777]">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item._id} className="border-b border-[#f9f9f9]">
                      <td className="align-middle px-2 py-3 text-[14px] text-[#333]">{item._id}</td>
                      <td className="align-middle px-2 py-3 text-[14px] text-[#333]">
                        <div className="flex items-center gap-2.5">
                          <img src={item.model_image_front} alt="" className="h-8 w-8 rounded-full object-cover" />
                          <span>{item.title}</span>
                        </div>
                      </td>
                      <td className="align-middle px-2 py-3 text-[14px] text-[#333]">{item.gender}</td>
                      <td className="align-middle px-2 py-3 text-[14px] text-[#333]">{item.size} - {item.quantity}</td>
                      <td className="align-middle px-2 py-3 text-[14px] text-[#333]">₹ {item.price}</td>
                      <td className="align-middle px-2 py-3 text-[14px] text-[#333]">
                        <div className="flex gap-2">
                          <button type="button" className="cursor-pointer rounded-md border border-[#EF4444] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#EF4444]">
                            Item Not Available
                          </button>
                          <button type="button" className="cursor-pointer rounded-md border border-[#10B981] bg-white px-3 py-1.5 text-[12px] font-semibold text-[#10B981]">
                            Verified
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Bottom Controls */}
            <div className="flex justify-end">
              <button 
                onClick={handleReadyToPickup}
                disabled={isUpdating}
                className="cursor-pointer rounded-md bg-[#7C3AED] px-6 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#6D28D9] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isUpdating ? 'Updating...' : 'Ready To Pickup'}
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}