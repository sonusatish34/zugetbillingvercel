import { GoogleMapsProvider } from "@/components/GoogleMapsProvider";

export default function RootLayout({ children }) {
  return (

        <GoogleMapsProvider>
          {children}
        </GoogleMapsProvider>
      
  );
}