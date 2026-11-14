import * as React from 'react';

const Star: React.FC<React.SVGProps<SVGElement>> = ({ className }) => (
  <svg
    className={className}
    height="13"
    viewBox="0 0 13 13"
    width="13"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g clipPath="url(#clip0_2153_6315)">
      <path
        d="M4.19 11.703c-.533.406-1.273-.11-1.077-.751l.74-2.418a.69.69 0 0 0-.259-.763L1.75 6.451c-.546-.39-.27-1.251.401-1.251h2.277a.69.69 0 0 0 .66-.492l.752-2.505c.197-.656 1.125-.656 1.322 0l.751 2.505a.69.69 0 0 0 .661.492h2.277c.67 0 .947.86.401 1.251l-1.845 1.32a.69.69 0 0 0-.258.763l.74 2.418c.195.64-.545 1.157-1.079.75l-1.891-1.439a.69.69 0 0 0-.836 0z"
        fill="currentColor"
      ></path>
    </g>
    <defs>
      <clipPath id="clip0_2153_6315">
        <path d="M0 0h13v13H0z" fill="#fff"></path>
      </clipPath>
    </defs>
  </svg>
);

export default Star;
