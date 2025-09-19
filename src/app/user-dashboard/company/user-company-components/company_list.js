'use client'
import React, { useEffect, useState, useContext, useRef } from "react";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { AuthContext } from "@/app/context/AuthContext";
import { CustomToastContainer } from "@/app/components/CustomToastContainer";
import apiClient from "@/app/utils/apiClient";
import LoaderButton from "@/app/components/LoaderButton";
import Loader from "@/app/components/Loader";
import { TiInfo } from "react-icons/ti";
import { ImCross } from "react-icons/im";
import { FetchMoreContext } from "@/app/context/FetchMoreContext";
import SearchComponent from "@/app/utils/searchComponent";
import Highlighter from "@/app/utils/SearchQueryHighlighter";
import UserProfileImage from "@/app/components/UI/UserProfileImage";

const CompanyList = () => {
  const router = useRouter();
  const { user } = useContext(AuthContext);
  const { setIsFetchingMoreContext } = useContext(FetchMoreContext);
  const cardsContainerRef = useRef(null);

  const [searchQuery, setSearchQuery] = useState("");
  const [allCompanies, setAllCompanies] = useState([]);
  const [filteredCompanies, setFilteredCompanies] = useState([]);
  const [companyImageUrls, setCompanyImageUrls] = useState({});
  const [userCompanyId, setUserCompanyId] = useState("");
  const [contactDetails, setContactDetails] = useState([]);
  const [openDiv, setOpenDiv] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastEvaluatedKey, setLastEvaluatedKey] = useState(null);
  const [isFetchingMore, setIsFetchingMore] = useState(false);

  const user_id = user?.user_id;

  useEffect(() => {
    if (!user || (Array.isArray(user) && user?.length === 0)) {
      router.push("/");
    } else {
      setUserCompanyId(user.user_id);
      setFilteredCompanies([]);
    }
  }, [user, router]);

  /** 🔹 Fetch Companies (Infinite Scroll) */
  const fetchMoreCompanies = async () => {
    console.log("📡 Fetching companies...", { lastEvaluatedKey });

    if (lastEvaluatedKey) setIsFetchingMore(true);
    else setLoading(true);

    try {
      const response = await apiClient.post("/listAllCompanies", {
        command: "listAllCompanies",
        limit: 10,
        lastEvaluatedKey,
      });

      if (response.data.status === "success") {
        const { response: companies } = response.data;
        console.log("✅ API companies fetched:", companies);

        setAllCompanies((prev) => {
          const merged = [...prev, ...companies];
          const unique = merged.filter(
            (v, i, arr) =>
              arr.findIndex((x) => x.company_id === v.company_id) === i
          );
          console.log("📦 allCompanies updated:", unique);
          return unique;
        });

        await getImageUrls(companies);

        setLastEvaluatedKey(response.data.lastEvaluatedKey || null);
        console.log("🔑 Updated lastEvaluatedKey:", response.data.lastEvaluatedKey);

        if (response.data.lastEvaluatedKey !== null) {
          setIsFetchingMoreContext(true);
        } else {
          setIsFetchingMoreContext(false);
        }
      }
    } catch (error) {
      console.error("❌ Error fetching companies:", error);
      toast.error(error);
    } finally {
      setIsFetchingMore(false);
      setLoading(false);
    }
  };

  /** 🔹 Infinite Scroll */
  useEffect(() => {
    let timeout;
    const handleScroll = () => {
      if (timeout) clearTimeout(timeout);
      timeout = setTimeout(() => {
        if (
          !isFetchingMore &&
          lastEvaluatedKey &&
          !searchQuery.trim() &&
          window.innerHeight + document.documentElement.scrollTop + 500 >=
            document.documentElement.offsetHeight
        ) {
          console.log("⬇️ Reached bottom → Fetching more...");
          fetchMoreCompanies();
        }
      }, 100);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isFetchingMore, lastEvaluatedKey, searchQuery]);

  /** 🔹 Search Results */
  const handleSearchResults = async (results) => {
    console.log("🔍 Search triggered. Results:", results);
    setLastEvaluatedKey(null);
    setFilteredCompanies([]);
    await getImageUrls(results);
    setFilteredCompanies(results);
    console.log("📦 filteredCompanies updated:", results);
  };

  /** 🔹 Clear Search → Show All */
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });

    if (searchQuery.trim().length === 0) {
      console.log("🧹 Search cleared → Reset to allCompanies");
      setFilteredCompanies([]);
    }
  }, [searchQuery]);

  /** 🔹 Fetch Image URLs */
  const getImageUrls = async (companies) => {
    console.log("🖼 Fetching image URLs for companies:", companies);
    let urlsObject = {};
    await Promise.all(
      companies.map(async (company) => {
        if (company?.fileKey) {
          try {
            const res = await apiClient.post(
              process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
              {
                command:
                  process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: company?.fileKey,
              }
            );
            const img_url = await res.data;
            if (img_url) {
              urlsObject[company.company_id] = img_url;
              companyImageUrls[company.company_id] = img_url;
            }
          } catch (error) {
            console.error("❌ Error fetching image URL:", error);
          }
        }
      })
    );
    console.log("🖼 Updated companyImageUrls:", urlsObject);
  };

  /** 🔹 Choose Which Companies to Show */
  const companiesToShow =
    searchQuery.trim().length > 0 ? filteredCompanies : allCompanies;

  console.log("👀 Rendering companies:", companiesToShow);

  return (
    <div className="max-w-bme w-full min-h-screen mx-auto px-4 py-6 bg-bme_grey mb-20 pb-32">
      <div className="flex justify-start mb-0">
        <div className="max-w-xs w-full relative">
          <SearchComponent
            searchKeys={["company_name", "category"]}
            onQueryChange={(setQuery) => {
              console.log("✍️ Search query changed:", setQuery);
              setSearchQuery(setQuery);
            }}
            onSearchResults={handleSearchResults}
            searchQuery={searchQuery}
            endpoint="/searchCompanies"
            command="searchCompanies"
            placeholder="Search companies .."
            showCount={true}
          />
        </div>
      </div>

      {loading && <Loader />}

      {companiesToShow?.length > 0 ? (
        <>
          {searchQuery && (
            <p className=" mb-4 text-text_grey">
              {companiesToShow?.length} companies found
            </p>
          )}
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2"
            ref={cardsContainerRef}
          >
            {companiesToShow.map((company, index) => (
              <div
                key={`${company.company_id}-${index}`}
                className="p-4 bg-bme_white bme-card-border rounded-lg shadow-md hover:shadow-lg transition-transform duration-500 ease-in-out transform hover:scale-[1.015]"
              >
                <div className="flex justify-center items-center">
                  <UserProfileImage
                    list={true}
                    fileKey={company.fileKey}
                    imageUrl={companyImageUrls[company.company_id]}
                    name={company.company_name}
                    size={150}
                    fontSize={70}
                    className="rounded-none"
                  />
                </div>
                <div
                  className="flex flex-col"
                  onClick={() => router.push(`/user-dashboard/company/${company.company_id}`)}
                >
                  <div className="flex flex-col justify-start mb-2">
                    <span className="font-bold text-h1">
                      <Highlighter
                        text={company.company_name}
                        query={searchQuery}
                        maxLength={25}
                      />
                    </span>
                    <span className="text-sm text-text_grey -mt-1">
                      {company.category}
                    </span>
                  </div>
                  <p className="text-text_grey mb-2">
                    {company?.company_description?.slice(0, 25) ||
                      "Description not available .. "}{" "}
                    {company.company_description?.length > 25 && ".."}
                  </p>
                </div>
              </div>
            ))}
          </div>
          {lastEvaluatedKey && isFetchingMore && (
            <div className="text-center mt-6">
              <LoaderButton />
              <p className="text-text_grey">Loading more companies...</p>
            </div>
          )}
        </>
      ) : (
        !loading && <p className="text-text_grey">No companies found</p>
      )}

      <CustomToastContainer />
    </div>
  );
};

export default CompanyList;
