import * as React from 'react';

const HomeIcon: React.FC<React.SVGProps<SVGElement>> = ({ className }) => (
  <svg
    className={className}
    fill="none"
    height="26"
    viewBox="0 0 28 26"
    width="28"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path
      d="M0 10.306A5 5 0 0 1 2.46 6l9-5.306a5 5 0 0 1 5.08 0l9 5.306A5 5 0 0 1 28 10.306v9.89a5 5 0 0 1-5 5h-3.76a3.02 3.02 0 0 1-3.018-3.018v-.796a2.222 2.222 0 1 0-4.444 0v.796a3.02 3.02 0 0 1-3.018 3.018H5a5 5 0 0 1-5-5z"
      fill="currentColor"
    ></path>
  </svg>
);

export default HomeIcon;
