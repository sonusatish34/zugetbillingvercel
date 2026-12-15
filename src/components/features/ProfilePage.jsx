'use client';

import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import axios from 'axios';
import { API_BASE_URL } from '@/api/config';
import { format } from 'date-fns';

// Fragment Imports
import { ProfileHeader } from './ProfileHeader';
import { InvoicePaymentHistory } from './InvoicePaymentHistory';
import { StoreSettingsPanel } from './StoreSettingsPanel';
import { StoreDisplayImagesModal } from './StoreDisplayImagesModal';

// const localStoreId = 10;

// Pre-configured Axios instance for clean API calls
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    Accept: 'application/json',
    Authorization:
      'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX3Bob25lIjoiOTE4MjQ1MDc3MCJ9.RjEl6Sl5oNBj-_lW7-gKHqS5PcBU6TVYHwaPFPdmsTg',
  },
});

export const ProfilePage = ({
  paymentHistory = [],
  invoiceStatistics = { invoiced: '₹0', received: '₹0', outstanding: '₹0', total: '₹0' },
}) => {
  const fileInputRef = useRef(null);

  // Layout & UI States
  const [isEditing, setIsEditing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isTimingsOpen, setIsTimingsOpen] = useState(false);
  const [displayImage, setDisplayImage] = useState(false);
  const [freeDelivery, setFreeDelivery] = useState(null);
  const [localStoreId, setLocalStoreId] = useState('');
  
  // Action Pending States
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isSavingTimings, setIsSavingTimings] = useState(false);

  // Data States
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [dateRange, setDateRange] = useState({ startDate: null, endDate: null });
  const [formData, setFormData] = useState({ name: '', email: '', store_name: '', profile_photo_url: '' });
  const [timingsData, setTimingsData] = useState({ opening_time: '10', closing_time: '22', close_day: [] });

  const getActiveStoreId = useCallback(() => {
    if (localStoreId) return localStoreId;
    const storedStoreId = localStorage.getItem('store_id');
    if (storedStoreId) {
      setLocalStoreId(storedStoreId);
      return storedStoreId;
    }
    return '';
  }, [localStoreId]);

  // Fetch Store Settings
  const fetchStoreSettings = useCallback(async (storeId = getActiveStoreId()) => {
    if (!storeId) return;

    try {
      const res = await api.get('/admin/merchant-store-settings', { params: { store_id: storeId } });
      const data = res.data;
      const backendTimings = data?.data?.store_timings;

      if (backendTimings) {
        setTimingsData({
          opening_time: backendTimings.opening_time || '10',
          closing_time: backendTimings.closing_time || '22',
          close_day: Array.isArray(backendTimings.close_day) ? backendTimings.close_day : [],
        });
      }

      if (data?.provides_delivery_partners !== undefined) {
        setFreeDelivery(data.provides_delivery_partners);
      }
    } catch (err) {
      console.error('Error fetching store settings:', err);
    }
  }, [getActiveStoreId]);

  // Fetch Merchant Profile
  const fetchMerchantProfile = useCallback(async (storeId = getActiveStoreId()) => {
    if (!storeId) return;

    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/admin/merchant-profile', { params: { store_id: storeId } });
      const profileData = res.data?.data?.[0];

      if (profileData) {
        setProfile(profileData);
        setFormData({
          name: profileData.name || '',
          email: profileData.email || '',
          store_name: profileData.store_name || '',
          profile_photo_url: profileData.profile_photo_url || '',
        });
      } else {
        setProfile(null);
      }
    } catch (err) {
      setError(err.message || 'An error occurred while fetching profile.');
    } finally {
      setLoading(false);
    }
  }, [getActiveStoreId]);

  // Initial Fetch on Component Mount
  useEffect(() => {
    const storeId = localStorage.getItem('store_id');

    if (!storeId) {
      setLoading(false);
      return;
    }

    setLocalStoreId(storeId);
    fetchMerchantProfile(storeId);
    fetchStoreSettings(storeId);
  }, [fetchMerchantProfile, fetchStoreSettings]);

  // Handler: Update Profile
  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const activeStoreId = localStoreId || localStorage.getItem('store_id');

    if (!activeStoreId) return;

    setIsSavingProfile(true);
    try {
      await api.put('/admin/merchant-profile', formData, { params: { store_id: activeStoreId } });
      await fetchMerchantProfile(activeStoreId);
      setIsEditing(false);
    } catch (err) {
      console.error('Error updating profile:', err);
    } finally {
      setIsSavingProfile(false);
    }
  };

  // Handler: Image Upload
  const handleFileUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    const bodyFormData = new FormData();
    bodyFormData.append('file', file);

    try {
      const res = await api.post('/s3/image-file', bodyFormData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const link = res.data?.data?.image_link || res.data?.image_link;
      if (link) {
        setFormData((prev) => ({ ...prev, profile_photo_url: link }));
      }
    } catch (err) {
      console.error('Error uploading image:', err);
    } finally {
      setIsUploading(false);
    }
  };

  // Handler: Toggle Free Delivery
  const handleToggleFreeDelivery = async () => {
    const activeStoreId = localStoreId || localStorage.getItem('store_id');
    if (!activeStoreId) return;

    const nextVal = !freeDelivery;
    setFreeDelivery(nextVal);

    try {
      await api.put(`/admin/update-provide-delivery-partner?store_id=${activeStoreId}&provides_delivery_partners=${nextVal}`);
      await fetchStoreSettings(activeStoreId);
    } catch (err) {
      console.error('Error updating delivery partner:', err);
      setFreeDelivery(!nextVal); // Revert state on error
    }
  };

  // Handler: Save Timings
  const handleTimingsSave = async (e) => {
    e.preventDefault();
    const activeStoreId = localStoreId || localStorage.getItem('store_id');

    if (!activeStoreId) return;

    setIsSavingTimings(true);

    const payload = {
      store_id: Number(activeStoreId),
      opening_time: timingsData.opening_time,
      closing_time: timingsData.closing_time,
      close_day: timingsData.close_day,
    };

    try {
      await api.put('/admin/update-store-timings', payload);
      await fetchStoreSettings(activeStoreId);
    } catch (err) {
      console.error('Error updating timings:', err);
    } finally {
      setIsSavingTimings(false);
    }
  };

  // Helper: Day Checkbox
  const handleDayCheckboxChange = (day) => {
    setTimingsData((prev) => {
      const current = prev.close_day || [];
      const updated = current.includes(day)
        ? current.filter((d) => d !== day)
        : [...current, day];
      return { ...prev, close_day: updated };
    });
  };

  // Date Range Text
  const dateRangeText = useMemo(() => {
    if (dateRange.startDate && dateRange.endDate) {
      return `${format(dateRange.startDate, 'dd MMM yyyy')} - ${format(dateRange.endDate, 'dd MMM yyyy')}`;
    }
    return 'Select date range';
  }, [dateRange]);

  if (loading) return <div className="p-6 text-center text-primary">Loading profile...</div>;
  if (error) return <div className="p-6 text-center text-red-500">Error: {error}</div>;
  if (!profile) return <div className="p-6 text-center">No profiles found.</div>;

  return (
    <div className="space-y-6">
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileUpload}
        accept="image/*"
        className="hidden"
      />

      <ProfileHeader
        profile={profile}
        isEditing={isEditing}
        setIsEditing={setIsEditing}
        isUploading={isUploading}
        formData={formData}
        setFormData={setFormData}
        triggerFileSelect={() => fileInputRef.current?.click()}
        handleFormSubmit={handleProfileSubmit}
        updateProfilePending={isSavingProfile}
      />

      <InvoicePaymentHistory
        invoiceStatistics={invoiceStatistics}
        dateRange={dateRange}
        setDateRange={setDateRange}
        dateRangeText={dateRangeText}
        paymentHistory={paymentHistory}
      />

      <StoreSettingsPanel
        freeDelivery={freeDelivery}
        handleToggleFreeDelivery={handleToggleFreeDelivery}
        isTimingsOpen={isTimingsOpen}
        setIsTimingsOpen={setIsTimingsOpen}
        timingsData={timingsData}
        setTimingsData={setTimingsData}
        handleDayCheckboxChange={handleDayCheckboxChange}
        handleTimingsSave={handleTimingsSave}
        updateTimingsPending={isSavingTimings}
        setDisplayImage={setDisplayImage}
      />

      {displayImage && <StoreDisplayImagesModal onClose={() => setDisplayImage(false)} />}
    </div>
  );
};