"use client";

import { useSyncExternalStore } from "react";
import StoreItemsTable from "../../components/StoreItemsTable";

const subscribeToStoreId = (callback) => {
    window.addEventListener("storage", callback);
    return () => window.removeEventListener("storage", callback);
};

const getStoreIdSnapshot = () => window.localStorage.getItem("store_id");
const getServerStoreIdSnapshot = () => null;

export default function StoreItemsPage() {
    const storeId = useSyncExternalStore(
        subscribeToStoreId,
        getStoreIdSnapshot,
        getServerStoreIdSnapshot
    );

    return <StoreItemsTable storeId={storeId} />;
}