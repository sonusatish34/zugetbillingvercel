"use client";

import React, { useState } from 'react';
import { AddZoneSlotPayload, SlotPrice } from '@/types/slot';

const ZoneSlotForm = () => {
  // Initial state mimicking one of the slots from image_a28118.png
  const [formData, setFormData] = useState<AddZoneSlotPayload>({
    app_user_id: 85,
    zone_id: 2,
    slot_date: new Date().toISOString().split('T')[0],
    slot_timing: "12 AM - 3 PM",
    slot_price: [
      { min_km: 0, max_km: 5, price: 0 },
      { min_km: 5, max_km: 10, price: 0 },
      { min_km: 10, max_km: 15, price: 0 },
      { min_km: 15, max_km: 20, price: 0},
      { min_km: 20, max_km: 25, price: 0 },
      { min_km: 25, max_km: 30, price: 0 },
    ],
    min_gaurantee_amount: 0,
    no_of_people: 0,
  });

  const [loading, setLoading] = useState(false);

  const handlePriceChange = (index: number, value: string) => {
    const updatedPrices = [...formData.slot_price];
    updatedPrices[index].price = Number(value);
    setFormData({ ...formData, slot_price: updatedPrices });
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      const response = await fetch('https://dev.zuget.com/admin/add-zone-slots', {
        method: 'POST',
        headers: {
          'accept': 'application/json',
          'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX3Bob25lIjoiOTc4ODkzNjYxNCJ9.RcMxNWXqsNknXJPRdkKZ4GqcuI3ZuBptl3DbG20mSgw', // Use environment variables for real apps
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        alert("Slot added successfully!");
      } else {
        alert("Failed to add slot");
      }
    } catch (error) {
      console.error("Submission Error:", error); 
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-sm border border-gray-200 p-8">
        
        {/* Header Section */}
        <h2 className="text-xl font-bold text-slate-800 mb-6">{formData.slot_timing} Slot</h2>

        {/* Pricing Grid - Based on image_a28118.png columns */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
          {formData.slot_price.map((slot, index) => (
            <div key={index} className="flex flex-col space-y-2">
              <label className="text-xs font-semibold text-gray-500">
                Price Upto {slot.max_km}km <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-gray-400">₹</span>
                <input
                  type="number"
                  value={slot.price}
                  onChange={(e) => handlePriceChange(index, e.target.value)}
                  className="w-full pl-7 pr-3 py-2 bg-gray-50 border-b-2 border-gray-300 focus:border-purple-600 outline-none transition-colors"
                />
              </div>
            </div>
          ))}
          
          {/* Add More Button (Placeholder style from image) */}
          <button className="flex items-center justify-center border-2 border-dashed border-gray-200 rounded-lg text-gray-400 hover:bg-gray-50 transition-all h-10 mt-6">
            <span className="text-xl mr-1">+</span> <span className="text-sm">Add more</span>
          </button>
        </div>

        {/* Footer Inputs */}
        <div className="flex flex-col md:flex-row justify-between items-end gap-6 border-t pt-6">
          <div className="flex gap-6">
            <div className="flex flex-col space-y-2">
              <label className="text-xs font-semibold text-gray-500">
                Minimum Guarantee <span className="text-red-500">*</span>
              </label>
              <div className="relative w-32">
                <span className="absolute left-3 top-2 text-gray-400">₹</span>
                <input
                  type="number"
                  value={formData.min_gaurantee_amount}
                  onChange={(e) => setFormData({...formData, min_gaurantee_amount: Number(e.target.value)})}
                  className="w-full pl-7 pr-3 py-2 bg-gray-50 border-b-2 border-gray-300 focus:border-purple-600 outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col space-y-2">
              <label className="text-xs font-semibold text-gray-500">
                No. Of People <span className="text-red-500">*</span>
              </label>
              <div className="relative w-32">
                <span className="absolute left-3 top-2 text-gray-400">👥</span>
                <input
                  type="number"
                  value={formData.no_of_people}
                  onChange={(e) => setFormData({...formData, no_of_people: Number(e.target.value)})}
                  className="w-full pl-9 pr-3 py-2 bg-gray-50 border-b-2 border-gray-300 focus:border-purple-600 outline-none"
                />
              </div>
            </div>
          </div>

          <button 
            onClick={handleSubmit}
            disabled={loading}
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 px-12 rounded-lg shadow-md transition-all active:scale-95 disabled:opacity-50"
          >
            {loading ? "Saving..." : "Save"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ZoneSlotForm;