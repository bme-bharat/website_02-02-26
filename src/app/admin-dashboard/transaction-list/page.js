'use client'

import Loader from '@/app/components/Loader';
import LoaderButton from '@/app/components/LoaderButton';
import apiClient from '@/app/utils/apiClient';
import { formatDate } from '@/app/utils/formatDate';
import React, { useEffect, useState, useCallback, useRef } from 'react';
import { CiSearch } from 'react-icons/ci';

const PLAN_TYPES = ['All', 'Basic', 'Premium', "Free Trial", "Expired"];
// 'Standard', 'Basic', 'Premium', 'Deleted Account Transactions'
const AllTransactionListScreen = () => {
  const [transactions, setTransactions] = useState([]);
  const [planType, setPlanType] = useState('Free Trial');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);

  const tableRef = useRef(null);

  const getColumns = () => {
    if (planType === 'Free Trial') {
      return [
        { id: 'user_phone_number', label: 'Contact', minWidth: 0 },
        { id: 'first_name', label: 'Name', minWidth: 150 },
        { id: 'user_email_id', label: 'Email', minWidth: 150 },
        { id: 'user_created_on', label: 'Created on', minWidth: 20 },
        { id: 'subscription_expires_on', label: 'Subscription expires On', minWidth: 20 },
      ];
    }

    if (planType === 'Expired') {
      return [
        { id: 'user_phone_number', label: 'Contact', minWidth: 0 },
        { id: 'first_name', label: 'Name', minWidth: 150 },
        { id: 'user_email_id', label: 'Email', minWidth: 150 },
        { id: 'user_created_on', label: 'Created on', minWidth: 20 },
        { id: 'subscription_expires_on', label: 'Subscription expired On', minWidth: 20 },
      ];
    }
    return [
      { id: 'transaction_id', label: 'ID', maxWidth: 50 },
      { id: 'transaction_by', label: 'User', minWidth: 150 },
      { id: 'plan_type', label: 'Plan Type', minWidth: 80 },
      { id: 'transaction_on', label: 'Date', minWidth: 150 },
      { id: 'amount', label: 'Amount', minWidth: 50 },
      { id: 'currency', label: 'Currency', minWidth: 50 },
      { id: 'transaction_duration', label: 'Duration', minWidth: 100 },
      { id: 'transaction_status', label: 'Status', minWidth: 100 },
      { id: 'user_phone_number', label: 'Phone', minWidth: 200 },
    ];
  };

  const columns = getColumns();

  const [columnWidths, setColumnWidths] = useState(columns.reduce((acc, col) => {
    acc[col.id] = col.minWidth;
    return acc;
  }, {}));

  // Fetch data based on selected plan type
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const response = await apiClient.post(
        'https://5kh43xmxxl.execute-api.ap-south-1.amazonaws.com/dev/getAllUsersTransactionsFmAdminSide',
        {
          command: 'getAllUsersTransactionsFmAdminSide',
          bme_Admin_email_id: 'bmebharat@gmail.com',
          plan_type: planType,
        }
      );

      const newTransactions = response.data.response || [];
      setTransactions(newTransactions); // Store the fetched transactions
    } catch (error) {
      console.error('Error fetching data:', error);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  }, [planType]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);



  // Apply search filter dynamically at render time
  const normalizedQuery = searchQuery?.toString().toLowerCase() || "";

  const filteredTransactions = transactions.filter(transaction =>
    !normalizedQuery || (
      (transaction.transaction_by?.toLowerCase().includes(normalizedQuery) ?? false) ||
      (transaction.transaction_id?.toString().includes(normalizedQuery) ?? false) ||
      (formatDate(transaction.transaction_on)?.toString().toLowerCase().includes(normalizedQuery) ?? false) ||
      (transaction.currency?.toLowerCase().includes(normalizedQuery) ?? false) ||
      (transaction.transaction_status?.toLowerCase().includes(normalizedQuery) ?? false) ||
      (transaction.transaction_duration?.toLowerCase().includes(normalizedQuery) ?? false) ||
      (transaction.user_phone_number?.includes(normalizedQuery) ?? false) ||
      (transaction.first_name?.toString().toLowerCase().includes(normalizedQuery) ?? false) ||
      (transaction.company_name?.toString().toLowerCase().includes(normalizedQuery) ?? false) ||
      (formatDate(transaction.subscription_expires_on)?.toString().toLowerCase().includes(normalizedQuery) ?? false) ||
      (formatDate(transaction.user_created_on)?.toString().toLowerCase().includes(normalizedQuery) ?? false)
    )
  );


  const startResizing = (e, columnId) => {
    const startX = e.clientX;
    const startWidth = columnWidths[columnId];

    const handleMouseMove = (moveEvent) => {
      const newWidth = Math.max(
        startWidth + moveEvent.clientX - startX,
        columns.find(col => col.id === columnId).minWidth
      );
      setColumnWidths((prev) => ({
        ...prev,
        [columnId]: newWidth,
      }));
    };

    const handleMouseUp = () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const renderItem = (item) => {

    return (
      <tr key={item.transaction_id} className="border-b hover:bg-blue-100 bg-bme_white dark:hover:bg-black">
        {columns.map((col) => (
          <td
            key={col.id}
            className="px-6 py-4 text-center border-l border-r"
            style={{
              minWidth: `${columnWidths[col.id]}px`,
              maxWidth: `${columnWidths[col.id]}px`,
              textOverflow: 'ellipsis',
              overflow: 'hidden',
              whiteSpace: 'nowrap',
            }}
          >
            {col.id === 'transaction_on' || col.id === 'subscription_expires_on' || col.id === 'user_created_on' ? formatDate(item[col.id]) : item[col.id]}
          </td>
        ))}
      </tr>
    )
  }

  const renderHeader = () => (
    <div className="py-6 p-[1%] max-w-bme mx-auto bg-bme_grey">
      {/* Search Bar and Filter Buttons */}
      <div className="flex flex-col md:flex-row gap-4 py-2 justify-between items-center mb-6 w-full">
        <div className='flex flex-col justify-center items-start'>
          <div className="relative w-full max-w-sm">
            {!searchQuery && (
              <CiSearch
                style={{ fill: '#D1D5DB' }}
                className="absolute left-[11%] top-1/2 transform -translate-y-1/2 w-6 h-6 text-text_grey"
              />
            )}
            <input
              type="text"
              className="w-full pl-10 py-2 bme-input text-base border border-bme_blue rounded-lg focus:outline-none focus:ring-2 focus:ring-bme_blue"
              placeholder="    Search .."
                autoComplete="off"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && fetchData()}
            />
          </div>
          <p className=" mt-2 text-right text-base text-text_grey">
            {filteredTransactions?.length} transactions/users found
          </p>
        </div>


        {/* Filter Buttons */}
        <div className="flex justify-center gap-2">
          {PLAN_TYPES.map(type => (
            <button
              key={type}
              onClick={() => setPlanType(type)}
              className={`custom-btn text-white ${planType === type ? 'bg-bme_blue' : 'bg-blue-500 '} hover:bg-bme_blue transition`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Table with Horizontal Scrolling */}
      <div className="overflow-x-auto relative shadow-md rounded-lg border border-gray-300">
        <table className="table-auto w-full">
          <thead className="bg-bme_blue text-white sticky top-0 z-10">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.id}
                  className="px-6 py-3 text-center font-semibold cursor-ew-resize relative text-sm text-gr  border-l border-r"
                  onMouseDown={(e) => startResizing(e, col.id)}
                  style={{ minWidth: `${col.minWidth}px`, width: `${columnWidths[col.id]}px` }}
                >
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading ? (
              <tr>
                <td colSpan={columns?.length} className="text-center py-10 text-text_grey h-[70vh]">
                  <LoaderButton />
                </td>
              </tr>
            ) : filteredTransactions?.length > 0 ? (
              filteredTransactions.map(renderItem)
            ) : (
              <tr>
                <td colSpan={columns?.length} className="text-center py-10 text-text_grey">
                  No Transactions Available
                </td>
              </tr>
            )}
          </tbody>


        </table>
      </div>
    </div>
  );

  return <div className=" mx-auto min-h-screen h-full">{renderHeader()}</div>;
};

export default AllTransactionListScreen;
