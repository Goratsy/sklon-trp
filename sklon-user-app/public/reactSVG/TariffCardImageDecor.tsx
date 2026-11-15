import * as React from 'react';

const SvgIcon: React.FC<React.SVGProps<SVGElement>> = ({ className }) => (
  <svg
    className={className}
    fill="none"
    height="13"
    viewBox="0 0 13 13"
    width="13"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M13 13h-.004C12.836 5.894 7.106.162 0 .003V0h13z" fill="#fff"></path>
  </svg>
);

export default SvgIcon;
