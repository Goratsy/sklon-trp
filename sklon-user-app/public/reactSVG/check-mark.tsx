import * as React from 'react';

const CheckMark: React.FC<React.SVGProps<SVGElement>> = ({ className }) => (
  <svg
    className={className}
    fill="none"
    height="15"
    viewBox="0 0 15 15"
    width="15"
    xmlns="http://www.w3.org/2000/svg"
  >
    <rect fill="#6AA6FF" height="15" rx="7.5" width="15"></rect>
    <path d="M4 7.692 6.625 10 11 5" stroke="#fff" strokeWidth="2"></path>
  </svg>
);

export default CheckMark;
