'use client';
import { useEffect, useState, useMemo } from 'react';
import { format, subDays, subMonths, subYears, isWithinInterval } from 'date-fns';
import apiClientAdmin from '../../../utils/ApiClientAdmin';
import apiClient from '@/app/utils/apiClient';
import { formatDate } from '@/app/utils/formatDate';
import { useRouter } from 'next/navigation';
import Loader from '@/app/components/Loader';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { ImSearch } from 'react-icons/im';

export default function JobApplicationsTable() {
  const [allApplications, setAllApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageUrls, setImageUrls] = useState({});
  const [searchTerm, setSearchTerm] = useState('');
  const [dateRange, setDateRange] = useState([null, null]);
  const [startDate, endDate] = dateRange;
  const router = useRouter();

  // Quick filter functions
  const setLast7Days = () => {
    const newStartDate = subDays(new Date(), 7);
    setDateRange([newStartDate, new Date()]);
  };

  const setLastMonth = () => {
    const newStartDate = subMonths(new Date(), 1);
    setDateRange([newStartDate, new Date()]);
  };

  const setLastYear = () => {
    const newStartDate = subYears(new Date(), 1);
    setDateRange([newStartDate, new Date()]);
  };

  const clearDates = () => {
    setDateRange([null, null]);
  };

  // Fetch all applications on initial load
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await apiClientAdmin.post('/getAllJobApplicationsAdmin', {
          command: 'getAllJobApplicationsAdmin'
        });
        const data = await response.data.response;
        await loadImageUrls(data);
        setAllApplications(data || []);
      } catch (err) {
        console.error("err in job admin table", err);
        setError(err.message || 'Failed to fetch applications');
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  // Filter and search logic
  const filteredApplications = useMemo(() => {
    return allApplications.filter(application => {
      // Search term filter
      const matchesSearch = searchTerm === '' ||
        (application.first_name + ' ' + application.last_name).toLowerCase().includes(searchTerm.toLowerCase()) ||
        application.user_email_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        application.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        application.job_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        application.working_location?.toLowerCase().includes(searchTerm.toLowerCase());

      // Date range filter - fixed logic
      if (!startDate && !endDate) return matchesSearch;

      const applicationDate = application.applied_on ? new Date(application.applied_on * 1000) : null;
      if (!applicationDate) return false;

      // Create date without time component for comparison
      const appDate = new Date(
        applicationDate.getFullYear(),
        applicationDate.getMonth(),
        applicationDate.getDate()
      );

      const filterStartDate = startDate ? new Date(
        startDate.getFullYear(),
        startDate.getMonth(),
        startDate.getDate()
      ) : null;

      const filterEndDate = endDate ? new Date(
        endDate.getFullYear(),
        endDate.getMonth(),
        endDate.getDate()
      ) : null;

      // Check if application date is within range
      const isAfterStart = !filterStartDate || appDate >= filterStartDate;
      const isBeforeEnd = !filterEndDate || appDate <= filterEndDate;

      return matchesSearch && isAfterStart && isBeforeEnd;
    });
  }, [allApplications, searchTerm, startDate, endDate]);


  const loadImageUrls = async (users) => {
    const newUrls = {};
    await Promise.all(
      users.map(async (user) => {
        if (user.user_file_key) {
          try {
            const res = await apiClient.post(
              process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT,
              {
                command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
                key: user.user_file_key,
              }
            );
            if (res.data) newUrls[user.user_id] = res.data;
          } catch (err) {
            console.error('Image URL fetch failed', err);
          }
        }
      })
    );
    setImageUrls((prev) => ({ ...prev, ...newUrls }));
  };

  const handleResume = async (ResumeKey) => {
    try {
      const response = await apiClient.post(process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_ENDPOINT, {
        command: process.env.NEXT_PUBLIC_GET_OBJECT_SIGNED_URL_COMMAND,
        key: ResumeKey,
      });
      if (response.data) {
        window.open(response.data, '_blank', 'noopener,noreferrer');
      } else {
        console.error("Invalid response data:", response.data);
      }
    } catch (error) {
      console.error("Error fetching Resume URL:", error);
    }
  };

  const setDefaultImage = (type, gender, fileKey) => {
    if (fileKey) return '/assets/images/bg-bme_white.jpeg';
    return '/assets/images/male-defaultImage.jpg';
  };

  const navigateToCompanyDetails = (company_id) => {
    router.push(`/admin-dashboard/company/${company_id}`);
  };

  const navigateToJobDetails = (post_id) => {
    router.push(`/admin-dashboard/jobs/${post_id}`);
  };

  const navigateToJobAppliedUserDetails = (user_id) => {
    router.push(`/admin-dashboard/jobs/job-applied-user-details/${user_id}`);
  };

  if (loading) return <Loader />;

  return (
    <div className="px-1 py-2 lg:px-4 w-full mx-auto bg-[#f5f5f5] min-h-screen">
      <div className="sm:flex sm:items-center sm:justify-between my-6">
        <div className="sm:flex-auto">
          <h1 className="text-2xl font-bold leading-7 text-gray-900 dark:text-white">Job Applications</h1>
          <p className="mt-2 text-sm text-gray-700 dark:text-white ">
            Showing {filteredApplications.length} of {allApplications.length} applications
            {startDate && endDate && (
              <span className="text-gray-500 dark:text-white ml-2">
                (Filtered: {format(startDate, 'MMM d, yyyy')} - {format(endDate, 'MMM d, yyyy')})
              </span>
            )}
          </p>
        </div>
      </div>

      {/* Filters Card */}
      <div className="bg-bme_white shadow rounded-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Search Input */}
          <div>

            <div className="max-w-xs w-full relative mt-4">
              <input
                type="text"
                className="w-full pl-10 py-3 text-base bme-input border border-bme_blue rounded-lg focus:outline-none focus:border-bme_blue focus:ring-1 focus:ring-bme_blue"
                value={searchTerm}
                  autoComplete="off"
                placeholder='Search applicants..'
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button
                className="absolute top-0 right-0 border-l border bg-bme_white border-bme_blue focus:outline-none h-full w-14 flex justify-center items-center hover:bg-bme_blue rounded-r-lg group"

              >
                <ImSearch className="w-6 h-6 group-hover:w-7 group-hover:h-7 fill-bme_blue transition-colors duration-200 group-hover:fill-white" />
              </button>
            </div>
          </div>

          {/* Date Range Filters */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-white mb-1">Date Range</label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1">
                <DatePicker
                  selected={startDate}
                  onChange={(date) => setDateRange([date, endDate])}
                  selectsStart
                  startDate={startDate}
                  endDate={endDate}
                  maxDate={endDate || new Date()}
                  placeholderText="Start date"
                  className="block w-full rounded-md border-gray-300 py-2 pl-4 pr-10 focus:border-blue-500 focus:ring-blue-500 sm:text-sm border dark:bg-black dark:text-white"
                  dateFormat="MMM d, yyyy"
                />
              </div>
              <div className="flex-1">
                <DatePicker
                  selected={endDate}
                  onChange={(date) => setDateRange([startDate, date])}
                  selectsEnd
                  startDate={startDate}
                  endDate={endDate}
                  minDate={startDate}
                  maxDate={new Date()}
                  placeholderText="End date"
                  className="block w-full rounded-md border-gray-300 py-2 pl-4 pr-10 focus:border-blue-500 focus:ring-blue-500 sm:text-sm border dark:bg-black dark:text-white"
                  dateFormat="MMM d, yyyy"
                />
              </div>
            </div>
            {/* Quick Filter Buttons */}
            <div className="mt-4 flex flex-wrap gap-2">
              <button
                onClick={setLast7Days}
                className={`inline-flex items-center px-3 py-1.5 border text-sm font-medium rounded-full ${dateRange[0]?.getTime() === subDays(new Date(), 7).getTime() ? 'bg-blue-50 border-blue-500 text-blue-600' : 'border-gray-300 text-gray-700 dark:text-white bg-bme_white hover:bg-gray-50'}`}
              >
                Last 7 Days
              </button>
              <button
                onClick={setLastMonth}
                className={`inline-flex items-center px-3 py-1.5 border text-sm font-medium rounded-full ${dateRange[0]?.getTime() === subMonths(new Date(), 1).getTime() ? 'bg-blue-50 border-blue-500 text-blue-600' : 'border-gray-300 text-gray-700 dark:text-white bg-bme_white hover:bg-gray-50'}`}
              >
                Last 30 Days
              </button>
              <button
                onClick={setLastYear}
                className={`inline-flex items-center px-3 py-1.5 border text-sm font-medium rounded-full ${dateRange[0]?.getTime() === subYears(new Date(), 1).getTime() ? 'bg-blue-50 border-blue-500 text-blue-600' : 'border-gray-300 text-gray-700 dark:text-white bg-bme_white hover:bg-gray-50'}`}
              >
                Last Year
              </button>
              <button
                onClick={clearDates}
                className="inline-flex items-center px-3 py-1.5 border border-gray-300 text-sm font-medium rounded-full text-gray-700 dark:text-white bg-bme_white hover:bg-gray-50"
              >
                Clear Dates
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Table Section */}
      <div className="bg-bme_white shadow rounded-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 dark:bg-black">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-white  tracking-wider">
                  #
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-white  tracking-wider">
                  Applicant
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-white  tracking-wider">
                  Company
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-white  tracking-wider">
                  Position
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-white  tracking-wider">
                  Location
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-white  tracking-wider">
                  Experience
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-white  tracking-wider">
                  Applied On
                </th>
                <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-white  tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-bme_white divide-y divide-gray-200">
              {filteredApplications.length > 0 ? (
                filteredApplications.map((application, index) => (
                  <tr key={application.applied_id} className="hover:bg-gray-50 dark:hover:bg-black">
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-white">
                      {index + 1}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-10 w-10">
                          <img
                            className="h-10 w-10 rounded-full"
                            src={imageUrls[application.user_id] || setDefaultImage('users', application.gender, application.user_file_key)}
                            alt=""
                            onContextMenu={(e) => e.preventDefault()}
                          />
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900 dark:text-white hover:underline cursor-pointer" onClick={() => navigateToJobAppliedUserDetails(application.user_id)}>
                            {application.first_name} {application.last_name}
                          </div>
                          <div className="text-sm text-gray-500 dark:text-white">{application.user_email_id}</div>
                          <div className="text-sm text-gray-400">{application.user_phone_number}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white hover:underline cursor-pointer" onClick={() => navigateToCompanyDetails(application.company_id)}>
                        {application.company_name}
                      </div>
                      <div className="text-sm text-gray-500 dark:text-white">{application.company_category}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900 dark:text-white hover:underline cursor-pointer" onClick={() => navigateToJobDetails(application.post_id)}>
                        {application.job_title}
                      </div>
                      <div className="text-sm text-gray-400">{application.required_qualifications}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">{application.working_location || 'N/A'}</div>
                      <div className="text-sm text-gray-400">
                        {application.company_located_city}, {application.company_located_state}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-white">
                      {application.experience_required}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 dark:text-white">
                        {formatDate(application.applied_on)}
                      </div>
                      <div className="text-sm text-gray-400">
                        {format(new Date(application.applied_on * 1000), 'hh:mm a')}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button
                        onClick={() => navigateToJobAppliedUserDetails(application.user_id)}
                        className="text-blue-600 hover:text-blue-900 mr-4"
                      >
                        View
                      </button>
                      <button
                        onClick={() => handleResume(application.resume_key)}
                        className="text-gray-600 hover:text-gray-900 dark:text-white"
                      >
                        Download CV
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="8" className="px-6 py-4 text-center text-sm text-gray-500 dark:text-white">
                    No applications found matching your criteria
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}