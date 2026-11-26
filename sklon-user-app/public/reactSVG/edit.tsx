import * as React from 'react';

const EditIcon: React.FC<React.SVGProps<SVGElement>> = ({ className }) => (
  <svg
    className={className}
    fill="none"
    height="21"
    viewBox="0 0 21 21"
    width="21"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g clipPath="url(#clip0_865_14829)">
      <path
        d="M9.625 3.5H3.5C3.03587 3.5 2.59075 3.68437 2.26256 4.01256C1.93437 4.34075 1.75 4.78587 1.75 5.25V17.5C1.75 17.9641 1.93437 18.4092 2.26256 18.7374C2.59075 19.0656 3.03587 19.25 3.5 19.25H15.75C16.2141 19.25 16.6592 19.0656 16.9874 18.7374C17.3156 18.4092 17.5 17.9641 17.5 17.5V11.375"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
      <path
        d="M16.1875 2.1877C16.5356 1.8396 17.0077 1.64404 17.5 1.64404C17.9923 1.64404 18.4644 1.8396 18.8125 2.1877C19.1606 2.53579 19.3562 3.00792 19.3562 3.5002C19.3562 3.99248 19.1606 4.4646 18.8125 4.8127L10.5 13.1252L7 14.0002L7.875 10.5002L16.1875 2.1877Z"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="2"
      />
    </g>
    <defs>
      <clipPath id="clip0_865_14829">
        <rect fill="white" height="21" width="21" />
      </clipPath>
    </defs>
  </svg>
);

export default EditIcon;
