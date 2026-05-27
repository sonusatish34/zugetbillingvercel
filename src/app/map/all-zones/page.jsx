// "use client"
// import React, { useState, useEffect, useCallback } from 'react';
// import { GoogleMap, useJsApiLoader, PolygonF } from '@react-google-maps/api';
// import { FaCircle } from "react-icons/fa";

// const containerStyle = {
//   width: '100%',
//   height: '500px'
// };

// // Default center pointing near Madhapur/Hyderabad zone coordinates
// const mapCenter = {
//   lat: 17.4440,
//   lng: 78.3815
// };

// // Mapping zone types to visual layout colors matching your configuration dashboard
// const ZONE_COLORS = {
//   red: { fill: '#ef4444', stroke: '#dc2626' },
//   orange: { fill: '#f97316', stroke: '#ea580c' },
//   violet: { fill: '#8b5cf6', stroke: '#7c3aed' }
// };

// function Page() {
//   const [zonesData, setZonesData] = useState([]);
  
//   // Load Google Maps script engine safely
//   const { isLoaded } = useJsApiLoader({
//     id: 'google-map-script',
//     googleMapsApiKey: 'AIzaSyCAZmk-lXeb9OA1ebQIvgfUvE2a-3BfN40', 
//   });

//   useEffect(() => {
//     async function fetchZones() {
//       const myHeaders = new Headers();
//       myHeaders.append("accept", "application/json");
//       myHeaders.append("Authorization", "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX3Bob25lIjoiOTc4ODkzNjYxNCJ9.RcMxNWXqsNknXJPRdkKZ4GqcuI3ZuBptl3DbG20mSgw");

//       const requestOptions = {
//         method: "GET",
//         headers: myHeaders,
//         redirect: "follow"
//       };

//       fetch("https://dev.zuget.com/admin/zones", requestOptions)
//         .then((response) => response.json())
//         .then((result) => {
//           if (result && result.data) {
//             setZonesData(result.data);
//           }
//         })
//         .catch((error) => console.error("Error fetching zones data:", error));
//     }
//     fetchZones();
//   }, []);

//   function HandleEditZone() {
//     // Edit logic implementation goes here
//   }

//   const CommonZoneComponent = ({ zonename, demand }) => (
//     <div className='border rounded-md lg:px-5 lg:py-5 bg-white shadow-sm'>
//       <div className='flex justify-between pb-4 items-center'>
//         <span className='flex gap-x-2 items-center capitalize font-semibold'>
//           <FaCircle color={zonename} /> {zonename} Zone Area ({demand} Demand)
//         </span>
//         <button onClick={() => HandleEditZone()} className='bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 text-sm rounded-md transition-colors'>
//           Update
//         </button>
//       </div>
//       <ul className='flex flex-wrap gap-2 border-t border-gray-100 pt-4'>
//         {zonesData.filter(item => item.zone_type === zonename).map((item, index) => (
//           <li key={item.zone_name || index} className='px-3 py-1 bg-gray-50 text-sm border rounded-md text-gray-700 font-medium'>
//             {item.zone_name || "Unnamed Area"}
//           </li>
//         ))}
//       </ul>
//     </div>
//   );

//   return (
//     <div className='flex flex-col gap-y-6 lg:pt-6 max-w-7xl mx-auto px-4'>

//       <div className="w-full rounded-2xl overflow-hidden shadow-lg border border-gray-200 bg-white p-2">
//         <h3 className="text-md font-bold text-gray-800 p-3 flex items-center gap-2">
//           🗺️ Active Delivery Ranges Overview
//         </h3>
//         {isLoaded ? (
//           <GoogleMap
//             mapContainerStyle={containerStyle}
//             center={mapCenter}
//             zoom={13}
//             options={{
//               disableDefaultUI: false,
//               clickableIcons: false
//             }}
//           >
//             {zonesData.map((zone, index) => {
//               // Verify coordinate array existence 
//               if (!zone.zone_lat_long || !Array.isArray(zone.zone_lat_long)) return null;

