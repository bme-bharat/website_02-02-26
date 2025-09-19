import React from "react";
import { BeatLoader } from "react-spinners";

function Loader() {
  // return (
  //   <div className="flex items-center justify-center min-h-screen">
  //     <BeatLoader
  //       visible={true}
  //       height="50"
  //       width="50"
  //       color="#075cab"
  //       radius="9"
  //       ariaLabel="three-dots-loading"
  //       wrapperStyle={{}}
  //       wrapperClass=""
  //     />
  //   </div>
  // );

  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-bme_blue"></div>
    </div>
  );
}

export default Loader;
