'use client';
import React from 'react';
import { Card, CardContent } from '@/components/ui/Card';
import { ChevronRight } from 'lucide-react';

interface StoreSettingsPanelProps {
  freeDelivery: boolean | null;
  handleToggleFreeDelivery: () => void;
  isTimingsOpen: boolean;
  setIsTimingsOpen: (val: boolean) => void;
  timingsData: any;
  setTimingsData: React.Dispatch<React.SetStateAction<any>>;
  handleDayCheckboxChange: (day: string) => void;
  handleTimingsSave: (e: React.FormEvent) => void;
  updateTimingsPending: boolean;
  setDisplayImage: (val: any) => void;
}

export const StoreSettingsPanel: React.FC<StoreSettingsPanelProps> = ({
  freeDelivery,
  handleToggleFreeDelivery,
  isTimingsOpen,
  setIsTimingsOpen,
  timingsData,
  setTimingsData,
  handleDayCheckboxChange,
  handleTimingsSave,
  updateTimingsPending,
  setDisplayImage,
}) => {
  const daysOfWeek = ['Every Sunday', 'Every Monday', 'Every Tuesday', 'Every Wednesday', 'Every Thursday', 'Every Friday', 'Every Saturday'];

  return (
    <Card>
      <CardContent className="p-6">
        <h2 className="text-lg font-semibold text-primary mb-4">Online Store Setting</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
            <span className="text-sm text-primary">I will Provide Free Delivery To Customer</span>
            <button
              onClick={handleToggleFreeDelivery}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${freeDelivery ? 'bg-green-600' : 'bg-gray-300'}`}
              type="button"
            >
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${freeDelivery ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>

          <div className="space-y-2">
            <button className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
              <span className="text-sm text-primary">Return Settings</span>
              <ChevronRight className="w-5 h-5 text-secondary" />
            </button>
            <div className="ml-4 space-y-2">
              <select className="border rounded p-2 bg-white w-full text-sm outline-none"><option>Order Can Return In 3 Hours</option></select>
              <select className="border rounded p-2 bg-white w-full text-sm outline-none"><option>Return Per Order 3 items</option></select>
            </div>
          </div>

          <div className="space-y-2 border border-gray-200 rounded-lg overflow-hidden bg-white">
            <button
              type="button"
              onClick={() => setIsTimingsOpen(!isTimingsOpen)}
              className="w-full flex items-center justify-between p-3 hover:bg-gray-50 transition-colors"
            >
              <span className="text-sm font-semibold text-primary">Store Timings</span>
              <ChevronRight className={`w-5 h-5 text-secondary transition-transform duration-200 ${isTimingsOpen ? 'rotate-90' : 'rotate-0'}`} />
            </button>

            {isTimingsOpen && (
              <form onSubmit={handleTimingsSave} className="p-4 bg-gray-50/50 border-t border-gray-100 space-y-4">
                {['opening_time', 'closing_time'].map((field) => (
                  <div key={field} className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm">
                    <label className="text-secondary font-medium w-24 capitalize">{field.replace('_', ' ')}:</label>
                    <input
                      type="text"
                      value={timingsData[field]}
                      onChange={e => setTimingsData({ ...timingsData, [field]: e.target.value })}
                      className="border rounded px-3 py-1.5 bg-white outline-none focus:ring-1 focus:ring-purple-500 text-primary max-w-xs"
                      required
                    />
                  </div>
                ))}

                <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4 text-sm">
                  <label className="text-secondary font-medium w-24 pt-1">Close Day:</label>
                  <div className="flex-1">
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-w-xl">
                      {daysOfWeek.map((day) => {
                        const isChecked = timingsData.close_day?.includes(day);
                        return (
                          <label key={day} className={`flex items-center gap-2 p-2 border rounded-md cursor-pointer text-xs ${isChecked ? 'border-purple-600 bg-purple-50/50 text-purple-700 font-medium' : 'border-gray-200 bg-white text-slate-600'}`}>
                            <input type="checkbox" checked={isChecked} onChange={() => handleDayCheckboxChange(day)} className="accent-purple-600 w-3.5 h-3.5" />
                            {day}
                          </label>
                        );
                      })}
                    </div>
                    {timingsData.close_day?.length === 0 && <p className="text-[11px] text-green-600 mt-1.5">✓ Store remains open 7 days a week</p>}
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
                  <button type="submit" className="bg-purple-600 hover:bg-purple-700 text-white text-xs px-4 py-2 rounded-md" disabled={updateTimingsPending}>as
                    {updateTimingsPending ? 'Updating...' : 'Update Timings'}
                  </button>
                </div>
              </form>
            )}
          </div>

          <button onClick={() => setDisplayImage(true)} className="w-full flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <span className="text-sm text-primary">Store Display Images</span>
            <ChevronRight className="w-5 h-5 text-secondary" />
          </button>

          
        </div>
      </CardContent>
    </Card>
  );
};