//               // Convert key "long" from API response to "lng" safely for Google Maps native consumer mapping
//               const mappedPaths = zone.zone_lat_long.map(coord => ({
//                 lat: parseFloat(coord.lat),
//                 lng: parseFloat(coord.long || coord.lng) 
//               }));

//               // Fallback dynamically onto violet configurations if zone type is unprovided or unrecognizable
//               const configColors = ZONE_COLORS[zone.zone_type] || ZONE_COLORS.violet;

//               return (
//                 <PolygonF
//                   key={zone._id || index}
//                   paths={mappedPaths}
//                   options={{
//                     fillColor: configColors.fill,
//                     fillOpacity: 0.35,
//                     strokeColor: configColors.stroke,
//                     strokeWeight: 2,
//                     clickable: true
//                   }}
//                 />
//               );
//             })}
//           </GoogleMap>
//         ) : (
//           <div className="w-full h-[500px] flex items-center justify-center bg-gray-50 rounded-xl text-gray-400 font-medium border border-dashed">
//             Loading Live Map Coverage Area...
//           </div>
//         )}
//       </div>

//       {/* Existing Management Control Panels */}
//       <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
//         <CommonZoneComponent zonename='red' demand='high' />
//         <CommonZoneComponent zonename='orange' demand='normal' />
//         <CommonZoneComponent zonename='violet' demand='low' />
//       </div>
//     </div>
//   );
// }

// export default Page;


"use client"
import React, { useState, useEffect, useCallback } from 'react';
import { GoogleMap, useJsApiLoader, PolygonF } from '@react-google-maps/api';
import { FaCircle } from "react-icons/fa";



function Page() {
  const [zonesData, setZonesData] = useState([]);
  
  // Load Google Maps script engine safely
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: 'AIzaSyCAZmk-lXeb9OA1ebQIvgfUvE2a-3BfN40', 
  });

  useEffect(() => {
    async function fetchZones() {
      const myHeaders = new Headers();
      myHeaders.append("accept", "application/json");
      myHeaders.append("Authorization", localStorage.getItem(`${localStorage.getItem('user_phone')}_token`));

      const requestOptions = {
        method: "GET",
        headers: myHeaders,
        redirect: "follow"
      };

      fetch("https://dev.zuget.com/admin/zones", requestOptions)
        .then((response) => response.json())
        .then((result) => {
          if (result && result.data) {
            setZonesData(result.data);
          }
        })
        .catch((error) => console.error("Error fetching zones data:", error));
    }
    fetchZones();
  }, []);

  

  const CommonZoneComponent = ({ zonename, demand }) => (
    <div className='border rounded-md lg:px-5 lg:py-5 bg-white shadow-sm'>
      <div className='flex justify-between pb-4 items-center'>
        <span className='flex gap-x-2 items-center capitalize font-semibold'>
          <FaCircle color={zonename} /> {zonename} Zone Area ({demand} Demand)
        </span>
        <button onClick={() => HandleEditZone()} className='bg-blue-500 hover:bg-blue-600 text-white px-3 py-1.5 text-sm rounded-md transition-colors'>
          Update
        </button>
      </div>
      <ul className='flex flex-wrap gap-2 border-t border-gray-100 pt-4'>
        {zonesData.filter(item => item.zone_type === zonename).map((item, index) => (
          <li key={item.zone_name || index} className='px-3 py-1 bg-gray-50 text-sm border rounded-md text-gray-700 font-medium'>
            {item.zone_name || "Unnamed Area"}
          </li>
        ))}
      </ul>
    </div>
  );

  return (
    <div className='flex flex-col gap-y-6'>

      

      {/* Existing Management Control Panels */}
      <p className='py-2 text-2xl font-bold'>All Delivery Zones</p>
      <div className='grid grid-cols-1 md:grid-cols-1 gap-4 lg:pt-5'>
        <CommonZoneComponent zonename='red' demand='high' />
        <CommonZoneComponent zonename='orange' demand='normal' />
        <CommonZoneComponent zonename='violet' demand='low' />
      </div>
    </div>
  );
}

export default Page;