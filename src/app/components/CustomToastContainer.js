import React from 'react';
import { ToastContainer, Flip } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useDarkMode } from '../context/DarkModeContext';

export const CustomToastContainer = () => {

  const { isDark } = useDarkMode();
  const theme = isDark ? 'dark' : 'light';
  return (
    <ToastContainer
      position="bottom-right"
      autoClose={3000}
      hideProgressBar={true}
      newestOnTop={false}
      closeOnClick={true}
      rtl={false}
      pauseOnFocusLoss
      draggable
      pauseOnHover
      theme={theme}
      transition={Flip}
      toastStyle={{
        borderRadius: '16px',
        boxShadow: '0px 4px 10px rgba(0, 0, 0, 0.5)',
        transition: 'transform 0.2s ease-in-out',
      }}
    />
  );
};
