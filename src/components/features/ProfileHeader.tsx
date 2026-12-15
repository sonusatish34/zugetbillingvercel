'use client';
import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Edit, Mail, Phone, Building2, Heart, CheckCircle, Camera,MapIcon } from 'lucide-react';
// import { FaMapPin } from "react-icons/fa6";

interface ProfileHeaderProps {
  profile: any;
  isEditing: boolean;
  setIsEditing: (val: boolean) => void;
  isUploading: boolean;
  formData: any;
  setFormData: React.Dispatch<React.SetStateAction<any>>;
  triggerFileSelect: () => void;
  handleFormSubmit: (e: React.FormEvent) => void;
  updateProfilePending: boolean;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  profile,
  isEditing,
  setIsEditing,
  isUploading,
  formData,
  setFormData,
  triggerFileSelect,
  handleFormSubmit,
  updateProfilePending,
}) => {
  return (
    <div className="flex gap-x-3">
      <Card className="w-full overflow-hidden border border-gray-100 bg-[#f9fafb]">
        <div className="relative w-full p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white overflow-hidden">
          <div className="absolute right-0 top-[-50px] w-80 h-80 rounded-full bg-purple-400 opacity-30 blur-3xl pointer-events-none" />
          <div className="absolute right-10 top-[-20px] w-40 h-40 rounded-full bg-indigo-600 opacity-20 blur-2xl pointer-events-none" />

          <div className="flex items-center gap-5 relative z-10">
            <div className="relative w-24 h-24 rounded-full border border-gray-100 shadow-sm bg-gray-100 flex-shrink-0 group">
              <img
                src={isEditing ? (formData.profile_photo_url || "https://images.pexels.com/photos/12399831/pexels-photo-12399831.jpeg") : (profile?.profile_photo_url || "https://images.pexels.com/photos/12399831/pexels-photo-12399831.jpeg")}
                alt={profile?.name}
                className={`w-full h-full object-cover transition-opacity ${isUploading ? 'opacity-40' : 'opacity-100'}`}
              />

              {isEditing && (
                <button
                  type="button"
                  onClick={triggerFileSelect}
                  disabled={isUploading}
                  className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 text-white rounded-full transition-opacity opacity-0 group-hover:opacity-100 cursor-pointer"
                >
                  <Camera className="w-5 h-5 mb-0.5" />
                  <span className="text-[10px] font-medium">{isUploading ? "Uploading..." : "Change"}</span>
                </button>
              )}
            </div>

            <div className="space-y-1">
              <span className="text-sm font-medium text-purple-600 block">Store id : {profile?.store_id}</span>
              <div className="flex items-center gap-1.5">
                <h2 className="text-xl font-bold text-slate-900">{profile?.store_name}</h2>
                <CheckCircle className="w-4 h-4 fill-green-500 text-white" />
              </div>
              <p className="text-sm text-slate-500 flex items-center gap-1">
                <CheckCircle className="w-4 h-4 fill-green-500 text-white" />
                {profile?.area_name || "Medipally, Hyderabad"}
              </p>
            </div>
          </div>

          {!isEditing && (
            <Button
              variant="outline"
              onClick={() => {
                setFormData({
                  name: profile.name || '',
                  email: profile.email || '',
                  store_name: profile.store_name || '',
                  profile_photo_url: profile.profile_photo_url || '',
                });
                setIsEditing(true);
              }}
              className="flex items-center gap-2 border-gray-300 text-slate-700 bg-white hover:bg-gray-50 font-medium relative z-10"
            >
              <Edit className="w-4 h-4 text-slate-500" />
              Edit Profile
            </Button>
          )}
        </div>

        <CardContent className="p-6">
          {isEditing ? (
            <form onSubmit={handleFormSubmit} className="bg-white p-5 rounded-xl border border-gray-200 space-y-4 max-w-xl">
              <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-slate-800">Edit Merchant Metadata</h3>
                <button type="button" onClick={triggerFileSelect} className="text-xs font-medium text-purple-600 hover:text-purple-700 underline">
                  Upload Profile Picture
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                    className="w-full p-2 border rounded text-sm outline-none focus:ring-1 focus:ring-purple-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs text-slate-500 mb-1">Email Address</label>
                  <input
                    type="type"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    className="w-full p-2 border rounded text-sm outline-none focus:ring-1 focus:ring-purple-500"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-500 mb-1">Store / Company Name</label>
                  <input
                    type="text"
                    value={formData.store_name}
                    onChange={e => setFormData({ ...formData, store_name: e.target.value })}
                    className="w-full p-2 border rounded text-sm outline-none focus:ring-1 focus:ring-purple-500"
                    required
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs text-slate-500 mb-1">Current Image URL Pointer</label>
                  <input
                    type="text"
                    value={formData.profile_photo_url}
                    onChange={e => setFormData({ ...formData, profile_photo_url: e.target.value })}
                    className="w-full p-2 border bg-gray-50/50 rounded text-sm outline-none focus:ring-1 focus:ring-purple-500 text-slate-500"
                  />
                </div>
              </div>
              <div className="flex gap-2 justify-end pt-2">
                <Button type="button" variant="ghost" size="sm" onClick={() => setIsEditing(false)}>Cancel</Button>
                <Button type="submit" size="sm" className="bg-purple-600 hover:bg-purple-700 text-white font-medium px-4" disabled={updateProfilePending || isUploading}>
                  {updateProfilePending ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            </form>
          ) : (
            <div className="w-full bg-white rounded-xl border border-gray-100 p-5 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-slate-700"><Mail className="w-4 h-4 text-slate-400" /><span className="text-sm font-semibold">Email Address</span></div>
                <p className="text-sm text-slate-500 pl-6 break-all">{profile?.email}</p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-slate-700"><Phone className="w-4 h-4 text-slate-400" /><span className="text-sm font-semibold">Phone</span></div>
                <p className="text-sm text-slate-500 pl-6">{profile?.user_phone || '+918578 54840'}</p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-slate-700"><Building2 className="w-4 h-4 text-slate-400" /><span className="text-sm font-semibold">Company</span></div>
                <p className="text-sm text-slate-500 pl-6">{profile?.store_name || 'Zuget Fashion Partner Store'}</p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-slate-700"><Heart className="w-4 h-4 text-rose-500 fill-rose-500" /><span className="text-sm font-semibold">Favorite For</span></div>
                <p className="text-sm text-slate-500 pl-6">8789987</p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="lg:w-1/2 w-full overflow-hidden border-2 border-gray-200 rounded-lg bg-[#f9fafb] shadow-lg lg:p-4">
        <p className="border-b-2 border-b-gray-300 py-3 font-bold lg:text-xl">Notes</p>
        <p className="pt-4 text-[#5D6772]">Keep in mind that in order to be deductible, your employees’ pay must be reasonable and necessary for conducting business to qualify for...</p>
      </div>
    </div>
  );
};