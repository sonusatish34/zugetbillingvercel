'use client';

import React, { useState, useEffect } from 'react';
import { API_BASE_URL } from '@/api/config';

const API_BASE = `${API_BASE_URL}/admin`;
const TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX3Bob25lIjoiNzk4OTAzMDc0MSJ9.ZXYVhHb5N3ZQA7Y4Ph57lwtQ2_SLOAtUuMlUCekDas4';
const STORE_ID = 10;

export default function TrailBuySettings() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ type: '', text: '' });

  // Form State
  const [formData, setFormData] = useState({
    store_id: STORE_ID,
    trail_buy_available: false,
    min_amount_for_trail_buy: 0,
    include_adjacent_items: false,
    no_of_items_for_trail_buy: 0,
    home_trail_days: 0,
    try_n_buy_time: 0,
    max_item_price: 0,
    restricted_colors: [],
    restricted_items: [],
  });

  // Temporary input state for array fields (tag inputs)
  const [colorInput, setColorInput] = useState('');
  const [itemInput, setItemInput] = useState('');

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_BASE}/trail-buy-options?store_id=${STORE_ID}`, {
          method: 'GET',
          headers: {
            'accept': 'application/json',
            'Authorization': `Bearer ${TOKEN}`,
          },
        });

        const result = await res.json();

        if (result.status === 'success' && result.data?.trail_buy_options) {
          const options = result.data.trail_buy_options;
          setFormData({
            store_id: STORE_ID,
            trail_buy_available: options.trail_buy_available ?? false,
            min_amount_for_trail_buy: options.min_amount_for_trail_buy ?? 0,
            include_adjacent_items: options.include_adjacent_items ?? false,
            no_of_items_for_trail_buy: options.no_of_items_for_trail_buy ?? 0,
            home_trail_days: options.home_trail_days ?? 0,
            try_n_buy_time: options.try_n_buy_time ?? 0,
            max_item_price: options.max_item_price ?? 0,
            restricted_colors: options.restricted_colors || [],
            restricted_items: options.restricted_items || [],
          });
        } else {
          setStatusMessage({ type: 'error', text: result.message || 'Failed to fetch options.' });
        }
      } catch (err) {
        setStatusMessage({ type: 'error', text: 'Error fetching data from server.' });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Handle generic input changes
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? Number(value) : value,
    }));
  };

  // Tag manipulation helpers
  const handleAddTag = (field, value, setInput) => {
    if (!value.trim()) return;
    if (!formData[field].includes(value.trim())) {
      setFormData((prev) => ({
        ...prev,
        [field]: [...prev[field], value.trim()],
      }));
    }
    setInput('');
  };

  const handleRemoveTag = (field, tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((tag) => tag !== tagToRemove),
    }));
  };

  // Submit/Update API Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage({ type: '', text: '' });

    try {
      const res = await fetch(`${API_BASE}/update-trail-buy-options`, {
        method: 'PUT',
        headers: {
          'accept': 'application/json',
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${TOKEN}`,
        },
        body: JSON.stringify(formData),
      });

      const result = await res.json();

      if (res.ok && (result.status === 'success' || result.message)) {
        setStatusMessage({ type: 'success', text: result.message || 'Options updated successfully!' });
      } else {
        setStatusMessage({ type: 'error', text: result.message || 'Failed to update options.' });
      }
    } catch (err) {
      setStatusMessage({ type: 'error', text: 'Network error while updating.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto p-6 bg-white rounded-xl shadow-md border border-gray-100 my-8">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Trail & Buy Settings</h2>

      {statusMessage.text && (
        <div
          className={`p-4 mb-6 rounded-lg text-sm font-medium ${
            statusMessage.type === 'success'
              ? 'bg-green-50 text-green-700 border border-green-200'
              : 'bg-red-50 text-red-700 border border-red-200'
          }`}
        >
          {statusMessage.text}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-[#1a1a1a]">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Toggles */}
          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <span className="font-medium text-gray-700">Trail Buy Available</span>
            <input
              type="checkbox"
              name="trail_buy_available"
              checked={formData.trail_buy_available}
              onChange={handleChange}
              className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
            <span className="font-medium text-gray-700">Include Adjacent Items</span>
            <input
              type="checkbox"
              name="include_adjacent_items"
              checked={formData.include_adjacent_items}
              onChange={handleChange}
              className="w-5 h-5 text-indigo-600 rounded focus:ring-indigo-500"
            />
          </div>

          {/* Numerical Inputs */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Minimum Order Amount (₹)
            </label>
            <input
              type="number"
              name="min_amount_for_trail_buy"
              value={formData.min_amount_for_trail_buy}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Max Item Price (₹)
            </label>
            <input
              type="number"
              name="max_item_price"
              value={formData.max_item_price}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Number of Items Allowed
            </label>
            <input
              type="number"
              name="no_of_items_for_trail_buy"
              value={formData.no_of_items_for_trail_buy}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Home Trail Days
            </label>
            <input
              type="number"
              name="home_trail_days"
              value={formData.home_trail_days}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Try & Buy Time (Minutes)
            </label>
            <input
              type="number"
              name="try_n_buy_time"
              value={formData.try_n_buy_time}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Restricted Colors Tag Input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Restricted Colors
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={colorInput}
              onChange={(e) => setColorInput(e.target.value)}
              placeholder="e.g. Red"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => handleAddTag('restricted_colors', colorInput, setColorInput)}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.restricted_colors.map((color) => (
              <span
                key={color}
                className="inline-flex items-center px-3 py-1 bg-red-50 text-red-700 text-sm rounded-full border border-red-100"
              >
                {color}
                <button
                  type="button"
                  onClick={() => handleRemoveTag('restricted_colors', color)}
                  className="ml-2 text-red-500 hover:text-red-700"
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Restricted Items Tag Input */}
        <div className="mb-8">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Restricted Items
          </label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={itemInput}
              onChange={(e) => setItemInput(e.target.value)}
              placeholder="e.g. Jeans"
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
            <button
              type="button"
              onClick={() => handleAddTag('restricted_items', itemInput, setItemInput)}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm font-medium"
            >
              Add
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {formData.restricted_items.map((item) => (
              <span
                key={item}
                className="inline-flex items-center px-3 py-1 bg-orange-50 text-orange-700 text-sm rounded-full border border-orange-100"
              >
                {item}
                <button
                  type="button"
                  onClick={() => handleRemoveTag('restricted_items', item)}
                  className="ml-2 text-orange-500 hover:text-orange-700"
                >
                  &times;
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 px-4 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-lg shadow transition duration-150 disabled:opacity-50"
        >
          {saving ? 'Updating...' : 'Save Settings'}
        </button>
      </form>
    </div>
  );
}