"use client";

import React, { useState, useEffect, useContext } from "react";
import apiClientAdmin from "@/app/utils/ApiClientAdmin";
import LoaderButton from "@/app/components/LoaderButton";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import { AuthContext } from "@/app/context/AuthContext";
import apiClient from "@/app/utils/apiClient";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";

const AppVersionUpdater = () => {
    const { user } = useContext(AuthContext);

    const router = useRouter();

    useEffect(() => {
        if (!user || (Array.isArray(user) && user?.length === 0)) {
            router.push('/');
        }
    }, [user, router]);

    if (!user || (Array.isArray(user) && user?.length === 0)) {
        return null;
    }
    const user_id = user.user_id;
    const [currentAndroidVersion, setCurrentAndroidVersion] = useState("");
    const [currentIOSVersion, setCurrentIOSVersion] = useState("");
    const [newAndroidVersion, setNewAndroidVersion] = useState("");
    const [newIOSVersion, setNewIOSVersion] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState("");
    const [messageType, setMessageType] = useState("");

    const fetchCurrentVersion = async () => {
        setLoading(true);
        try {
            const response = await apiClient.post(
                "/getAppUpdateVersionNumber",
                {
                    command: "getAppUpdateVersionNumber",
                    user_id: user_id,
                }
            );
            if (response.status === 200 && response.data) {
                setCurrentAndroidVersion(response.data.android_version_number || "N/A");
                setCurrentIOSVersion(response.data.ios_version_number || "N/A");
            } else {
                throw new Error("Failed to fetch version numbers.");
            }
        } catch (error) {
            setMessageType("error");
            setMessage("Failed to fetch the current versions. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCurrentVersion();
    }, []);

    const handleUpdateVersion = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        const versionRegex = /^\d+(\.\d+){0,2}$/;

        if (!newAndroidVersion || !newIOSVersion) {
            setLoading(false)
            return toast.error("All fields are required!")
        }

        if (!versionRegex.test(newAndroidVersion)) {
            setLoading(false)
            return toast.error("Android version must be numeric (e.g., 4, 4.5, 4.5.3)");
        }

        if (!versionRegex.test(newIOSVersion)) {
            setLoading(false)
            return toast.error("iOS version must be numeric (e.g., 4, 4.5, 4.5.3)");
        }


        try {
            const response = await apiClientAdmin.post(
                "/AdminSetAppVersion",
                {
                    command: "AdminSetAppVersion",
                    android_version_number: newAndroidVersion,
                    ios_version_number: newIOSVersion,
                }
            );
            if (response.data.statusCode === 200) {
                fetchCurrentVersion();
                setMessageType("success");
                setMessage(response.data.successMessage);
            } else {
                throw new Error(response.data.errorMessage);
            }
        } catch (error) {
            setMessageType("error");
            setMessage("Failed to update version numbers. Please try again.");
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="h-screen bg-bme_grey py-6">
            <div className="max-w-md mx-auto  p-6 bme-card-border bg-bme_white rounded-lg shadow-lg">
                <h2 className="text-2xl font-bold mb-4 text-center">App version updater</h2>
                {/* {loading && <Loader/>} */}

                {message && (
                    <div
                        className={`mb-4 p-2 text-center ${messageType === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                    >
                        {message}
                    </div>
                )}

                <div className="mb-4 text-center">
                    <p className="text-text_grey">
                        <strong>Current android version:</strong> {loading ? "Loading..." : currentAndroidVersion}
                    </p>
                    <p className="text-text_grey">
                        <strong>Current iOS version:</strong> {loading ? "Loading..." : currentIOSVersion}
                    </p>
                </div>

                <form onSubmit={handleUpdateVersion}>
                    <div className="mb-4">
                        <label htmlFor="newAndroidVersion" className="block text-sm font-medium text-text_grey">
                            New android version
                        </label>
                        <input
                            type="text"
                                       autoComplete="off"
                            id="newAndroidVersion"
                            value={newAndroidVersion}
                            onChange={(e) => setNewAndroidVersion(e.target.value)}
                            required
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bme-input shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="Enter new android version number"
                        />
                    </div>

                    <div className="mb-4">
                        <label htmlFor="newIOSVersion" className="block text-sm font-medium text-text_grey">
                            New iOS version
                        </label>
                        <input
                            type="text"
                                       autoComplete="off"
                            id="newIOSVersion"
                            value={newIOSVersion}
                            onChange={(e) => setNewIOSVersion(e.target.value)}
                            required
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md bme-input shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            placeholder="Enter new iOS version number"
                        />
                    </div>


                    <div className="flex justify-center">
                        <button
                            className={`custom-btn ${loading || !newAndroidVersion.trim() || !newIOSVersion.trim()
                                ? "custom-btn bg-gray-2 00 cursor-not-allowed"
                                : "custom-btn"
                                } py-2 px-4 rounded`}
                            type="submit"
                            disabled={loading || !newAndroidVersion.trim() || !newIOSVersion.trim()}
                        >
                            {loading ? (
                                <div className="flex justify-center items-center">
                                    <LoaderButton />
                                    Updating...
                                </div>
                            ) : (
                                <>Update versions</>
                            )}
                        </button>

                    </div>
                </form>

                <CustomToastContainer />
            </div>
        </div>
    );
};

export default AppVersionUpdater;
