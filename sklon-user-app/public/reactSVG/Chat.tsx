import * as React from 'react';

const ChatIcon: React.FC<React.SVGProps<SVGElement>> = ({ className }) => (
  <svg
    className={className}
    fill="none"
    height="26"
    viewBox="0 0 30 26"
    width="30"
    xmlns="http://www.w3.org/2000/svg"
  >
    <g clipPath="url(#clip0_855_7895)">
      <path
        d="M22.683 0C26.724 0 30 3.234 30 7.222v7.635c0 3.988-3.276 7.222-7.317 7.222h-11.89l-2.685 3.613a.736.736 0 0 1-1.273-.167l-1.347-3.446C2.457 22.079 0 19.654 0 16.662v-9.44C0 3.233 3.276 0 7.317 0zM6.95 9.028c-1.212 0-2.195.97-2.195 2.166 0 1.197.983 2.167 2.195 2.167 1.213 0 2.195-.97 2.195-2.167s-.982-2.166-2.195-2.166m8.049 0c-1.212 0-2.195.97-2.195 2.166 0 1.197.983 2.167 2.195 2.167s2.195-.97 2.195-2.167S16.212 9.028 15 9.028m8.049 0c-1.212 0-2.195.97-2.195 2.166 0 1.197.983 2.167 2.195 2.167s2.195-.97 2.195-2.167-.983-2.166-2.195-2.166"
        fill="currentColor
        "
      ></path>
    </g>
    <defs>
      <clipPath id="clip0_855_7895">
        <path d="M0 0h30v26H0z" fill="#fff"></path>
      </clipPath>
    </defs>
  </svg>
);

export default ChatIcon;
